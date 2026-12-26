import type { Ref } from "react";
import { Pressable, StyleSheet, View, type ViewInstance } from "react-native";
import { monthDay, weekday } from "@web/dates";
import { details, isSoon, ofKind, signUpNote, weeksOf } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Home, Item, Kind } from "@web/types";
import { useColors } from "../theme";
import { Tile } from "./Tile";
import { capital, Heading, Parts, Words } from "./Words";

type Props = {
  home: Home;
  lang: Lang;
  pickedKind: Kind | null;
  lit: string[]; // ids of the emails that are lit up
  litRow: Ref<ViewInstance>; // gets the first row that is lit up, so App can scroll to it
  onOpen: (id: string) => void;
};

// The two lists below the calendar
export function Later(props: Props) {
  const { home, lang, pickedKind } = props;
  const { today } = home;
  const colors = useColors();
  const t = text[lang];
  const items = ofKind(home.items, pickedKind);
  const soon = items.filter((item) => isSoon(item, today));
  const later = items.filter((item) => !isSoon(item, today));

  return (
    <>
      {soon.length > 0 && (
        <>
          <Heading style={styles.first}>
            {capital(t.weeks[weeksOf(soon, today)])}
          </Heading>
          <Rows {...props} items={soon} />
        </>
      )}
      <Heading style={styles.heading}>{t.later}</Heading>
      {later.length === 0 && (
        <Words style={[styles.empty, { color: colors.soft }]}>
          {t.nothingLater}
        </Words>
      )}
      <Rows {...props} items={later} />
    </>
  );
}

function Rows(props: Props & { items: Item[] }) {
  const { items, home, lang, lit, litRow, onOpen } = props;
  const firstLit = home.items.find((item) => lit.includes(item.id));

  return (
    <>
      {items.map((item) => (
        <Thing
          key={item.id}
          ref={item === firstLit ? litRow : undefined}
          item={item}
          today={home.today}
          lang={lang}
          lit={lit.includes(item.id)}
          onOpen={onOpen}
        />
      ))}
    </>
  );
}

type ThingProps = {
  ref?: Ref<ViewInstance>;
  item: Item;
  today: string;
  lang: Lang;
  lit: boolean;
  onOpen: (id: string) => void;
};

// One row. It only knows if it is lit up itself, the same as in the brief
function Thing({ ref, item, today, lang, lit, onOpen }: ThingProps) {
  const colors = useColors();
  const t = text[lang];
  const when = t.dayAndWeekday(
    monthDay(item.key_date, lang),
    weekday(item.key_date, lang),
  );
  const more = details(item, today, lang);
  const signUp = signUpNote(item, today, lang);

  return (
    <Pressable
      ref={ref}
      role="button"
      style={({ pressed }) => [
        styles.row,
        lit && { backgroundColor: colors.lit },
        pressed && styles.pressed,
      ]}
      onPress={() => onOpen(item.id)}
    >
      <Tile category={item.category} size={38} />
      <View style={styles.words}>
        <Words numberOfLines={2} style={styles.title}>
          {item.title}
        </Words>
        <Parts
          first={more ? when + t.comma : when}
          second={more}
          style={[styles.note, { color: colors.hint }]}
        />
        {signUp && (
          <Words style={[styles.note, styles.signUp, { color: colors.link }]}>
            {capital(signUp)}
          </Words>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 14, marginBottom: 4 },
  first: { marginTop: 18, marginBottom: 4 },
  empty: { marginVertical: 6, fontSize: 14, lineHeight: 21 },
  row: {
    minHeight: 60,
    marginHorizontal: -10, // so the light behind it is a bit wider than what is in it
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  words: { flex: 1 },
  title: { fontWeight: "600", lineHeight: 22 },
  note: { fontSize: 14, lineHeight: 20 },
  signUp: { fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
