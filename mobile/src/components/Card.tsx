import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useColors } from "../theme";
import { Words } from "./Words";

// A white card with rows, and thin lines between them
export function Card({ children }: { children: ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, boxShadow: colors.shadow },
      ]}
    >
      {/* toArray leaves out the rows that are null or false */}
      {Children.toArray(children).map((row, index) => (
        <View key={index}>
          {row}
          {index > 0 && (
            <View style={[styles.line, { backgroundColor: colors.line }]} />
          )}
        </View>
      ))}
    </View>
  );
}

type RowProps = {
  tile: ReactNode;
  title: string;
  note: string;
  when?: [string, string]; // at the right: 周一, 28 日
  low?: boolean; // so that more rows fit
  lit?: boolean;
  onPress?: () => void;
};

// One thing in a card: a picture, two lines, and the day it happens
export function Row(props: RowProps) {
  const { tile, title, note, when, low, lit, onPress } = props;
  const colors = useColors();
  const look = [
    styles.row,
    low && styles.low,
    lit && { backgroundColor: colors.lit },
  ];
  const inside = (
    <>
      {tile}
      <View style={styles.words}>
        <Words numberOfLines={2} style={styles.title}>
          {title}
        </Words>
        {note !== "" && (
          <Words
            numberOfLines={2}
            style={[styles.note, { color: colors.hint }]}
          >
            {note}
          </Words>
        )}
      </View>
      {when && (
        <View style={styles.when}>
          <Words style={styles.whenFirst}>{when[0]}</Words>
          <Words style={[styles.whenSecond, { color: colors.hint }]}>
            {when[1]}
          </Words>
        </View>
      )}
    </>
  );

  if (!onPress) return <View style={look}>{inside}</View>;
  return (
    <Pressable
      role="button"
      style={({ pressed }) => [look, pressed && styles.pressed]}
      onPress={onPress}
    >
      {inside}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, overflow: "hidden" },
  line: {
    position: "absolute",
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    pointerEvents: "none",
  },

  row: {
    minHeight: 70,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  low: { minHeight: 60, paddingVertical: 7 },
  words: { flex: 1 },
  title: { fontWeight: "600", lineHeight: 22 },
  note: { fontSize: 14, lineHeight: 20 },
  when: { alignItems: "flex-end" },
  whenFirst: { fontSize: 15, fontWeight: "600", lineHeight: 22 },
  whenSecond: { fontSize: 13, lineHeight: 20 },
  pressed: { opacity: 0.6 },
});
