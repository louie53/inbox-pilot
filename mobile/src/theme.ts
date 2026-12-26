import { createContext, use } from "react";

// Every color as [day, night], with the same names and values as in web/src/style.css
const pairs = {
  keyboard: ["light", "dark"],
  base: ["#f9f8f5", "#16110d"], // the page

  // Words, from dark to light
  ink: ["#1f1b17", "#f6f1ea"],
  hint: ["#5b544b", "#cec5ba"],
  soft: ["#6d655b", "#b9b0a4"],
  faint: ["#777067", "#a0978b"],
  paper: ["#ffffff", "#221d19"], // on top of ink: today in the calendar

  // Orange: buttons, and words you can tap
  accent: ["#c65220", "#c65220"],
  onAccent: ["#ffffff", "#ffffff"],
  link: ["#a0441a", "#f4ab85"],

  // Backgrounds
  card: ["#ffffff", "#221d19"],
  field: ["#ffffff", "#28221d"],
  bar: ["#fffefc", "#1b1611"],
  pill: ["rgba(125, 82, 32, 0.09)", "rgba(255, 236, 212, 0.11)"],
  ahead: ["#fbf0e6", "#2f231b"],
  aheadLine: ["#f3e0cf", "#46331f"],
  bubble: ["#f7e5d5", "#4a3222"],
  line: ["rgba(70, 45, 15, 0.09)", "rgba(255, 238, 215, 0.1)"],

  lit: ["rgba(240, 142, 66, 0.19)", "rgba(255, 168, 96, 0.19)"], // the picked thing
  litLine: ["#d2703b", "#e39a68"], // around its day
  mark: ["rgba(255, 204, 84, 0.5)", "rgba(255, 200, 96, 0.3)"], // the marked words in an email
  markRow: ["rgba(255, 196, 84, 0.3)", "rgba(255, 200, 96, 0.13)"], // the fact they belong to

  // One color for each kind of email: its icon and name, the tile behind the icon, the dot in the calendar
  meetupKind: ["#2d69ae", "#93bef0"],
  meetupTile: ["#e9f1fb", "#202d42"],
  meetupDot: ["#4b88d6", "#73a9ec"],
  dealKind: ["#2b7548", "#93d1a9"],
  dealTile: ["#e7f4eb", "#1f3428"],
  dealDot: ["#3da269", "#62bf87"],
  subscriptionKind: ["#ad4069", "#f0a5c2"],
  subscriptionTile: ["#fbeaf1", "#3d2431"],
  subscriptionDot: ["#d15c8a", "#e680a9"],
  otherKind: ["#6b6356", "#c8bfb0"],
  otherTile: ["#f1ede5", "#342f28"],
  otherDot: ["#8f8675", "#aba191"],
  ownKind: ["#a0441a", "#f4ab85"],
  ownTile: ["#fbf0e6", "#2f231b"],
  ownDot: ["#dd7a34", "#f0995c"],
  // Not a kind of email, but it also has a tile: your questions
  askKind: ["#a0441a", "#f4ab85"],
  askTile: ["#fbf0e6", "#2f231b"],

  // The warm light at the top of the page. React Native reads the same words as CSS.
  // On the web page it starts 40px higher, but Android does not take a place above the screen
  glow: [
    "radial-gradient(90% 400px at 50% 0px, rgba(255, 190, 130, 0.33) 0%, rgba(255, 190, 130, 0.25) 23%, rgba(255, 190, 130, 0.09) 61%, rgba(255, 190, 130, 0) 100%)",
    "radial-gradient(90% 400px at 50% 0px, rgba(255, 146, 70, 0.24) 0%, rgba(255, 146, 70, 0.18) 23%, rgba(255, 146, 70, 0.065) 61%, rgba(255, 146, 70, 0) 100%)",
  ],
  // At the end of a list, to show that there is more
  fade: [
    "linear-gradient(rgba(249, 248, 245, 0), rgb(249, 248, 245))",
    "linear-gradient(rgba(22, 17, 13, 0), rgb(22, 17, 13))",
  ],
  shadow: [
    "0px 0px 0px 1px rgba(80, 50, 15, 0.05), 0px 10px 30px 0px rgba(96, 62, 22, 0.065)",
    "0px 0px 0px 1px rgba(255, 238, 215, 0.07), 0px 10px 30px 0px rgba(0, 0, 0, 0.22)",
  ],
} as const;

type Pairs = typeof pairs;
export type Colors = { [Name in keyof Pairs]: Pairs[Name][number] };

function take(index: 0 | 1) {
  const all = Object.entries(pairs).map(([name, pair]) => [name, pair[index]]);
  return Object.fromEntries(all) as Colors;
}

export const day = take(0);
export const night = take(1);

// App puts the right colors in here, and every component takes them out with useColors()
export const ColorsContext = createContext(day);
export const useColors = () => use(ColorsContext);
