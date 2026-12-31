import { addDays, clock, daysBetween, mondayOf, monthDay } from "./dates";
import { text, type Lang, type When } from "./text";
import type { Category, Home, Item, Kind } from "./types";

// The kinds of email, in the order they are shown
export const CATEGORIES: Category[] = [
  "meetup",
  "deal",
  "subscription",
  "other",
];

// This week and next week go in the brief, everything after that goes under "Later"
export function isSoon(item: Item, today: string) {
  return item.key_date < addDays(mondayOf(today), 14);
}

// When the things in the brief happen: 下周, 这周, or 这两周 if there are some in both
export function weeksOf(soon: Item[], today: string): When {
  const nextMonday = addDays(mondayOf(today), 7);
  const thisWeek = soon.filter((item) => item.key_date < nextMonday);
  if (thisWeek.length === 0) return "nextWeek";
  return thisWeek.length === soon.length ? "thisWeek" : "both";
}

// The small words under a title. What the email does not say is left out
export function details(item: Item, today: string, lang: Lang) {
  const t = text[lang];
  const parts = {
    meetup: [item.time && clock(item.time, lang), item.location],
    deal: [item.amount, t.daysLeft(daysBetween(today, item.key_date))],
    subscription: [item.amount],
    other: [item.time && clock(item.time, lang)],
    own: [
      item.time ? clock(item.time, lang) : t.wholeDay,
      item.repeat && t.repeats[item.repeat],
    ],
  };
  return parts[item.category].filter(Boolean).join(t.comma);
}

const isSame = {
  week: (first: string, day: string) => daysBetween(first, day) % 7 === 0,
  month: (first: string, day: string) => first.slice(8) === day.slice(8), // both "31"
  year: (first: string, day: string) => first.slice(5) === day.slice(5), // both "12-31"
};

// It happens on this day. What repeats has all its days after the next one too.
// "month" skips a month without a 31st, the same as Google Calendar does
export function happensOn({ key_date, repeat }: Item, day: string) {
  if (!repeat) return day === key_date;
  return day >= key_date && isSame[repeat](key_date, day);
}

// Sign-up can only end on this day if the day has not passed yet
export function signUpEndsOn(item: Item, day: string, today: string) {
  return item.signup_deadline === day && day >= today;
}

// Has a dot on this day in the calendar: it happens then, or its sign-up ends then
export function isOn(item: Item, day: string, today: string) {
  return happensOn(item, day) || signUpEndsOn(item, day, today);
}

// Only the items of this kind. null means every kind
export function ofKind(items: Item[], kind: Kind | null) {
  return items.filter((item) => kind === null || item.category === kind);
}

// What the brief is about: your own things, and only the kinds of email you want to hear about.
// Nothing you muted
export function forBrief(items: Item[], remind: Category[]) {
  return items.filter(
    ({ category, muted }) =>
      category === "own" || (remind.includes(category) && !muted),
  );
}

// 上次 08:00，有 3 封新的. With the day too if it was not today
export function lastCheck(home: Home, lang: Lang) {
  const t = text[lang];
  if (home.checked_at === null) return t.neverChecked;
  const [day, time] = home.checked_at.split("T");
  const when =
    day === home.today
      ? clock(time, lang)
      : `${monthDay(day, lang)} ${clock(time, lang)}`;
  return t.lastCheck(when) + t.checkedCount(home.checked_count);
}

// 1 月 10 日前要报名, or null if there is no deadline or it has passed
export function signUpNote(item: Item, today: string, lang: Lang) {
  if (item.signup_deadline === null || item.signup_deadline < today)
    return null;
  return text[lang].signUpBy(monthDay(item.signup_deadline, lang));
}
