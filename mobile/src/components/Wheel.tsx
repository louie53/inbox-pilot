import { useRef, useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  useAnimatedValue,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from "react-native";
import { tick } from "../haptics";
import { Words } from "./Words";

export const ROW = 46; // how high a row is
const FAR = 2; // this many rows from the middle they are the smallest and lightest

type Props = {
  label: string; // for a screen reader
  rows: string[];
  picked: number; // which row is in the middle
  around: number; // how many you see above that one, and below it
  onPick: (row: number) => void;
};

// Rows that you turn with your finger, like on an alarm clock. The one in the middle is picked
export function Wheel({ label, rows, picked, around, onPick }: Props) {
  const [start] = useState({ x: 0, y: picked * ROW });
  const turned = useAnimatedValue(start.y); // how far it is turned
  const list = useRef<ScrollViewInstance>(null);

  // Tells which row is in the middle, also while the wheel still rolls, and you feel each new one.
  // It is made only once: a new one for every row would make the wheel stop for a moment
  const [onScroll] = useState(() => {
    let last = picked;
    return Animated.event([{ nativeEvent: { contentOffset: { y: turned } } }], {
      useNativeDriver: true,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const at = Math.round(event.nativeEvent.contentOffset.y / ROW);
        const row = Math.min(Math.max(at, 0), rows.length - 1); // an iPhone lets you pull it too far
        if (row === last) return;
        last = row;
        tick();
        onPick(row);
      },
    });
  });

  return (
    <View
      role="radiogroup"
      aria-label={label}
      style={[styles.wheel, { height: ROW * (around * 2 + 1) }]}
    >
      <Animated.ScrollView
        ref={list}
        contentOffset={start}
        contentContainerStyle={{ paddingVertical: ROW * around }} // so the first and the last one also get to the middle
        // It always stops with a row in the middle. Not with snapToInterval:
        // Android rounds that to whole pixels, so at 23 it would be 4 too low
        snapToOffsets={rows.map((_, row) => row * ROW)}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        onScroll={onScroll}
      >
        {rows.map((words, row) => (
          <Row
            key={words}
            words={words}
            row={row}
            turned={turned}
            isPicked={row === picked}
            onPress={() => list.current?.scrollTo({ y: row * ROW })}
          />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

type RowProps = {
  words: string;
  row: number;
  turned: Animated.Value;
  isPicked: boolean;
  onPress: () => void;
};

// The further from the middle, the smaller and lighter
function Row({ words, row, turned, isPicked, onPress }: RowProps) {
  const [look] = useState(() => {
    const near = (least: number) =>
      turned.interpolate({
        inputRange: [row - FAR, row, row + FAR].map((at) => at * ROW),
        outputRange: [least, 1, least],
        extrapolate: "clamp",
      });
    return { opacity: near(0.25), transform: [{ scale: near(0.8) }] };
  });

  return (
    <Pressable role="radio" aria-checked={isPicked} onPress={onPress}>
      <Animated.View style={[styles.row, look]}>
        <Words maxFontSizeMultiplier={1.2} style={styles.words}>
          {words}
        </Words>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wheel: { width: 78 },
  row: { height: ROW, alignItems: "center", justifyContent: "center" },
  words: { fontSize: 23, fontWeight: "600", fontVariant: ["tabular-nums"] },
});
