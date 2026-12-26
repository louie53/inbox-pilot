import { useRef, useState } from "react";
import {
  Alert,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { clock, monthDay, weekday } from "@web/dates";
import { text, type Lang } from "@web/text";
import type { OwnEvent } from "@web/types";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { Card } from "./Card";
import { DaySheet } from "./DaySheet";
import { Action, Line, Picked } from "./Line";
import { Pill } from "./Pill";
import { Segments } from "./Segments";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";
import { TimeSheet } from "./TimeSheet";
import { Words } from "./Words";

type Props = {
  event: OwnEvent; // as it is now. Without an id it is a new one
  today: string;
  lang: Lang;
  notifies: boolean; // the phone shows our notifications
  onNotify: () => void; // turn them on
  onSave: (event: OwnEvent) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
};

// The form for something of your own in the calendar, a new one or one to change
export function EventSheet(props: Props) {
  const { today, lang, notifies, onSave, onDelete, onClose } = props;
  const [event, setEvent] = useState(props.event);
  const [picks, setPicks] = useState<"day" | "time" | null>(null); // the sheet over this one
  const [busy, setBusy] = useState(false);
  const [notSaved, setNotSaved] = useState(false);
  const input = useRef<TextInputInstance>(null);
  const colors = useColors();
  const t = text[lang];

  const { id, key_date, time, repeat, reminder } = event;
  const title = event.title.trim();
  const date = Number(key_date.slice(8));

  function change(part: Partial<OwnEvent>) {
    setEvent((event) => ({ ...event, ...part }));
  }

  // When it works, Main closes this sheet
  async function send(how: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setNotSaved(false);
    try {
      await how();
    } catch (error) {
      console.error(error);
      setNotSaved(true);
      setBusy(false);
    }
  }

  function save() {
    if (title) send(() => onSave({ ...event, title }));
    else input.current?.focus();
  }

  // Asks first
  function remove(id: string) {
    const hint = repeat ? t.deleteRepeatHint : t.deleteEventHint;
    Alert.alert(t.deleteEvent, hint, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.delete,
        style: "destructive",
        onPress: () => send(() => onDelete(id)),
      },
    ]);
  }

  return (
    <Sheet
      title={id ? t.changeEvent : t.newEvent}
      lang={lang}
      form
      onShow={() => {
        if (!id) input.current?.focus(); // you can type at once
      }}
      onClose={onClose}
    >
      <TextInput
        ref={input}
        style={[
          styles.title,
          {
            color: colors.ink,
            backgroundColor: colors.card,
            boxShadow: colors.shadow,
          },
        ]}
        maxFontSizeMultiplier={1.4}
        aria-label={t.eventTitle}
        placeholder={t.eventExample}
        placeholderTextColor={colors.soft}
        keyboardAppearance={colors.keyboard}
        selectionColor={colors.accent}
        autoComplete="off"
        returnKeyType="done"
        value={event.title}
        onChangeText={(title) => change({ title })}
      />

      <Card>
        <Line words={t.day}>
          <Picked
            label={t.day}
            words={t.dayAndWeekday(
              monthDay(key_date, lang),
              weekday(key_date, lang),
            )}
            onPress={() => setPicks("day")}
          />
        </Line>
        <Line words={t.time}>
          <Picked
            label={t.time}
            words={time ? clock(time, lang) : t.wholeDay}
            onPress={() => setPicks("time")}
          />
        </Line>
        <Line words={t.repeat}>
          <Segments
            label={t.repeat}
            options={[
              ["never", t.repeats.never],
              ["week", t.repeats.week],
              ["month", t.repeats.month],
              ["year", t.repeats.year],
            ]}
            picked={repeat ?? "never"}
            onPick={(value) =>
              change({ repeat: value === "never" ? null : value })
            }
          />
        </Line>
        {time && (
          <Line words={t.reminder}>
            <Segments
              label={t.reminder}
              options={[
                ["never", t.reminders.never],
                ["start", t.reminders.start],
                ["hour", t.reminders.hour],
                ["day", t.reminders.day],
              ]}
              picked={reminder ?? "never"}
              onPick={(value) =>
                change({ reminder: value === "never" ? null : value })
              }
            />
          </Line>
        )}
      </Card>

      <Words style={[styles.hint, { color: colors.soft }]}>
        {repeat === "month" && date > 28 && `${t.skips(date)}\n`}
        {time
          ? reminder
            ? t.eventHints[notifies ? "notified" : "off"]
            : t.eventHints.never
          : t.eventHints.wholeDay}
      </Words>
      {time && reminder && !notifies && (
        <View style={styles.turnOn}>
          <TextButton
            words={t.turnOn}
            onPress={() => {
              tick();
              props.onNotify();
            }}
          />
        </View>
      )}
      {notSaved && (
        <Words style={[styles.notSaved, { color: colors.link }]}>
          {t.notSaved}
        </Words>
      )}

      <Pill
        size={50}
        strong
        style={[styles.save, !title && styles.off]}
        aria-disabled={!title}
        aria-busy={busy}
        onPress={save}
      >
        <Words style={[styles.saveWords, { color: colors.onAccent }]}>
          {t.save}
        </Words>
      </Pill>
      {id && (
        <Card>
          <Action words={t.deleteEvent} onPress={() => remove(id)} />
        </Card>
      )}

      {picks === "day" && (
        <DaySheet
          picked={key_date}
          today={today}
          lang={lang}
          onPick={(key_date) => change({ key_date })}
          onClose={() => setPicks(null)}
        />
      )}
      {picks === "time" && (
        <TimeSheet
          title={t.time}
          time={time ?? "09:00"}
          lang={lang}
          // The first time you pick one, it also gets a reminder
          onPick={(picked) =>
            change(time ? { time: picked } : { time: picked, reminder: "hour" })
          }
          onWholeDay={() => change({ time: null, reminder: null })}
          onClose={() => setPicks(null)}
        />
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: {
    minHeight: 56,
    marginTop: 4,
    marginBottom: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    fontSize: 18,
    fontWeight: "600",
  },
  hint: { marginTop: 8, fontSize: 13, lineHeight: 19 },
  turnOn: { marginLeft: -4, flexDirection: "row" }, // so the button is only as wide as its words
  notSaved: { marginTop: 8, fontSize: 14, fontWeight: "600" },
  save: { marginTop: 18, marginBottom: 14, borderRadius: 25 },
  off: { opacity: 0.45 },
  saveWords: { fontSize: 17, fontWeight: "600" },
});
