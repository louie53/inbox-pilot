import { useState } from "react";
import { useColorScheme } from "react-native";

export type Look = "phone" | "light" | "dark"; // "phone": the same as the phone

// Day or night. The app follows the phone, until you pick one in the settings
export function useLook() {
  const phoneDark = useColorScheme() === "dark";
  const [look, setLook] = useState(firstLook);
  const dark = look === "phone" ? phoneDark : look === "dark";

  function changeLook(look: Look) {
    setLook(look);
    localStorage.setItem("look", look);
  }

  return { dark, look, changeLook };
}

function firstLook(): Look {
  const saved = localStorage.getItem("look");
  return saved === "light" || saved === "dark" ? saved : "phone";
}
