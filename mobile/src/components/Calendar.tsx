import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { daysOn, isSameMonth, monthDay, monthOn, weekday } from "@web/dates";
import { happensOn, isOn, ofKind, signUpEndsOn } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Home, Item, Kind } from "@web/types";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { DayNumber, Month, MonthHead } from "./Month";
import { Pill } from "./Pill";
import { Words } from "./Words";

type Props = {
  home: Home;
  lang: Lang;
  page: number; // 0 is this month, 1 the next one, -1 the last one
  pickedDay: string | null;
  pickedId: string | null;
  pickedKind: Kind | null; // the calendar shows only this kind
  lit: string[]; // ids of the emails that are lit up
  onPage: (page: number) => void;
  onPickDay: (day: string | null) => void; // null: let go of it
  onPickKind: (kind: Kind) => void;
  onAdd: (day: string) => void; // something of your own on this day
};

const EDGE = 14; // left and right of what is in the card
const KINDS: Kind[] = ["meetup", "deal", "subscription", "other", "own"];

export function Calendar(props: Props) {
  const { home, lang, page, pickedDay, pickedId, pickedKind, lit } = props;
  const { onPage, onPickDay, onPickKind } = props;
  const { today, items } = home;
  const colors = useColors();

  const month = { page, today, lang, onPage };
  const first = monthOn(page, today);
  const days = daysOn(page, today).filter((day) => isSameMonth(day, first));
  const thisMonth = items.filter((item) =>
    days.some((day) => isOn(item, day, today)),
  );
  const shown = ofKind(items, pickedKind);
  // One tag for every kind there is. The picked one always stays, or you could not let go of it
  const kinds = KINDS.filter(
    (kind) => kind === pickedKind || ofKind(items, kind).length > 0,
  );

  return (
    <View
      style={[
        styles.calendar,
        { backgroundColor: colors.card, boxShadow: colors.shadow },
      ]}
    >
      <MonthHead {...month} />

      {/* What each color means, and how many there are in this month.
          One line that scrolls sideways, up to the edge of the card */}
      <ScrollView
        horizontal
        style={styles.tags}
        contentContainerStyle={styles.tagsInside}
        showsHorizontalScrollIndicator={false}
      >
        {kinds.map((kind) => (
          <Tag
            key={kind}
            kind={kind}
            count={ofKind(thisMonth, kind).length}
            picked={kind === pickedKind}
            lang={lang}
            onPick={onPickKind}
          />
        ))}
      </ScrollView>

      <Month {...month} edge={EDGE}>
        {(day, outside) => {
          const isLit = (item: Item) => lit.includes(item.id);
          const isOpen = (item: Item) => item.id === pickedId;
          return (
            <Day
              key={day}
              day={day}
              today={today}
              lang={lang}
              outside={outside}
              items={shown}
              // Tapped, or something that happens on it was opened
              picked={
                day === pickedDay ||
                shown.some((item) => isOpen(item) && happensOn(item, day))
              }
              lit={shown.some((item) => isLit(item) && isOn(item, day, today))}
              onPick={onPickDay}
            />
          );
        }}
      </Month>
      <PickedDay {...props} />
    </View>
  );
}

type TagProps = {
  kind: Kind;
  count: number; // how many there are in this month
  picked: boolean;
  lang: Lang;
  onPick: (kind: Kind) => void;
};

function Tag({ kind, count, picked, lang, onPick }: TagProps) {
  const colors = useColors();
  // None in this month. It still works, because it also picks what is in the lists below
  const empty = count === 0 && !picked;
  const color = picked ? colors.paper : empty ? colors.faint : colors.ink;

  return (
    <Pill
      size={32}
      style={[
        styles.tag,
        empty && styles.off,
        picked && { backgroundColor: colors.ink },
      ]}
      aria-selected={picked}
      onPress={() => {
        tick();
        onPick(kind);
      }}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: colors[`${kind}Dot`] },
          empty && styles.paler,
        ]}
      />
      <Words style={[styles.tagWords, { color }]}>
        {text[lang].tags[kind]}
      </Words>
      <Words style={[styles.tagWords, styles.tagCount, { color }]}>
        {count}
      </Words>
    </Pill>
  );
}

// The line at the bottom: how much there is on the day you tapped, and a button to add something.
// It is always there, so the lists below do not move when you tap a day
function PickedDay({ home, lang, pickedDay, onAdd }: Props) {
  const colors = useColors();
  const t = text[lang];
  // You can look at a day in the past, but there is nothing to plan any more
  const over = pickedDay !== null && pickedDay < home.today;
  // Of every kind, also when the calendar shows only one
  const count = home.items.filter(
    (item) => pickedDay && isOn(item, pickedDay, home.today),
  ).length;

  return (
    <View style={[styles.foot, { borderTopColor: colors.line }]}>
      {pickedDay ? (
        <>
          <View style={styles.footWords}>
            <Words style={styles.footDay}>
              {t.today(monthDay(pickedDay, lang), weekday(pickedDay, lang))}
            </Words>
            <Words style={[styles.footNote, { color: colors.hint }]}>
              {over ? t.over : t.onDay(count)}
            </Words>
          </View>
          {!over && (
            <Pill
              size={38}
              style={[styles.add, { backgroundColor: colors.bubble }]}
              onPress={() => onAdd(pickedDay)}
            >
              <Icon name="plus" size={16} color={colors.link} />
              <Words style={[styles.addWords, { color: colors.link }]}>
                {t.add}
              </Words>
            </Pill>
          )}
        </>
      ) : (
        <Words style={[styles.footNote, { color: colors.soft }]}>
          {t.tapADay}
        </Words>
      )}
    </View>
  );
}

type DayProps = {
  day: string;
  today: string;
  lang: Lang;
  outside: boolean;
  items: Item[]; // everything the calendar shows, not only on this day
  picked: boolean;
  lit: boolean;
  onPick: (day: string | null) => void;
};

// There are more than a hundred of these. `picked` and `lit` are only yes or no, so after a tap
// just the days where that changes are drawn again. With the whole list of what is lit, it would be all of them
function Day(props: DayProps) {
  const { day, today, lang, outside, items, picked, lit, onPick } = props;
  const colors = useColors();
  const events = items.filter((item) => happensOn(item, day));
  const signUps = items.filter((item) => signUpEndsOn(item, day, today));

  // Dots are only colors, so screen readers get the names
  const names = [
    ...events.map((item) => item.title),
    ...signUps.map((item) => text[lang].signUpEnds(item.title)),
  ];
  // An empty ring is the last day to sign up. Only three fit under a day
  const dots = [
    ...events.map((item) => {
      const color = colors[`${item.category}Dot`];
      return { id: item.id, look: { backgroundColor: color } };
    }),
    ...signUps.map((item) => {
      const color = colors[`${item.category}Dot`];
      return {
        id: `signup-${item.id}`,
        look: { borderWidth: 2, borderColor: color },
      };
    }),
  ].slice(0, 3);

  return (
    <Pressable
      role="button"
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
      aria-label={[monthDay(day, lang), ...names].join(text[lang].comma)}
      aria-selected={picked}
      onPress={() => {
        tick();
        onPick(picked ? null : day);
      }}
    >
      <DayNumber
        day={day}
        today={today}
        lang={lang}
        outside={outside}
        busy={events.length + signUps.length > 0}
        picked={picked}
        lit={lit}
      />
      <View style={[styles.dots, outside && styles.paler]}>
        {dots.map(({ id, look }) => (
          <View key={id} style={[styles.dot, look]} />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  calendar: {
    paddingTop: 14,
    paddingHorizontal: EDGE,
    borderRadius: 22,
  },
  off: { backgroundColor: "transparent" },

  tags: { marginVertical: 6, marginHorizontal: -EDGE },
  tagsInside: { paddingVertical: 6, paddingHorizontal: EDGE, gap: 8 },
  tag: { paddingLeft: 10, paddingRight: 12, gap: 6 },
  tagWords: { fontSize: 14 },
  tagCount: { fontWeight: "600" },
  dot: { width: 7, height: 7, borderRadius: 4 },
  paler: { opacity: 0.5 },

  cell: { flex: 1, alignItems: "center", gap: 2 },
  dots: { flexDirection: "row", gap: 3 },
  pressed: { opacity: 0.6 },

  foot: {
    minHeight: 62,
    marginTop: 2,
    paddingVertical: 8,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footWords: { flex: 1 },
  footDay: { fontSize: 15, fontWeight: "600", lineHeight: 22 },
  footNote: { fontSize: 14, lineHeight: 20 },
  add: { paddingLeft: 12, paddingRight: 15, gap: 5 },
  addWords: { fontSize: 14, fontWeight: "600" },
});
