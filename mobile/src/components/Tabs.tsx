import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { text, type Lang } from "@web/text";
import { tick } from "../haptics";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Words } from "./Words";

export type Tab = "brief" | "calendar" | "plans";

const TABS: Tab[] = ["brief", "calendar", "plans"];
const icons = { brief: "sun", calendar: "calendar", plans: "card" } as const;

type Props = {
  tab: Tab;
  lang: Lang;
  onTab: (tab: Tab) => void;
};

const LINE = 1;
const TAB = 64;

// With the part below it, where you swipe up to go home
export function useTabsHeight() {
  const { bottom } = useSafeAreaInsets();
  return LINE + TAB + Math.max(8, bottom - 10);
}

// The bar at the bottom
export function Tabs({ tab, lang, onTab }: Props) {
  const height = useTabsHeight();
  const side = useSide();
  const colors = useColors();

  return (
    <View
      role="tablist"
      style={[
        styles.tabs,
        {
          height,
          paddingHorizontal: side,
          borderTopColor: colors.line,
          backgroundColor: colors.bar,
        },
      ]}
    >
      {TABS.map((name) => {
        const color = name === tab ? colors.link : colors.soft;
        return (
          <Pressable
            key={name}
            role="tab"
            aria-selected={name === tab}
            style={styles.tab}
            onPress={() => {
              if (name === tab) return;
              tick();
              onTab(name);
            }}
          >
            <Icon name={icons[name]} size={23} color={color} />
            <Words
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[
                styles.words,
                { color, fontWeight: name === tab ? "600" : "500" },
              ]}
            >
              {text[lang].tabs[name]}
            </Words>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { borderTopWidth: LINE, flexDirection: "row" },
  tab: {
    flex: 1,
    height: TAB,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  words: { fontSize: 12, lineHeight: 17 },
});
