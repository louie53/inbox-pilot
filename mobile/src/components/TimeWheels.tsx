import type { Dispatch, SetStateAction } from "react";
import { StyleSheet, View } from "react-native";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { ROW, Wheel } from "./Wheel";
import { Words } from "./Words";

const STEP = 5; // minutes

const two = (number: number) => String(number).padStart(2, "0");

const HOURS = Array.from({ length: 24 }, (_, hour) => two(hour)); // 00, 01 ... 23
const HALF_DAY = Array.from({ length: 12 }, (_, hour) => String(hour || 12)); // 12, 1 ... 11
const MINUTES = Array.from({ length: 60 / STEP }, (_, row) => two(row * STEP)); // 00, 05 ... 55

type Props = {
  time: string; // "08:00"
  lang: Lang;
  around: number; // how many rows you see above the picked one, and below it
  onTurn: Dispatch<SetStateAction<string>>;
};

// A time of the day on wheels: the hour, the minute, and in English also am or pm
export function TimeWheels({ time, lang, around, onTurn }: Props) {
  const colors = useColors();
  const t = text[lang];
  const halves = lang === "en"; // 8:00 pm in English, 20:00 in Chinese
  const hour = Number(time.slice(0, 2));
  const minute = Number(time.slice(3));

  // Every wheel keeps the function it got first, so that one cannot use the `hour` and `minute` of now.
  // It gets the newest time from React, and changes only its own part of it
  const turnHour = (change: (hour: number) => number) =>
    onTurn((time) => two(change(Number(time.slice(0, 2)))) + time.slice(2));

  return (
    <View style={styles.wheels}>
      <View
        style={[
          styles.middle,
          { top: ROW * around, backgroundColor: colors.pill },
        ]}
      />
      <Wheel
        label={t.hour}
        rows={halves ? HALF_DAY : HOURS}
        picked={halves ? hour % 12 : hour}
        around={around}
        onPick={(row) =>
          turnHour((hour) => (halves && hour >= 12 ? row + 12 : row))
        }
      />
      <Words style={styles.colon}>:</Words>
      <Wheel
        label={t.minute}
        rows={MINUTES}
        picked={Math.floor(minute / STEP)}
        around={around}
        onPick={(row) => onTurn((time) => time.slice(0, 3) + two(row * STEP))}
      />
      {halves && (
        <Wheel
          label={t.halfDay}
          rows={["am", "pm"]}
          picked={hour < 12 ? 0 : 1}
          around={around}
          onPick={(row) => turnHour((hour) => (hour % 12) + row * 12)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wheels: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  middle: {
    position: "absolute",
    left: 0,
    right: 0,
    height: ROW,
    borderRadius: 14,
  },
  colon: { fontSize: 23, fontWeight: "600" },
});
