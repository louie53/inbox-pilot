import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { text, type Lang } from "@web/text";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Pill } from "./Pill";
import { Words } from "./Words";

type Props = {
  lang: Lang;
  checking: boolean;
  failed: boolean; // the last check
  onCheck: () => void;
  onMenu: () => void;
};

export function Header({ lang, checking, failed, onCheck, onMenu }: Props) {
  const { top } = useSafeAreaInsets(); // the clock and the camera are there
  const side = useSide();
  const colors = useColors();
  const t = text[lang];

  return (
    <View
      style={[
        styles.top,
        { paddingTop: Math.max(14, top), paddingHorizontal: side },
      ]}
    >
      <Pill size={36} round aria-label={t.menu} onPress={onMenu}>
        <Icon name="menu" size={20} color={colors.hint} />
      </Pill>
      <Words
        numberOfLines={1}
        maxFontSizeMultiplier={1.2} // or there is no room for the button next to it
        style={styles.name}
      >
        Inbox Pilot
      </Words>

      <Pill
        size={36}
        strong
        style={styles.check}
        aria-busy={checking}
        onPress={onCheck}
      >
        {checking ? (
          <ActivityIndicator
            size="small"
            color={colors.onAccent}
            style={styles.spinner}
          />
        ) : (
          <Icon name="refresh" size={17} color={colors.onAccent} />
        )}
        <Words
          numberOfLines={1}
          style={[styles.checkWords, { color: colors.onAccent }]}
        >
          {checking ? t.checking : failed ? t.checkFailed : t.check}
        </Words>
      </Pill>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  name: { flex: 1, fontSize: 18, fontWeight: "600" },
  check: { paddingLeft: 11, paddingRight: 14 },
  checkWords: { fontSize: 14, fontWeight: "600" },
  spinner: { width: 17, height: 17 },
});
