import type { Lang } from "./text";

// A day is a string like "2026-12-24", so days can be compared with < and >.

const LOCALES = { zh: "zh-CN", en: "en-NZ" };

// Not new Date("2026-12-24"): that is midnight in UTC, still the 23rd in some time zones
function toDate(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

export function addDays(day: string, count: number) {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The Monday of that week. getDay() says 0 for Sunday, so add 6 to make it 0 for Monday
export function mondayOf(day: string) {
  return addDays(day, -((toDate(day).getDay() + 6) % 7));
}

// The calendar shows five weeks at a time. Page 0 starts on this Monday, page 1 comes right after it
export const PAGE_DAYS = 35;

export function pageOf(day: string, today: string) {
  return Math.floor(daysBetween(mondayOf(today), day) / PAGE_DAYS);
}

// Rounded, because a day has 23 or 25 hours when the clocks change
export function daysBetween(from: string, to: string) {
  return Math.round(
    (toDate(to).getTime() - toDate(from).getTime()) / 86_400_000,
  );
}

export function formatDay(
  day: string,
  lang: Lang,
  options: Intl.DateTimeFormatOptions,
) {
  const result = new Intl.DateTimeFormat(LOCALES[lang], options).format(
    toDate(day),
  );
  // Intl writes 12月24日, the design has spaces: 12 月 24 日
  return result.replace(/(\d+)(?=[月日])/g, " $1 ").trim();
}

// 周一, Mon
export function weekday(day: string, lang: Lang) {
  return formatDay(day, lang, { weekday: "short" });
}

// 12 月 28 日, 28 Dec
export function monthDay(day: string, lang: Lang) {
  return formatDay(day, lang, { month: "short", day: "numeric" });
}

// 18:00, 6:00 pm
export function clock(time: string, lang: Lang) {
  return new Intl.DateTimeFormat(LOCALES[lang], { timeStyle: "short" }).format(
    new Date(`2000-01-01T${time}`),
  );
}

export function partOfDay() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}
