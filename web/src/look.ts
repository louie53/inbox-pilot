import { useEffect, useState } from "react";

// The top of the page in style.css: --base with --glow on it. The same colors are in index.html
const DARK_TOP = "#3f2817";
const LIGHT_TOP = "#faead9";

const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)"); // what the computer or phone wants

// Day or night. The page follows the computer or phone, until the button picks the other one.
// style.css has the colors and looks at data-look. index.html puts back the last pick
export function useLook() {
  const [picked, setPicked] = useState(root.dataset.look); // "light", "dark", or "" to follow
  const [systemDark, setSystemDark] = useState(system.matches);
  const dark = picked ? picked === "dark" : systemDark;

  // The computer or phone can change by itself, for example in the evening
  useEffect(() => {
    const update = () => setSystemDark(system.matches);
    system.addEventListener("change", update);
    return () => system.removeEventListener("change", update);
  }, []);

  // On a phone, the bar with the clock gets the color of the top of the page
  useEffect(() => {
    document
      .querySelectorAll<HTMLMetaElement>("meta[name=theme-color]")
      .forEach((meta) => (meta.content = dark ? DARK_TOP : LIGHT_TOP));
  }, [dark]);

  function switchLook() {
    const next = dark ? "light" : "dark";
    // Back to what the computer or phone wants? Then follow it again
    const pick = (next === "dark") === systemDark ? "" : next;
    root.dataset.look = pick;
    localStorage.setItem("look", pick);
    setPicked(pick);
  }

  return { dark, switchLook };
}
