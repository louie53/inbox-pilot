import Svg, { Path } from "react-native-svg";

// Every icon is one line, drawn on a square of 24 by 24. The same lines as in web/src/components/Icon.tsx.
// The number is how wide that line is: small icons need a wider one
const shapes = {
  plane: [
    1.9,
    "M20.8 3.2 3.6 9.3c-.6.2-.6 1 0 1.3l6.7 3.1 3.1 6.7c.3.6 1.1.6 1.3 0L20.8 3.2ZM20.8 3.2 10.3 13.7",
  ],
  sun: [
    2,
    "M8.1 12a3.9 3.9 0 1 0 7.8 0a3.9 3.9 0 1 0-7.8 0ZM12 2.9v1.6M12 19.5v1.6M2.9 12h1.6M19.5 12h1.6M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1",
  ],
  refresh: [2.3, "M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5"],

  // The kinds of email
  calendar: [
    2,
    "M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM3.5 10h17M8 2.8v4M16 2.8v4",
  ],
  tag: [
    2,
    "M3.5 5.5v5.8c0 .6.2 1.1.6 1.5l7.4 7.4a2.2 2.2 0 0 0 3.1 0l5.6-5.6a2.2 2.2 0 0 0 0-3.1l-7.4-7.4c-.4-.4-.9-.6-1.5-.6H5.5a2 2 0 0 0-2 2ZM8.1 8.1h.01",
  ],
  card: [
    2,
    "M5.5 5h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM2.5 10h19",
  ],
  mail: [
    2,
    "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM4 7.5l8 6 8-6",
  ],
  pencil: [
    2,
    "M4.4 19.6l1-4.3L15.8 4.9a2.1 2.1 0 0 1 3 0l.3.3a2.1 2.1 0 0 1 0 3L8.7 18.6l-4.3 1ZM13.7 7l3.3 3.3",
  ],

  bell: [
    2,
    "M6.4 9.6a5.6 5.6 0 0 1 11.2 0c0 4.4 1.8 5.7 1.9 6.9h-15c.1-1.2 1.9-2.5 1.9-6.9ZM10.1 19.9a2.2 2.2 0 0 0 3.8 0",
  ],
  noBell: [
    2,
    "M8.2 5.5a5.6 5.6 0 0 1 9.4 4.1c0 2 .4 3.4.8 4.4M6.5 8.7c-.1.3-.1.6-.1.9 0 4.4-1.8 5.7-1.9 6.9h11.9M10.1 19.9a2.2 2.2 0 0 0 3.8 0M4 4l16 16",
  ],
  chat: [2, "M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.7a8 8 0 1 1 15.1-3.8Z"],
  out: [
    2,
    "M14 4h6v6M20 4l-8.5 8.5M18 14.5v3a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 4 17.5v-9A2.5 2.5 0 0 1 6.5 6h3",
  ],
  menu: [2.1, "M4 7.5h16M4 12h16M4 16.5h10"],
  person: [
    2.1,
    "M12 11.6a3.9 3.9 0 1 0 0-7.8 3.9 3.9 0 0 0 0 7.8ZM4.6 20.2a7.4 7.4 0 0 1 14.8 0",
  ],
  gear: [
    1.9,
    "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM10.3 3.6h3.4l.5 2.4 1.5.9 2.3-.8 1.7 3-1.8 1.6v1.8l1.8 1.6-1.7 3-2.3-.8-1.5.9-.5 2.4h-3.4l-.5-2.4-1.5-.9-2.3.8-1.7-3 1.8-1.6v-1.8L4.3 9.1l1.7-3 2.3.8 1.5-.9.5-2.4Z",
  ],
  trash: [
    1.9,
    "M4.5 7h15M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7M6.5 7l.7 11c.1 1.1.9 2 2 2h5.6c1.1 0 1.9-.9 2-2l.7-11M10.2 11v5M13.8 11v5",
  ],
  check: [2.4, "m5.5 12.5 4.3 4.3 8.7-9.3"],
  plus: [2.2, "M12 5.5v13M5.5 12h13"],
  close: [2.3, "M6 6l12 12M18 6 6 18"],
  down: [2.2, "m6 9 6 6 6-6"],
  up: [2.2, "m6 15 6-6 6 6"],
  back: [2.4, "m14.5 6-6 6 6 6"],
  next: [2.4, "m9.5 6 6 6-6 6"],
  send: [2.5, "M12 19.5V5M5.5 11.5l6.5-6.5 6.5 6.5"],
} as const;

type Props = {
  name: keyof typeof shapes;
  size: number;
  color: string; // unlike on a web page, it does not take the color of the words around it
};

export function Icon({ name, size, color }: Props) {
  const [width, line] = shapes[name];
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none">
      <Path
        d={line}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
