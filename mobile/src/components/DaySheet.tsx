import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { monthDay, pageOf } from "@web/dates";
import { text, type Lang } from "@web/text";
import { tick } from "../haptics";
import { DayNumber, Month, MonthHead } from "./Month";
import { Sheet, SHEET_EDGE } from "./Sheet";

type Props = {
  picked: string; // "2026-12-28"
  today: string;
  lang: Lang;
  onPick: (day: string) => void;
  onClose: () => void;
};

// To pick a day, in the same months as in the calendar, but not in the past. A tap on a day is enough
export function DaySheet({ picked, today, lang, onPick, onClose }: Props) {
  const [page, setPage] = useState(pageOf(picked, today));
  const month = { page, today, lang, first: 0, onPage: setPage };

  return (
    <Sheet title={text[lang].day} lang={lang} onClose={onClose}>
      <MonthHead {...month} />
      {/* The sheet grows upwards, so without room for six weeks the arrows would move away from your finger */}
      <Month {...month} edge={SHEET_EDGE} sixWeeks>
        {(day, outside) => (
          <Pressable
            key={day}
            role="button"
            style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
            aria-label={monthDay(day, lang)}
            aria-selected={day === picked}
            disabled={day < today}
            onPress={() => {
              tick();
              onPick(day);
              onClose();
            }}
          >
            <DayNumber
              day={day}
              today={today}
              lang={lang}
              outside={outside}
              off={day < today}
              picked={day === picked}
            />
          </Pressable>
        )}
      </Month>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1, alignItems: "center" },
  pressed: { opacity: 0.6 },
});
