import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  useAnimatedValue,
  View,
} from "react-native";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Words } from "./Words";

type Props = {
  title: string;
  note: string; // what you have to do before the day itself: 1 月 10 日前要报名
  lang: Lang;
  lit: boolean;
  onOpen: () => void;
  onClose: () => Promise<void>;
};

// A small card that pops up under the brief. Once you close it, it does not come back
export function HeadsUp({ title, note, lang, lit, onOpen, onClose }: Props) {
  const shown = useAnimatedValue(0); // 0: gone, 1: in its place
  const under = useAnimatedValue(0); // the space under it. Below 0, the next card moves up into its place
  const height = useRef(0);
  const colors = useColors();
  const t = text[lang];

  const popUp = () =>
    Animated.spring(shown, {
      toValue: 1,
      delay: 500, // after the brief, so you see it come
      useNativeDriver: true,
    }).start();
  useEffect(popUp, []);

  function close() {
    Animated.parallel([
      Animated.timing(shown, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(under, {
        toValue: -height.current,
        duration: 220,
        useNativeDriver: false, // not possible for a margin
      }),
    ]).start(async () => {
      try {
        await onClose();
      } catch (error) {
        console.error(error);
        under.setValue(0);
        popUp(); // the backend does not know, so it is not closed
      }
    });
  }

  const up = shown.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  const scale = shown.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  });

  return (
    <Animated.View
      style={[styles.place, { marginBottom: under }]}
      onLayout={(event) => {
        height.current = event.nativeEvent.layout.height;
      }}
    >
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: colors.card, boxShadow: colors.shadow },
          lit && {
            backgroundImage: `linear-gradient(${colors.lit}, ${colors.lit})`,
          },
          { opacity: shown, transform: [{ translateY: up }, { scale }] },
        ]}
      >
        <Pressable
          role="button"
          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
          onPress={onOpen}
        >
          <View style={[styles.tile, { backgroundColor: colors.askTile }]}>
            <Icon name="bell" size={21} color={colors.askKind} />
          </View>
          <View style={styles.words}>
            <Words style={[styles.label, { color: colors.soft }]}>
              {t.headsUpTitle}
            </Words>
            <Words numberOfLines={2} style={styles.title}>
              {title}
            </Words>
            <Words style={[styles.note, { color: colors.link }]}>{note}</Words>
          </View>
        </Pressable>
        {/* Next to the other button and not in it, or a screen reader could not find it */}
        <Pressable
          role="button"
          aria-label={`${t.closeHeadsUp} ${title}`}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          onPress={close}
        >
          <Icon name="close" size={16} color={colors.soft} />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { paddingTop: 14 },
  card: { borderRadius: 20, flexDirection: "row" },
  open: {
    flex: 1,
    paddingVertical: 13,
    paddingLeft: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  words: { flex: 1 },
  label: { fontSize: 13, lineHeight: 19 },
  title: { fontWeight: "600", lineHeight: 22 },
  note: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
  close: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
});
