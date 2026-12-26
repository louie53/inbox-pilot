import type { Lang } from "./text";

// A day is a string like "2026-12-24", so days can be compared with < and >.

const LOCALES = { zh: "zh-CN", en: "en-NZ" };

// Not new Date("2026-12-24"): that is midnight in UTC, still the 23rd in some time zones
function toDate(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

// The other way round, by the clock of this device
export function toDay(date: Date) {
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, count: number) {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

// The Monday of that week. getDay() says 0 for Sunday, so add 6 to make it 0 for Monday
export function mondayOf(day: string) {
  return addDays(day, -((toDate(day).getDay() + 6) % 7));
}

// The calendar shows one month at a time. Page 0 is this month, page 1 the next one, page -1 the last one
export function pageOf(day: string, today: string) {
  const date = toDate(day);
  const now = toDate(today);
  const years = date.getFullYear() - now.getFullYear();
  return years * 12 + date.getMonth() - now.getMonth();
}

// The 1st of the month on this page. new Date() understands month 12 as January of the next year
export function monthOn(page: number, today: string) {
  const now = toDate(today);
  return toDay(new Date(now.getFullYear(), now.getMonth() + page, 1));
}

// All days on this page, in whole weeks. So there can be some days of the months before and after it
export function daysOn(page: number, today: string) {
  const monday = mondayOf(monthOn(page, today));
  const weeks = Math.ceil(daysBetween(monday, monthOn(page + 1, today)) / 7);
  return Array.from({ length: weeks * 7 }, (_, index) =>
    addDays(monday, index),
  );
}

export function isSameMonth(day: string, other: string) {
  return day.slice(0, 7) === other.slice(0, 7);
}

// Rounded, because a day has 23 or 25 hours when the clocks change
export function daysBetween(from: string, to: string) {
  return Math.round(
    (toDate(to).getTime() - toDate(from).getTime()) / 86_400_000,
  );
}

// Making a formatter takes a phone almost a millisecond, and one tap can write more than a hundred dates.
// So each one is made once and kept
const formatters = new Map<string, Intl.DateTimeFormat>();

// The date has to be in UTC. A kept formatter stays in the time zone it was made in, also when you
// fly to another one, and then the dates would be a day off. UTC is the same everywhere
function format(date: Date, lang: Lang, options: Intl.DateTimeFormatOptions) {
  const key = lang + JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(LOCALES[lang], {
      ...options,
      timeZone: "UTC",
    });
    formatters.set(key, formatter);
  }
  return formatter.format(date);
}

export function formatDay(
  day: string,
  lang: Lang,
  options: Intl.DateTimeFormatOptions,
) {
  const result = format(new Date(day), lang, options); // midnight in UTC
  // Intl writes 12月24日, the design has spaces: 12 月 24 日
  return result.replace(/(\d+)(?=[年月日])/g, " $1 ").trim();
}

// 周一, Mon
export function weekday(day: string, lang: Lang) {
  return formatDay(day, lang, { weekday: "short" });
}

// 12 月 28 日, 28 Dec
export function monthDay(day: string, lang: Lang) {
  return formatDay(day, lang, { month: "short", day: "numeric" });
}

// 2026 年 12 月, December 2026
export function monthYear(day: string, lang: Lang) {
  return formatDay(day, lang, { month: "long", year: "numeric" });
}

// 18:00, 6:00 pm
export function clock(time: string, lang: Lang) {
  return format(new Date(`2000-01-01T${time}Z`), lang, { timeStyle: "short" });
}

export function partOfDay() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}
