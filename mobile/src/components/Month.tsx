import {
  startTransition,
  useDeferredValue,
  useState,
  type ReactNode,
} from "react";
import { Animated, StyleSheet, View } from "react-native";
import { daysOn, formatDay, isSameMonth, monthOn, monthYear } from "@web/dates";
import { text, type Lang } from "@web/text";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { useGlide } from "../useGlide";
import { useTurn } from "../useTurn";
import { Icon } from "./Icon";
import { Pill } from "./Pill";
import { TextButton } from "./TextButton";
import { Words } from "./Words";

type HeadProps = {
  page: number; // 0 is this month, 1 the next one, -1 the last one
  today: string;
  lang: Lang;
  first?: number; // you cannot go back further than this page
  onPage: (page: number) => void;
};

// Which month it is, and the arrows to go to other ones
export function MonthHead({ page, today, lang, first, onPage }: HeadProps) {
  const colors = useColors();
  const t = text[lang];
  const atFirst = page === first;

  function turnTo(page: number) {
    tick();
    onPage(page);
  }

  return (
    <View style={styles.head}>
      <Words role="heading" numberOfLines={1} style={styles.title}>
        {monthYear(monthOn(page, today), lang)}
      </Words>
      {page !== 0 && <TextButton words={t.toToday} onPress={() => turnTo(0)} />}
      <Pill
        size={32}
        round
        style={atFirst && styles.off}
        aria-label={t.monthBack}
        disabled={atFirst}
        onPress={() => turnTo(page - 1)}
      >
        <Icon
          name="back"
          size={17}
          color={atFirst ? colors.faint : colors.hint}
        />
      </Pill>
      <Pill
        size={32}
        round
        aria-label={t.monthOn}
        onPress={() => turnTo(page + 1)}
      >
        <Icon name="next" size={17} color={colors.hint} />
      </Pill>
    </View>
  );
}

type MonthProps = HeadProps & {
  edge: number; // the space next to it. A month on its way in or out goes through there
  sixWeeks?: boolean; // leaves room for six weeks, also if the month has fewer
  children: (day: string, outside: boolean) => ReactNode; // draws one day. outside: it is not of this month
};

type WeeksProps = Pick<MonthProps, "page" | "today" | "children">;

// The month, and above it the letters of the weekdays. A swipe to the side goes to another month
export function Month(props: MonthProps) {
  const { page, today, lang, first, edge, sixWeeks, onPage, children } = props;
  const [width, setWidth] = useState(0); // 0 until it is on the screen
  const { across, placeOf, swipe } = useTurn({ page, first, width, onPage });
  const weeks = sixWeeks ? 6 : daysOn(page, today).length / 7;
  const height = useGlide(weeks * WEEK, { pushes: true });
  const colors = useColors();

  // The months before and after it are there too, so you see them come in. But you cannot see them yet,
  // so they can wait: React first draws the month you look at, and these two when the phone has time for it
  const laterPage = useDeferredValue(page);
  const laterChildren = useDeferredValue(children);
  const middle = Math.abs(page - laterPage) > 1 ? page : laterPage; // "Today" can go much further
  const pages = width > 0 ? [middle - 1, middle, middle + 1] : [page];

  return (
    <>
      {/* The same letters above every month, so they stay when you go to another one */}
      <View style={styles.weekdays} aria-hidden>
        {daysOn(0, today)
          .slice(0, 7)
          .map((day) => (
            <Words key={day} style={[styles.weekday, { color: colors.soft }]}>
              {formatDay(day, lang, { weekday: "narrow" })}
            </Words>
          ))}
      </View>
      <Animated.View
        {...swipe}
        style={[styles.window, { height, marginHorizontal: -edge }]}
        onLayout={({ nativeEvent }) =>
          startTransition(() => setWidth(nativeEvent.layout.width))
        }
      >
        <Animated.View style={{ transform: [{ translateX: across }] }}>
          {pages.map((shown) => (
            <View
              key={shown}
              aria-hidden={shown !== page}
              style={[
                styles.month,
                {
                  left: placeOf(shown),
                  width: width || "100%",
                  paddingHorizontal: edge,
                },
              ]}
            >
              <Weeks page={shown} today={today}>
                {shown === page ? children : laterChildren}
              </Weeks>
            </View>
          ))}
        </Animated.View>
      </Animated.View>
    </>
  );
}

// All days of one month. On its own, so a month that is there already is not drawn again when you go to it.
// It needs the <>: React Compiler skips a component that has its JSX only inside of a map
function Weeks({ page, today, children }: WeeksProps) {
  const first = monthOn(page, today);
  return (
    <>
      {weeksOf(daysOn(page, today)).map((week) => (
        <View key={week[0]} style={styles.week}>
          {week.map((day) => children(day, !isSameMonth(day, first)))}
        </View>
      ))}
    </>
  );
}

function weeksOf(days: string[]) {
  const mondays = days.filter((_, index) => index % 7 === 0);
  return mondays.map((_, week) => days.slice(week * 7, week * 7 + 7));
}

type NumberProps = {
  day: string;
  today: string;
  lang: Lang;
  outside: boolean;
  off?: boolean; // cannot be picked
  busy?: boolean; // something happens on it
  picked: boolean;
  lit?: boolean;
};

// The number of one day, in its circle
export function DayNumber(props: NumberProps) {
  const { day, today, lang, outside, off, busy, picked, lit } = props;
  const colors = useColors();
  // Where the next month starts, the 1st also shows its month: 1/1
  const number =
    outside && day.endsWith("-01")
      ? formatDay(day, lang, { month: "numeric", day: "numeric" })
      : Number(day.slice(8));

  return (
    <View
      style={[
        styles.day,
        lit && { backgroundColor: colors.lit },
        day === today && { backgroundColor: colors.ink },
        picked && [styles.picked, { borderColor: colors.litLine }],
      ]}
    >
      <Words
        style={{
          fontWeight: busy || day === today ? "600" : "400",
          color:
            day === today
              ? colors.paper
              : outside || off
                ? colors.faint
                : colors.ink,
        }}
      >
        {number}
      </Words>
    </View>
  );
}

const WEEK = 46;

const styles = StyleSheet.create({
  head: { height: 32, flexDirection: "row", alignItems: "center", gap: 8 },
  title: { flex: 1, fontSize: 17, fontWeight: "600", lineHeight: 24 },
  off: { backgroundColor: "transparent" },

  weekdays: { marginBottom: 4, flexDirection: "row" },
  weekday: { flex: 1, fontSize: 12, lineHeight: 20, textAlign: "center" },
  window: { overflow: "hidden" },
  month: { position: "absolute", top: 0 },
  week: { height: WEEK, flexDirection: "row" },
  day: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  picked: { borderWidth: 2 },
});
