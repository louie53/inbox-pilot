import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from "react-native";
import { clock } from "@web/dates";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Picked } from "./Line";
import { Over } from "./Over";
import { Pill } from "./Pill";
import { TimeWheels } from "./TimeWheels";
import { ROW } from "./Wheel";
import { Words } from "./Words";

type Props = {
  lang: Lang;
  briefAt: string; // "08:00"
  asks: boolean; // you did not answer yet
  on: boolean; // you said yes, and so did the phone
  onYes: (briefAt: string) => void;
  onNo: () => void;
  onClose: () => void;
};

// In ms
const NOT_YET = 400; // it does not take an answer at first
const SEEN = 1000; // how long you see that it worked
const UNFOLD = 220;

const GAP = 12; // above the wheels

// A window over the brief asks if the app may tell you when there is a new one, and at what time.
// Before you say yes, nothing comes.
// The phone has a question of its own for that, but if you say no there, it asks once more on Android,
// and never again on an iPhone. So this one comes first, and only when you say yes here, the phone asks too
export function AskNotify(props: Props) {
  const { lang, briefAt, asks, on, onYes, onNo, onClose } = props;
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(briefAt);
  const [picking, setPicking] = useState(false); // you see the wheels
  const shown = useAnimatedValue(0);
  const unfolded = useAnimatedValue(0);
  const { height } = useWindowDimensions();
  const colors = useColors();
  const t = text[lang];

  // It comes by itself, so your finger may already be on its way to something in the brief.
  // A tap in that first moment is not an answer
  useEffect(() => {
    Animated.spring(shown, { toValue: 1, useNativeDriver: true }).start();
    const timer = setTimeout(() => setReady(true), NOT_YET);
    return () => clearTimeout(timer);
  }, []);

  // After a no it goes at once. After a yes you first see that it worked
  useEffect(() => {
    if (asks) return;
    const timer = setTimeout(onClose, on ? SEEN : 0);
    return () => clearTimeout(timer);
  }, [asks, on]);

  function pickTime() {
    setPicking(!picking);
    Animated.timing(unfolded, {
      toValue: picking ? 0 : 1,
      duration: UNFOLD,
      easing: Easing.out(Easing.cubic), // fast at the start, so it answers your finger at once
      useNativeDriver: false, // not possible for a height
    }).start();
  }

  const scale = shown.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1],
  });
  const wheelsHeight = unfolded.interpolate({
    inputRange: [0, 1],
    outputRange: [0, GAP + ROW * 3],
  });

  return (
    <Over onClose={asks ? onNo : onClose}>
      {/* This lies over the whole veil. So a tap next to the window does nothing: it asks only once,
      and an accident should not be a no */}
      <View style={styles.page}>
        <Animated.View
          style={[
            styles.window,
            {
              backgroundColor: colors.card,
              pointerEvents: ready && !on ? "auto" : "none",
              transform: [{ scale }],
            },
          ]}
        >
          {height >= 600 && ( // in half a screen there is no room for it
            <View style={[styles.tile, { backgroundColor: colors.askTile }]}>
              <Icon name="bell" size={27} color={colors.askKind} />
            </View>
          )}
          <Words role="heading" style={styles.title}>
            {t.askNotify}
          </Words>
          <View style={styles.when}>
            <Words style={{ color: colors.hint }}>{t.everyDayAt}</Words>
            <Picked
              label={t.everyDayAt}
              words={clock(time, lang)}
              open={picking}
              onPress={pickTime}
            />
          </View>

          <Animated.View
            style={[styles.fold, { height: wheelsHeight, opacity: unfolded }]}
            aria-hidden={!picking}
          >
            <View style={styles.wheels}>
              <TimeWheels time={time} lang={lang} around={1} onTurn={setTime} />
            </View>
          </Animated.View>

          <Pill size={50} strong style={styles.yes} onPress={() => onYes(time)}>
            {on && <Icon name="check" size={19} color={colors.onAccent} />}
            <Words
              maxFontSizeMultiplier={1.2} // or it gets too long for a narrow phone
              style={[styles.yesWords, { color: colors.onAccent }]}
            >
              {on ? t.turnedOn : t.yesNotify}
            </Words>
          </Pill>
          {/* After a yes its place stays empty, so the window keeps its size */}
          <Pressable
            role="button"
            aria-hidden={on}
            style={({ pressed }) => [
              styles.no,
              pressed && styles.pressed,
              on && styles.gone,
            ]}
            onPress={onNo}
          >
            <Words style={[styles.noWords, { color: colors.hint }]}>
              {t.noNotify}
            </Words>
          </Pressable>
        </Animated.View>
      </View>
    </Over>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  window: {
    width: "100%",
    maxWidth: 330,
    paddingTop: 24,
    paddingHorizontal: 22,
    paddingBottom: 10,
    borderRadius: 28,
    alignItems: "center",
  },
  tile: {
    width: 54,
    height: 54,
    marginBottom: 14,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    maxWidth: 236, // or only the last word is on the second line
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 27,
    textAlign: "center",
  },
  when: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 10,
    rowGap: 6,
  },
  fold: { alignSelf: "stretch", overflow: "hidden" },
  wheels: { marginTop: GAP },

  yes: { marginTop: 20, alignSelf: "stretch", borderRadius: 25 },
  yesWords: { fontSize: 17, fontWeight: "600" },
  no: { height: 48, paddingHorizontal: 24, justifyContent: "center" },
  noWords: { fontSize: 15, fontWeight: "600" },
  pressed: { opacity: 0.6 },
  gone: { opacity: 0 },
});
