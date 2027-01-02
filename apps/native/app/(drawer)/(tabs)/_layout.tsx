import { useLingui } from "@lingui/react/macro";
import { Tabs, useRouter } from "expo-router";
import {
  Dumbbell,
  History,
  LayoutDashboard,
  Plus,
  Scale,
  UtensilsCrossed,
} from "lucide-react-native";
import { View } from "react-native";

import { BODY_FONT_MEDIUM, DISPLAY_FONT } from "@/components/fonts";
import { useThemeColor } from "@/utils/theme";
import { useModuleEnabled } from "@/lib/modules/use-modules";

export default function TabLayout() {
  const { t } = useLingui();
  const router = useRouter();
  const themeColorForeground = useThemeColor("foreground");
  const themeColorBackground = useThemeColor("background");
  const themeColorPrimary = useThemeColor("primary");
  const themeColorInk3 = useThemeColor("ink-3");
  const themeColorSheet = useThemeColor("sheet");
  const themeColorRule = useThemeColor("rule");
  const themeColorFood = useThemeColor("food");
  const themeColorPrimaryForeground = useThemeColor("primary-foreground");
  // Onboarding stage 1: the Body tab follows the body module.
  const bodyEnabled = useModuleEnabled("body");
  const activityEnabled = useModuleEnabled("activity");
  const foodEnabled = useModuleEnabled("food");

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: themeColorBackground,
        },
        headerTintColor: themeColorForeground,
        headerTitleStyle: {
          color: themeColorForeground,
          fontFamily: DISPLAY_FONT,
          fontWeight: "600",
        },
        tabBarStyle: {
          backgroundColor: themeColorSheet,
          borderTopColor: themeColorRule,
        },
        tabBarLabelStyle: { fontFamily: BODY_FONT_MEDIUM, fontWeight: "500", fontSize: 11 },
        // Fixed-size labels, as in the iOS tab bar: at the largest text sizes six
        // scaled labels overflow a 375 pt phone (#272). The icons and the screen
        // titles carry the same meaning.
        tabBarAllowFontScaling: false,
        tabBarActiveTintColor: themeColorPrimary,
        tabBarInactiveTintColor: themeColorInk3,
      }}
    >
      <Tabs.Screen
        name="training"
        options={{
          tabBarButtonTestID: "tab-training",
          title: t`Training`,
          href: activityEnabled ? undefined : null,
          tabBarIcon: ({ color, size }) => <Dumbbell size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          tabBarButtonTestID: "tab-cockpit",
          title: t`Today`,
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          tabBarButtonTestID: "tab-timeline",
          title: t`Timeline`,
          tabBarIcon: ({ color, size }) => <History size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          tabBarButtonTestID: "tab-log",
          title: t`Log`,
          tabBarAccessibilityLabel: t`Log something`,
          tabBarIcon: ({ size }) => (
            <View
              className="items-center justify-center rounded-full"
              style={{ width: size + 14, height: size + 14, backgroundColor: themeColorPrimary }}
            >
              <Plus size={size} color={themeColorPrimaryForeground} strokeWidth={2.5} />
            </View>
          ),
        }}
        listeners={{
          // The "+" opens the log picker over the current tab instead of switching to it.
          tabPress: (event) => {
            event.preventDefault();
            router.push("/quick-log");
          },
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          tabBarButtonTestID: "tab-nutrition",
          title: t`Food`,
          href: foodEnabled ? undefined : null,
          tabBarActiveTintColor: themeColorFood,
          tabBarIcon: ({ color, size }) => <UtensilsCrossed size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="body"
        options={{
          tabBarButtonTestID: "tab-body",
          title: t`Body`,
          href: bodyEnabled ? undefined : null,
          tabBarIcon: ({ color, size }) => <Scale size={size - 2} color={color} />,
        }}
      />
    </Tabs>
  );
}
