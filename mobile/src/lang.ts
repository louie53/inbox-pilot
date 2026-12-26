import { getLocales } from "expo-localization";
import type { Lang } from "@web/text";

// The last choice in the settings, or else the phone's language
export function firstLang(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "zh" || saved === "en") return saved;
  return getLocales()[0].languageCode === "zh" ? "zh" : "en";
}
