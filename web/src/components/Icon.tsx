const solid = { fill: "currentColor", fillRule: "evenodd" } as const;
const outline = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const shapes = {
  plane: (
    <g {...solid}>
      <path d="M21.5 2.5 2.5 10.2l7.3 2.9Z" />
      <path d="M21.5 2.5 11 14.3l2.9 7.2Z" />
    </g>
  ),
  people: (
    <path
      {...solid}
      d="M5.2 8a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0-7.6 0ZM2 19.2C2 15.8 5.1 13.5 9 13.5s7 2.3 7 5.7c0 .5-.3.8-.8.8H2.8c-.5 0-.8-.3-.8-.8ZM15.3 11.6a3.7 3.7 0 0 0 0-7.3 5.6 5.6 0 0 1 0 7.3ZM17.7 20h3.5c.5 0 .8-.3.8-.8 0-2.7-2-4.7-4.9-5.4a6.6 6.6 0 0 1 .6 6.2Z"
    />
  ),
  tag: (
    <path
      {...solid}
      d="M3 5.2C3 4 4 3 5.2 3h6.6c.6 0 1.2.2 1.6.7l7 7a2.2 2.2 0 0 1 0 3.1l-6.6 6.6a2.2 2.2 0 0 1-3.1 0l-7-7A2.3 2.3 0 0 1 3 11.8V5.2Zm5 4.5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z"
    />
  ),
  card: (
    <path
      {...solid}
      d="M4.7 5h14.6C20.8 5 22 6.2 22 7.7V8.5H2v-.8C2 6.2 3.2 5 4.7 5ZM2 11h20v5.3c0 1.5-1.2 2.7-2.7 2.7H4.7A2.7 2.7 0 0 1 2 16.3V11Zm3.5 3.2v1.6h4.5v-1.6H5.5Z"
    />
  ),
  envelope: (
    <path
      {...solid}
      d="M4.7 5h14.6C20.8 5 22 6.2 22 7.7v.4l-10 6-10-6v-.4C2 6.2 3.2 5 4.7 5ZM2 10.4l9.5 5.7c.3.2.7.2 1 0L22 10.4v5.9c0 1.5-1.2 2.7-2.7 2.7H4.7A2.7 2.7 0 0 1 2 16.3v-5.9Z"
    />
  ),
  refresh: (
    <g {...outline} strokeWidth="2.4">
      <path d="M20 12a8 8 0 1 1-2.5-5.8" />
      <path d="M20 3v4.5h-4.5" />
    </g>
  ),
  down: <path {...outline} strokeWidth="2.2" d="m6 9 6 6 6-6" />,
  close: <path {...outline} strokeWidth="2.4" d="M6 6l12 12M18 6 6 18" />,
  clock: (
    <g {...outline} strokeWidth="2.1">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </g>
  ),
  mail: (
    <g {...outline} strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </g>
  ),
  chat: (
    <path
      {...outline}
      strokeWidth="2"
      d="M20.5 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.7a8 8 0 1 1 15.1-3.8Z"
    />
  ),
  send: (
    <g {...outline} strokeWidth="2.6">
      <path d="M12 20V5" />
      <path d="m5.5 11.5 6.5-6.5 6.5 6.5" />
    </g>
  ),
};

type Props = {
  name: keyof typeof shapes;
  size?: number; // leave it out when style.css sets the size
};

// Takes the color of the text around it. Hidden from screen readers, because there are always words too
export function Icon({ name, size }: Props) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}
