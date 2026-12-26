import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { clock, formatDay, monthDay, partOfDay, weekday } from "@web/dates";
import { details, isSoon, signUpNote, weeksOf } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Home, Item } from "@web/types";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Card, Row } from "./Card";
import { Fade } from "./Fade";
import { HeadsUp } from "./HeadsUp";
import { Tile } from "./Tile";
import { capital, Parts, Words } from "./Words";

type Props = {
  home: Home;
  lang: Lang;
  lit: string[]; // ids of the emails that are lit up
  pull: ReactElement; // what shows when you pull the page down
  notice: ReactNode; // something is wrong with the whole brief
  onOpen: (id: string) => void;
  onCloseHeadsUp: (id: string) => Promise<void>;
};

export function Brief(props: Props) {
  const { home, lang, lit, pull, notice, onOpen, onCloseHeadsUp } = props;
  const { today, items } = home;
  const side = useSide();
  const colors = useColors();
  const t = text[lang];
  const soon = items.filter((item) => isSoon(item, today));

  // React cannot see that the clock goes on. So look at it again whenever home is loaded again
  const [part, setPart] = useState<keyof typeof t.greetings>(partOfDay);
  useEffect(() => setPart(partOfDay()), [home]);
  const greeting = t.greetings[part];
  const title =
    soon.length === 0 ? t.nothing : t.things(weeksOf(soon, today), soon.length);

  return (
    <View style={styles.brief}>
      <ScrollView
        refreshControl={pull}
        contentContainerStyle={{
          paddingHorizontal: side,
          paddingTop: 12,
          paddingBottom: 24,
        }}
      >
        <View style={styles.meta}>
          <Words style={[styles.metaWords, { color: colors.soft }]}>
            {t.today(monthDay(today, lang), weekday(today, lang))}
          </Words>
          <Words style={[styles.metaWords, { color: colors.soft }]}>
            {t.lastCheck(checkedAt(home, lang))}
            {t.checkedCount(home.checked_count)}
          </Words>
        </View>

        {/* accessible: a screen reader reads the two parts as one */}
        <View
          accessible
          role="heading"
          aria-label={greeting + title}
          style={styles.title}
        >
          <Parts first={greeting} second={title} style={styles.titleWords} />
        </View>

        {notice}

        {/* This week and next week */}
        {soon.length > 0 && (
          <Card>
            {soon.map((item) => (
              <Thing
                key={item.id}
                item={item}
                today={today}
                lang={lang}
                low={soon.length > 4} // so that six still fit
                lit={lit.includes(item.id)}
                onOpen={onOpen}
              />
            ))}
          </Card>
        )}

        {/* Every sign-up that is still open. Of all items, because the event itself can be far away */}
        {items.map((item) => {
          const signUp = signUpNote(item, today, lang);
          if (!signUp || item.closed) return null;
          return (
            <HeadsUp
              key={item.id}
              title={item.title}
              note={capital(signUp)}
              lang={lang}
              lit={lit.includes(item.id)}
              onOpen={() => onOpen(item.id)}
              onClose={() => onCloseHeadsUp(item.id)}
            />
          );
        })}
      </ScrollView>
      <Fade />
    </View>
  );
}

type ThingProps = {
  item: Item;
  today: string;
  lang: Lang;
  low: boolean;
  lit: boolean;
  onOpen: (id: string) => void;
};

// One row in the card. It only knows if it is lit up itself. So when something else is picked,
// just the rows where that changes are drawn again
function Thing({ item, today, lang, low, lit, onOpen }: ThingProps) {
  const { key_date } = item;
  return (
    <Row
      tile={<Tile category={item.category} size={40} />}
      title={item.title}
      note={details(item, today, lang)}
      when={[weekday(key_date, lang), shortDate(key_date, today, lang)]}
      low={low}
      lit={lit}
      onPress={() => onOpen(item.id)}
    />
  );
}

// 08:00, or 12 月 23 日 08:00 if it was not today
function checkedAt({ today, checked_at }: Home, lang: Lang) {
  const [day, time] = checked_at.split("T");
  return day === today
    ? clock(time, lang)
    : `${monthDay(day, lang)} ${clock(time, lang)}`;
}

// Chinese leaves out the month when it is this month: 28 日, but 1 月 2 日
function shortDate(day: string, today: string, lang: Lang) {
  const isThisMonth = day.slice(0, 7) === today.slice(0, 7);
  return lang === "zh" && isThisMonth
    ? formatDay(day, lang, { day: "numeric" })
    : monthDay(day, lang);
}

const styles = StyleSheet.create({
  brief: { flex: 1 },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 10,
  },
  metaWords: { fontSize: 13, lineHeight: 20 },
  title: { marginTop: 2, marginBottom: 14 },
  titleWords: {
    fontSize: 25,
    fontWeight: "700",
    lineHeight: 34,
    letterSpacing: -0.25,
  },
});
