import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  clearLastNotificationResponse,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  PermissionStatus,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  useLastNotificationResponse,
  type NotificationRequestInput,
  type PermissionResponse,
} from "expo-notifications";
import { useEffect, useEffectEvent, useState } from "react";
import { Platform } from "react-native";
import { addDays, clock, toDay } from "@web/dates";
import { happensOn } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Item } from "@web/types";
import { useReturn } from "./useReturn";

// The app plans its notifications ahead, and the phone shows them at the right moment, also when the app is closed.
// So this needs no server. It does need the app to be opened now and then, to plan the next ones.
// Later the backend sends the one about the brief, with what is in it. That is a push notification,
// and those do not work in Expo Go: they need our own build of the app

const DAYS_AHEAD = 366;
const MOST = 60; // an iPhone keeps only 64 for one app
const MINUTES_BEFORE = { start: 0, hour: 60, day: 24 * 60 };

// The next reminders for what you put in the calendar yourself, by the clock of the phone
export function ownReminders(items: Item[], lang: Lang, now = new Date()) {
  const t = text[lang];
  const days = Array.from({ length: DAYS_AHEAD }, (_, index) =>
    addDays(toDay(now), index),
  );

  const all = items.flatMap((item) => {
    const { time, reminder } = item;
    if (!time || !reminder) return [];
    return days
      .filter((day) => happensOn(item, day))
      .map((day) => {
        const at = new Date(`${day}T${time}`);
        at.setMinutes(at.getMinutes() - MINUTES_BEFORE[reminder]);
        return { at, day, time, id: item.id, title: item.title };
      });
  });

  return all
    .filter(({ at }) => at > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MOST)
    .map(({ at, day, time, id, title }): NotificationRequestInput => {
      const words = toDay(at) === day ? t.todayAt : t.tomorrowAt;
      return {
        identifier: `${at.toISOString()} ${id}`,
        content: { title, body: words(clock(time, lang)), data: { day } },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: "own",
        },
      };
    });
}

// Every day at the time you picked
export function briefReminder(
  briefAt: string,
  lang: Lang,
): NotificationRequestInput {
  const [hour, minute] = briefAt.split(":").map(Number);
  return {
    identifier: "brief",
    content: { title: text[lang].briefReady, body: text[lang].briefReadyHint },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: "brief",
    },
  };
}

// On Android every notification belongs to a channel, and in the phone's settings you can turn off only one of them.
// HIGH drops down over what you are doing. DEFAULT makes a sound, but stays at the top
async function makeChannels(lang: Lang) {
  if (Platform.OS !== "android") return;
  try {
    await setNotificationChannelAsync("own", {
      name: text[lang].ownEvents,
      importance: AndroidImportance.HIGH,
    });
    await setNotificationChannelAsync("brief", {
      name: text[lang].tabs.brief,
      importance: AndroidImportance.DEFAULT,
    });
  } catch (error) {
    console.warn(error); // no reason to stop: the phone then uses a channel of its own
  }
}

async function replacePlanned(wanted: NotificationRequestInput[], lang: Lang) {
  if (wanted.length > 0) await makeChannels(lang);
  const now = new Date().toISOString();
  for (const { identifier } of await getAllScheduledNotificationsAsync()) {
    // It starts with its moment. If that is over, the phone is only a bit late, so it still has to come
    if (identifier > now) await cancelScheduledNotificationAsync(identifier);
  }
  await Promise.all(
    wanted.map((request) => scheduleNotificationAsync(request)),
  );
}

let last = Promise.resolve();

// These come from now on, and what was planned before does not.
// Each call waits for the one before it, so an old plan never ends up on top of a new one
export function planNotifications(
  wanted: NotificationRequestInput[],
  lang: Lang,
) {
  last = last.then(() => replacePlanned(wanted, lang)).catch(console.error);
}

// On Android `granted` is only about the question you said yes to. The status also knows
// if you switched them off later, in the settings of the phone
const letsThrough = ({ status }: PermissionResponse) =>
  status === PermissionStatus.GRANTED;

// If the phone lets notifications through. You can change that in the settings of the phone too,
// so it looks again when you come back
export function useAllowed(lang: Lang) {
  const [allowed, setAllowed] = useState<boolean>(); // undefined: the phone did not say yet

  async function look() {
    setAllowed(letsThrough(await getPermissionsAsync()));
  }
  useEffect(() => {
    look();
  }, []);
  useReturn(look);

  // The phone asks you, and this is what you say. "blocked": it did not ask, so only its settings can help
  async function ask(): Promise<"yes" | "no" | "blocked"> {
    await makeChannels(lang); // Android does not ask before there is one
    const { granted, canAskAgain } = await getPermissionsAsync();
    const yes = letsThrough(await requestPermissionsAsync());
    setAllowed(yes);
    if (yes) return "yes";
    return canAskAgain && !granted ? "no" : "blocked";
  }

  return { allowed, ask };
}

// Runs after you tapped a notification, with the day it is about. The one about the brief has no day.
// Maybe that tap started the app, so it waits until the app is ready
export function useTapped(ready: boolean, onTapped: (day?: string) => void) {
  const tapped = useEffectEvent(onTapped);
  const response = useLastNotificationResponse();

  useEffect(() => {
    if (!ready || !response) return;
    clearLastNotificationResponse(); // or it comes again when the app starts
    const { data } = response.notification.request.content;
    tapped(data?.day as string | undefined);
  }, [ready, response]);
}
