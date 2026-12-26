import type { ReactNode } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { useGlide } from "../useGlide";
import { Words } from "./Words";

type Props = {
  tile?: ReactNode;
  words: string;
  on: boolean;
  onToggle: () => void;
};

// A row in the settings that is on or off. You can tap anywhere on it
export function Toggle({ tile, words, on, onToggle }: Props) {
  const colors = useColors();
  const place = useGlide(on ? 20 : 0, { duration: 160 });

  return (
    <Pressable
      role="switch"
      aria-checked={on}
      aria-label={words}
      style={styles.row}
      onPress={() => {
        tick();
        onToggle();
      }}
    >
      {tile}
      <Words style={styles.words}>{words}</Words>
      <View
        style={[
          styles.track,
          { backgroundColor: on ? colors.accent : colors.pill },
        ]}
      >
        <Animated.View
          style={[styles.knob, { transform: [{ translateX: place }] }]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  words: { flex: 1 },
  track: { width: 48, height: 28, padding: 2, borderRadius: 14 },
  knob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    boxShadow: "0px 1px 3px 0px rgba(60, 40, 15, 0.3)",
  },
});
