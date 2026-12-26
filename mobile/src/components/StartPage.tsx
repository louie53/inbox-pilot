import type { ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Appear } from "./Appear";
import { Fade } from "./Fade";
import { Icon } from "./Icon";
import { Ring } from "./Ring";
import { Words } from "./Words";

const RING = 132;
const ICONS = { plane: 42, check: 56 }; // how big, so that both look the same size

type Props = {
  icon: keyof typeof ICONS;
  far?: number; // how far it is, from 0 to 1. Leave it out when there is nothing to wait for
  title: string;
  words?: string;
  hint?: string; // small, under the button
  children?: ReactNode; // the button. Leave it out when there is nothing to do yet
};

// The pages before the brief: the logo, one line about it, and not more than one button.
// The logo is at the same place on all of them. So from one page to the next, only the words change
export function StartPage(props: Props) {
  const { icon, far, title, words, hint, children } = props;
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const side = useSide();
  const colors = useColors();

  return (
    <>
      <View style={styles.page}>
        <ScrollView
          contentContainerStyle={{
            // A bit above the middle. On a small phone there is less room for that
            paddingTop: top + Math.max(16, height * 0.6 - 310),
            paddingHorizontal: side,
            paddingBottom: 24,
            alignItems: "center",
          }}
        >
          <View style={styles.logo}>
            {far !== undefined && (
              <Appear style={StyleSheet.absoluteFill}>
                <Ring size={RING} far={far} />
              </Appear>
            )}
            <View style={[styles.tile, { backgroundColor: colors.accent }]}>
              <Icon name={icon} size={ICONS[icon]} color={colors.onAccent} />
            </View>
          </View>

          <Appear key={title}>
            <Words role="heading" style={styles.title}>
              {title}
            </Words>
            {words && (
              <Words style={[styles.words, { color: colors.hint }]}>
                {words}
              </Words>
            )}
          </Appear>
        </ScrollView>
        <Fade />
      </View>

      {/* Not in the list, so a small phone also shows it right away */}
      {children && (
        <Appear
          style={{
            paddingTop: 10,
            paddingHorizontal: side,
            paddingBottom: Math.max(20, bottom + 6),
          }}
        >
          {children}
          {hint && (
            <Words style={[styles.hint, { color: colors.soft }]}>{hint}</Words>
          )}
        </Appear>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  logo: {
    width: RING,
    height: RING,
    alignItems: "center",
    justifyContent: "center",
  },
  tile: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginTop: 22,
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 38,
    letterSpacing: -0.4,
    textAlign: "center",
  },
  words: { marginTop: 6, fontSize: 17, lineHeight: 26, textAlign: "center" },
  hint: { marginTop: 12, fontSize: 13, lineHeight: 19, textAlign: "center" },
});
