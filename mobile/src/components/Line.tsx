import type { ReactNode } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Pill } from "./Pill";
import { Words } from "./Words";

type LineProps = { words: string; children: ReactNode };

// A row in a card. Words at the left, and what you can pick at the right
export function Line({ words, children }: LineProps) {
  return (
    <View style={styles.line}>
      <Words style={styles.words}>{words}</Words>
      {children}
    </View>
  );
}

type PickedProps = {
  label: string; // for a screen reader
  words: string;
  open?: boolean; // you see what you can pick from, right under it
  onPress: () => void;
};

// What is picked now. After a tap on it you can pick something else
export function Picked({ label, words, open, onPress }: PickedProps) {
  const { hint } = useColors();
  return (
    <Pill
      size={34}
      style={styles.picked}
      aria-label={`${label} ${words}`}
      aria-expanded={open}
      onPress={() => {
        Keyboard.dismiss();
        onPress();
      }}
    >
      <Words style={styles.pickedWords}>{words}</Words>
      <Icon name={open ? "up" : "down"} size={15} color={hint} />
    </Pill>
  );
}

type ActionProps = {
  words: string;
  icon?: "next" | "out"; // at the right: it opens a page, or another app
  onPress: () => void;
};

// A row that is only words you can tap
export function Action({ words, icon, onPress }: ActionProps) {
  const { link, hint } = useColors();
  return (
    <Pressable
      role="button"
      style={({ pressed }) => [styles.line, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Words style={[styles.words, { color: link }]}>{words}</Words>
      {icon && <Icon name={icon} size={17} color={hint} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    minHeight: 54,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap", // big words can push the choices to a second line
    alignItems: "center",
    alignContent: "center",
    gap: 7,
  },
  words: { flexGrow: 1 },
  picked: { paddingLeft: 14, paddingRight: 11, borderRadius: 17, gap: 5 },
  pickedWords: { fontSize: 15, fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
