import { addDays, clock, daysBetween, mondayOf, monthDay } from "./dates";
import { text, type Lang } from "./text";
import type { Item } from "./types";

// This week and next week go in the brief, everything after that goes under "Later"
export function isSoon(item: Item, today: string) {
  return item.key_date < addDays(mondayOf(today), 14);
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

// 1 月 10 日前要报名, or null if there is no deadline or it has passed
export function signUpNote(item: Item, today: string, lang: Lang) {
  if (item.signup_deadline === null || item.signup_deadline < today)
    return null;
  return text[lang].signUpBy(monthDay(item.signup_deadline, lang));
}
