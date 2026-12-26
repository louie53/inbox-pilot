import type { ReactNode } from "react";
import { Animated, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { useSwipe } from "../useSwipe";
import { Icon } from "./Icon";
import { Over } from "./Over";
import { Pill } from "./Pill";
import { Words } from "./Words";

type Props = {
  title: string;
  lang: Lang;
  form?: boolean; // a high one that scrolls. What you type is at the top, so the keyboard does not cover it
  onShow?: () => void;
  onClose: () => void;
  children: ReactNode;
};

export const SHEET_EDGE = 24; // left and right of what is in it

// Comes up from the bottom to pick something, or to fill something in
export function Sheet(props: Props) {
  const { title, lang, form, onShow, onClose, children } = props;
  const { bottom } = useSafeAreaInsets();
  const { place, swipe } = useSwipe("bottom", onClose);
  const colors = useColors();
  const inside = [styles.inside, { paddingBottom: Math.max(20, bottom + 6) }];

  return (
    <Over onShow={onShow} onClose={onClose}>
      <Animated.View
        style={[
          styles.sheet,
          { backgroundColor: form ? colors.base : colors.card },
          form && styles.form,
          place,
        ]}
      >
        <View {...swipe} style={styles.head}>
          <Words role="heading" style={styles.title}>
            {title}
          </Words>
          <Pill
            size={36}
            round
            aria-label={text[lang].cancel}
            onPress={onClose}
          >
            <Icon name="close" size={18} color={colors.hint} />
          </Pill>
        </View>
        {form ? (
          <ScrollView
            contentContainerStyle={inside}
            automaticallyAdjustKeyboardInsets // only on an iPhone
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={inside}>{children}</View>
        )}
      </Animated.View>
    </Over>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginTop: "auto", // at the bottom of the screen
    alignSelf: "center",
    width: "100%",
    maxWidth: 480,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  form: { height: "91%" },
  head: {
    paddingTop: 16,
    paddingHorizontal: SHEET_EDGE,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 19, fontWeight: "700", lineHeight: 28 },
  inside: { paddingHorizontal: SHEET_EDGE },
});
