import { addDays, clock, daysBetween, mondayOf, monthDay } from "./dates";
import { text, type Lang, type When } from "./text";
import type { Category, Item } from "./types";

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
    other: [],
  };
  return parts[item.category].filter(Boolean).join(t.comma);
}

// Sign-up can only end on this day if the day has not passed yet
export function signUpEndsOn(item: Item, day: string, today: string) {
  return item.signup_deadline === day && day >= today;
}

// Has a dot on this day in the calendar: it happens then, or its sign-up ends then
export function isOn(item: Item, day: string, today: string) {
  return item.key_date === day || signUpEndsOn(item, day, today);
}

// Only the items of this kind. null means every kind
export function ofKind(items: Item[], kind: Category | null) {
  return items.filter((item) => kind === null || item.category === kind);
}

// 1 月 10 日前要报名, or null if there is no deadline or it has passed
export function signUpNote(item: Item, today: string, lang: Lang) {
  if (item.signup_deadline === null || item.signup_deadline < today)
    return null;
  return text[lang].signUpBy(monthDay(item.signup_deadline, lang));
}
