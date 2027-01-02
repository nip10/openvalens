// Intl polyfills must load before anything formats or pluralizes (#67).
import "@/lib/i18n/polyfills";
import "@/global.css";
import { useLingui } from "@lingui/react/macro";
import { QueryClientProvider } from "@tanstack/react-query";
import * as Linking from "expo-linking";
import { router, Stack, useRootNavigationState } from "expo-router";
import { HeroUINativeProvider, useToast } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Fragment, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { CONTROL_MAX_FONT_SCALE } from "@/components/bloom";
import { FirstRunGate } from "@/components/finish-setup-card";
import { BloomFonts, DISPLAY_FONT } from "@/components/fonts";
import { LocaleSync } from "@/components/locale-sync";
import {
  installForegroundNotificationHandler,
  PushNotificationLifecycle,
} from "@/components/push-notification-lifecycle";
import { ServerChoice } from "@/components/server-choice";
import { ServerCompatibilityGate } from "@/components/server-compatibility-gate";
import { ServerRuntime } from "@/components/server-runtime";
import { AppThemeProvider } from "@/contexts/app-theme-context";
import { DisplayPreferencesProvider } from "@/lib/display-preferences";
import { AppI18nProvider } from "@/lib/i18n/provider";
import { getAuthClient } from "@/lib/auth-client";
import {
  installDirectDeviceAuthority,
  invalidateDirectDeviceAuthority,
} from "@/lib/direct-devices/authority";
import { initErrorReporting } from "@/lib/error-reporting";
// Defines the background sync task on every launch, including headless ones.
import "@/lib/health-sync/scheduler";
import { acceptMagicLinkUrl, MagicLinkNoAccountError } from "@/lib/magic-link";
import { CLOUD_SERVER_URL } from "@/lib/server/server-address";
import { useServer } from "@/lib/server/server-url";
import { switchServer } from "@/lib/server/switch-server";
import { queryClient } from "@/utils/orpc";

// Issue #54 — optional, PHI-scrubbed error reporting; off without a DSN.
initErrorReporting();
// Show pushes that arrive while the app is open (quietly); taps are handled below.
installForegroundNotificationHandler();

export const unstable_settings = {
  initialRouteName: "(drawer)",
};

function MagicLinkLifecycle() {
  const { toast } = useToast();
  const toastRef = useRef(toast);
  const initialUrlStarted = useRef(false);
  toastRef.current = toast;
  const { t } = useLingui();
  const failedRef = useRef("");
  failedRef.current = t`Could not complete sign-in. Please try again.`;
  const noAccountRef = useRef("");
  noAccountRef.current = t`There is no account for this email yet. Create an account or ask for an invitation first, then sign in.`;

  useEffect(() => {
    const handle = async (url: string | null) => {
      if (!url) return;
      try {
        await acceptMagicLinkUrl(url);
      } catch (error) {
        const label =
          error instanceof MagicLinkNoAccountError ? noAccountRef.current : failedRef.current;
        toastRef.current.show({ variant: "danger", label });
      }
    };
    if (!initialUrlStarted.current) {
      initialUrlStarted.current = true;
      void Linking.getInitialURL()
        .then(handle)
        .catch(() => {
          toastRef.current.show({ variant: "danger", label: failedRef.current });
        });
    }
    const subscription = Linking.addEventListener("url", ({ url }) => void handle(url));
    return () => subscription.remove();
  }, []);
  return null;
}

/**
 * Issue #295 — nothing that talks to a server renders before one is chosen.
 * Keyed on the server, so a switch remounts every screen and hook against
 * the new one.
 */
function ServerGate({ children }: { children: ReactNode }) {
  const server = useServer();
  const pendingSignUp = useRef(false);
  if (server.status === "loading") return null;
  if (server.status === "unset") {
    return (
      <ServerChoice
        onChoose={async (url, destination) => {
          pendingSignUp.current = destination === "sign-up";
          await switchServer(url);
        }}
      />
    );
  }
  return (
    <ServerCompatibilityGate key={server.url} url={server.url}>
      <Fragment key={server.url}>
        <ServerRuntime>
          <DirectDeviceSessionObserver serverUrl={server.url} />
          {children}
          {server.url === CLOUD_SERVER_URL && <OpenCloudSignUp pending={pendingSignUp} />}
        </ServerRuntime>
      </Fragment>
    </ServerCompatibilityGate>
  );
}

// The picker runs before the navigator exists. Consume this tap only after
// the server check and stack mount. Pushing keeps Sign in underneath for Back.
function OpenCloudSignUp({ pending }: { pending: RefObject<boolean> }) {
  const ready = Boolean(useRootNavigationState()?.key);
  useEffect(() => {
    if (!ready || !pending.current) return;
    pending.current = false;
    router.push("/sign-up");
  }, [pending, ready]);
  return null;
}

/** Headless authority observer lives inside the server gate and follows auth-session installs. */
function DirectDeviceSessionObserver({ serverUrl }: { serverUrl: string }) {
  const auth = getAuthClient();
  const { data } = auth.useSession();
  const userId = data?.user?.id;
  const session = data?.session as
    | { id?: string; activeOrganizationId?: string | null }
    | undefined;
  const organizationId = session?.activeOrganizationId;
  const sessionId = session?.id;
  useEffect(() => {
    if (userId && organizationId && sessionId) {
      installDirectDeviceAuthority({ serverUrl, userId, organizationId }, sessionId);
    } else {
      invalidateDirectDeviceAuthority();
    }
    return () => invalidateDirectDeviceAuthority();
  }, [serverUrl, userId, organizationId, sessionId]);
  return null;
}

function StackLayout() {
  const { t } = useLingui();
  return (
    <Stack
      screenOptions={{ headerTitleStyle: { fontFamily: DISPLAY_FONT } }}
      screenLayout={({ route, children }) =>
        ["onboarding", "sign-up", "server", "+not-found"].includes(route.name) ? (
          <>{children}</>
        ) : (
          <FirstRunGate>{children}</FirstRunGate>
        )
      }
    >
      <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
      <Stack.Screen
        name="log-food"
        options={{ headerShown: false, presentation: "fullScreenModal" }}
      />
      <Stack.Screen name="quick-log" options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="log-lab-result" options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="edit-lab-range" options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen
        name="scan-lab-report"
        options={{ headerShown: false, presentation: "modal" }}
      />
      <Stack.Screen
        name="check-in"
        options={{ headerShown: false, presentation: "fullScreenModal" }}
      />
      <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="sign-up" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ title: t`Modal`, presentation: "modal" }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <AppI18nProvider>
      <DisplayPreferencesProvider>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <AppThemeProvider>
                <HeroUINativeProvider
                  config={{ textProps: { maxFontSizeMultiplier: CONTROL_MAX_FONT_SCALE } }}
                >
                  <BloomFonts>
                    <ServerGate>
                      <MagicLinkLifecycle />
                      <LocaleSync />
                      <StackLayout />
                      <PushNotificationLifecycle />
                    </ServerGate>
                  </BloomFonts>
                </HeroUINativeProvider>
              </AppThemeProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </DisplayPreferencesProvider>
    </AppI18nProvider>
  );
}
