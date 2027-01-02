import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { Link, usePathname } from "expo-router";
import { Drawer, type DrawerContentComponentProps } from "expo-router/drawer";
import { cn } from "heroui-native";
import {
  CalendarHeart,
  ChefHat,
  FileDown,
  FlaskConical,
  Footprints,
  Gauge,
  HeartPulse,
  History,
  LayoutDashboard,
  Leaf,
  ListChecks,
  Lock,
  type LucideIcon,
  Mail,
  MessageCircle,
  MessageSquareText,
  Moon,
  PersonStanding,
  Pill,
  Scale,
  Settings,
  ShieldCheck,
  Target,
  User,
  Users,
  UtensilsCrossed,
} from "lucide-react-native";
import React, { useCallback, useEffect, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BloomMark, DISPLAY_MAX_FONT_SCALE } from "@/components/bloom";
import { DISPLAY_FONT } from "@/components/fonts";
import { ThemeToggle } from "@/components/theme-toggle";
import { HealthDataConsentPrompt } from "@/components/health-data-consent-prompt";
import { DemoBanner } from "@/components/demo-banner";
import { HomeWidgetSync } from "@/components/home-widget-sync";
import { QuickActionsSync } from "@/components/quick-log/quick-actions-sync";
import { authClient } from "@/lib/auth-client";
import { isRouteVisible } from "@/lib/modules/routes";
import { useModules } from "@/lib/modules/use-modules";
import { wasServerChosenThisRun } from "@/lib/server/server-url";
import { queryClient } from "@/utils/orpc";
import { useThemeColor } from "@/utils/theme";

type DrawerItem = {
  label: MessageDescriptor;
  href:
    | "/(drawer)/(tabs)"
    | "/(drawer)/(tabs)/nutrition"
    | "/scores"
    | "/preventive-care"
    | "/supplements"
    | "/micronutrients"
    | "/recipe-drafts"
    | "/food-draft"
    | "/timeline"
    | "/records/sleep"
    | "/records/activity"
    | "/records/vitals"
    | "/private-measurements"
    | "/cycle"
    | "/body-map"
    | "/body"
    | "/records/labs"
    | "/goals"
    | "/trackers"
    | "/exercise-library"
    | "/exports"
    | "/coach"
    | "/sharing"
    | "/invitations"
    | "/profile"
    | "/settings";
  icon: LucideIcon;
};

/**
 * The drawer, grouped like the web sidebar by what someone came to do:
 * Today, My body, Habits, More. Every destination keeps its place.
 */
const DRAWER_GROUPS: readonly { label: MessageDescriptor; items: readonly DrawerItem[] }[] = [
  {
    label: msg`Today`,
    items: [
      { label: msg`Today`, href: "/(drawer)/(tabs)", icon: LayoutDashboard },
      { label: msg`Coach`, href: "/coach", icon: MessageCircle },
      { label: msg`Scores`, href: "/scores", icon: Gauge },
      { label: msg`Preventive care`, href: "/preventive-care", icon: ShieldCheck },
    ],
  },
  {
    label: msg`My body`,
    items: [
      { label: msg`Sleep`, href: "/records/sleep", icon: Moon },
      { label: msg`Activity`, href: "/records/activity", icon: Footprints },
      { label: msg`Vitals`, href: "/records/vitals", icon: HeartPulse },
      { label: msg`Body`, href: "/body", icon: Scale },
      { label: msg`Labs`, href: "/records/labs", icon: FlaskConical },
      { label: msg`Cycle`, href: "/cycle", icon: CalendarHeart },
      { label: msg`Body map`, href: "/body-map", icon: PersonStanding },
      { label: msg`Private measurements`, href: "/private-measurements", icon: Lock },
      { label: msg`Timeline`, href: "/timeline", icon: History },
    ],
  },
  {
    label: msg`Habits`,
    items: [
      { label: msg`Meal diary`, href: "/(drawer)/(tabs)/nutrition", icon: UtensilsCrossed },
      { label: msg`Describe a meal`, href: "/food-draft", icon: MessageSquareText },
      { label: msg`Recipe draft`, href: "/recipe-drafts", icon: ChefHat },
      { label: msg`Micronutrients`, href: "/micronutrients", icon: Leaf },
      { label: msg`Goals`, href: "/goals", icon: Target },
      { label: msg`Trackers`, href: "/trackers", icon: ListChecks },
      { label: msg`Supplements`, href: "/supplements", icon: Pill },
    ],
  },
  {
    label: msg`More`,
    items: [
      { label: msg`Clinical export`, href: "/exports", icon: FileDown },
      { label: msg`Sharing`, href: "/sharing", icon: Users },
      { label: msg`Invitations`, href: "/invitations", icon: Mail },
      { label: msg`Profile`, href: "/profile", icon: User },
      { label: msg`Settings`, href: "/settings", icon: Settings },
    ],
  },
];

/** Stable, language-independent id for a drawer item (`drawer-records-sleep`), for e2e tests (#302). */
function drawerItemTestId(href: DrawerItem["href"]): string {
  if (href === "/(drawer)/(tabs)") return "drawer-cockpit";
  if (href === "/(drawer)/(tabs)/nutrition") return "drawer-meal-diary";
  return `drawer-${href.slice(1).replace(/\//g, "-")}`;
}

/** Header title per route; anything else is the Cockpit. */
const HEADER_TITLES: Readonly<Record<string, MessageDescriptor>> = {
  "/timeline": msg`Timeline`,
  "/body": msg`Body`,
  "/coach": msg`Coach`,
  "/sharing": msg`Sharing`,
  "/profile": msg`Profile`,
  "/records/sleep": msg`Sleep`,
  "/records/activity": msg`Activity`,
  "/records/vitals": msg`Vitals`,
  "/private-measurements": msg`Private measurements`,
  "/cycle": msg`Cycle`,
  "/body-map": msg`Body map`,
  "/records/labs": msg`Labs`,
  "/supplements": msg`Supplements`,
  "/nutrition": msg`Meal diary`,
  "/micronutrients": msg`Micronutrients`,
  "/nutrition-targets": msg`Nutrition targets`,
  "/recipe-drafts": msg`Recipe draft`,
  "/food-draft": msg`Describe a meal`,
  "/foods": msg`My foods`,
  "/workouts": msg`Training`,
  "/training": msg`Training`,
  "/goals": msg`Goals`,
  "/trackers": msg`Trackers`,
  "/routines": msg`Routines`,
  "/exercise-library": msg`Exercise library`,
  "/exports": msg`Clinical export`,
  "/settings": msg`Settings`,
  "/settings/devices": msg`Devices`,
  "/settings/modules": msg`Modules`,
  "/settings/telegram": msg`Daily reminders`,
  "/settings/ai-apps": msg`Connected AI apps`,
  "/scores": msg`Scores`,
  "/invitations": msg`Invitations`,
  "/preventive-care": msg`Preventive care`,
  // The page carries the full "Instance configuration" title; the bar keeps a
  // short one so the centred iOS title is not cut off.
  "/admin/settings": msg`Administration`,
};

function DrawerContent() {
  const pathname = usePathname();
  const { _ } = useLingui();
  const insets = useSafeAreaInsets();
  const ink3 = useThemeColor("ink-3");
  const signal = useThemeColor("signal");
  const sidebar = useThemeColor("sidebar");
  // Onboarding stage 1: a hidden module leaves the drawer (its screens still
  // open from a link). Everything shows while the profile loads.
  const { enabled } = useModules();

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: sidebar,
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom + 16,
      }}
      accessibilityRole="menu"
    >
      <View className="flex-row items-center gap-2.5 px-5 pb-5">
        <BloomMark size={30} />
        <Text
          className="font-display text-2xl font-semibold text-ink"
          maxFontSizeMultiplier={DISPLAY_MAX_FONT_SCALE}
        >
          OpenValens
        </Text>
      </View>

      <View className="gap-5 px-3">
        {DRAWER_GROUPS.map((group) => ({
          ...group,
          items: group.items.filter((item) => isRouteVisible(item.href, enabled)),
        }))
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <View key={group.label.id} className="gap-0.5">
              <Text
                className="px-3 pb-1 font-sans text-[13px] font-semibold text-ink-3"
                accessibilityRole="header"
              >
                {_(group.label)}
              </Text>
              {group.items.map((item) => {
                // The Cockpit tab lives at "/" too; its href names the tabs group so it is
                // not confused with the sign-in screen at (drawer)/index.
                const active =
                  pathname === item.href || (item.href === "/(drawer)/(tabs)" && pathname === "/");
                const ItemIcon = item.icon;
                return (
                  <Link key={item.href} href={item.href} asChild>
                    <Pressable
                      testID={drawerItemTestId(item.href)}
                      className={cn(
                        "min-h-11 flex-row items-center gap-3 rounded-2xl px-3 py-2.5 active:bg-paper-2",
                        active && "bg-sidebar-accent",
                      )}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={_(item.label)}
                    >
                      <ItemIcon size={19} color={active ? signal : ink3} strokeWidth={2} />
                      <Text
                        className={cn(
                          "font-sans text-[15px]",
                          active
                            ? "font-semibold text-sidebar-accent-foreground"
                            : "font-medium text-ink-2",
                        )}
                      >
                        {_(item.label)}
                      </Text>
                    </Pressable>
                  </Link>
                );
              })}
            </View>
          ))}
      </View>
    </ScrollView>
  );
}

/**
 * A launch signed in opens the tabs (#271), so nothing else leaves them when
 * the session ends: Sign out, Delete account or an expired session left the
 * tabs on screen, signed out (#380). When a signed-in session goes away this
 * opens the sign-in screen (this drawer's `index`), by screen name: in the
 * app, "/" resolves to the Cockpit tab. When someone then signs in, it drops
 * the errors the mounted screens cached while signed out, so they load again.
 * Rendered in the drawer content, which stays mounted, to reach the drawer's
 * navigation.
 */
function SessionChangeNavigator({ navigation }: Pick<DrawerContentComponentProps, "navigation">) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id ?? null;
  // The setup gate can remount this drawer while a session is ending. The
  // first settled value may already be signed out, with no transition to see.
  const lastUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (isPending) return;
    const previous = lastUserId.current;
    lastUserId.current = userId;
    if (previous === userId) return;
    if (userId === null) {
      // A restored navigation state can still point at an authenticated tab.
      const state = navigation.getState();
      if (state.routes[state.index]?.name !== "index") navigation.navigate("index");
    } else if (previous !== undefined) {
      void queryClient.resetQueries();
    }
  }, [isPending, navigation, userId]);
  return null;
}

function DrawerLayout() {
  const { data: session } = authClient.useSession();
  const themeColorForeground = useThemeColor("foreground");
  const themeColorBackground = useThemeColor("background");
  const themeColorSidebar = useThemeColor("sidebar");
  const pathname = usePathname();

  const renderThemeToggle = useCallback(() => <ThemeToggle />, []);

  const { _ } = useLingui();
  // A conversation lives at /coach/<id>; its bar reads "Coach" too.
  const titleKey = pathname.startsWith("/coach/")
    ? "/coach"
    : pathname.startsWith("/goals/")
      ? "/goals"
      : pathname.startsWith("/trackers/")
        ? "/trackers"
        : pathname.startsWith("/exercise/")
          ? "/exercise-library"
          : pathname;
  const headerTitle = _(HEADER_TITLES[titleKey] ?? msg`Today`);

  return (
    <View className="flex-1">
      <DemoBanner />
      <HealthDataConsentPrompt />
      <QuickActionsSync />
      <HomeWidgetSync />

      <Drawer
        // The drawer can mount afresh after both server selection and logout.
        initialRouteName={!session?.user || wasServerChosenThisRun() ? "index" : "(tabs)"}
        drawerContent={({ navigation }) => (
          <>
            <SessionChangeNavigator navigation={navigation} />
            <DrawerContent />
          </>
        )}
        screenOptions={{
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
          headerTitleStyle: {
            fontFamily: DISPLAY_FONT,
            fontWeight: "600",
            fontSize: 19,
            color: themeColorForeground,
          },
          // Fixed size, as iOS bar titles: the bar keeps its height, so at the
          // accessibility text sizes a scaled title was cut in half (#379).
          headerTitleAllowFontScaling: false,
          headerShadowVisible: false,
          headerRight: renderThemeToggle,
          drawerStyle: { backgroundColor: themeColorSidebar },
        }}
      >
        <Drawer.Screen
          name="index"
          options={{
            // The welcome screen carries its own wordmark; no bar title.
            headerTitle: "",
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="(tabs)"
          options={{
            headerTitle,
            drawerLabel: () => null,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="records/sleep"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="records/activity"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="records/vitals"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="records/labs"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="private-measurements"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="cycle"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="body-map"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="goals"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="goals/[goalId]"
          options={{
            headerTitle: headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="trackers"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="trackers/[trackerId]"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="routines"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="supplements"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="micronutrients"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="recipe-drafts"
          options={{ headerTitle, drawerItemStyle: { display: "none" } }}
        />
        <Drawer.Screen
          name="food-draft"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="nutrition-targets"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="foods"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="exports"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="workouts"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="exercise-library"
          options={{ headerTitle, drawerItemStyle: { display: "none" } }}
        />
        <Drawer.Screen
          name="exercise/[exerciseId]"
          options={{ headerTitle, drawerItemStyle: { display: "none" } }}
        />
        <Drawer.Screen
          name="coach/index"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="coach/[conversationId]"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="sharing"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="invitations"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="scores"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="preventive-care"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="insight-settings"
          options={{
            headerTitle: "Insight notifications",
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="profile"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="settings"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="settings/devices"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="settings/modules"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="settings/ai-apps"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="settings/telegram"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
        <Drawer.Screen
          name="admin/settings"
          options={{
            headerTitle,
            drawerItemStyle: { display: "none" },
          }}
        />
      </Drawer>
    </View>
  );
}

export default DrawerLayout;
