import { addDays, formatDay, mondayOf, monthDay } from "../dates";
import { signUpEndsOn } from "../items";
import { text, type Lang } from "../text";
import type { Home } from "../types";
import { LinkedButton, type Linked } from "./LinkedButton";

type Props = Linked & {
  home: Home;
  lang: Lang;
  pickedDay: string | null;
  onPick: (day: string) => void;
};

export function Calendar(props: Props) {
  const { home, lang } = props;
  // Five weeks, starting on this Monday
  const monday = mondayOf(home.today);
  const days = Array.from({ length: 35 }, (_, index) => addDays(monday, index));

  return (
    <section className="calendar">
      <h2>{text[lang].calendar}</h2>
      <div className="weekdays" aria-hidden="true">
        {days.slice(0, 7).map((day) => (
          <span key={day}>{formatDay(day, lang, { weekday: "narrow" })}</span>
        ))}
      </div>
      <div className="days">
        {days.map((day) => (
          <Day key={day} day={day} {...props} />
        ))}
      </div>
    </section>
  );
}

function Day({
  day,
  home,
  lang,
  lit,
  pickedDay,
  onPoint,
  onPick,
}: Props & { day: string }) {
  const { today, items } = home;
  const current = day === today ? "date" : undefined; // marks today
  // The 1st also shows its month: 1/1
  const number = day.endsWith("-01")
    ? formatDay(day, lang, { month: "numeric", day: "numeric" })
    : Number(day.slice(8));

  const events = items.filter((item) => item.key_date === day);
  const signUps = items.filter((item) => signUpEndsOn(item, day, today));

  if (events.length + signUps.length === 0) {
    return (
      <span className={day < today ? "day past" : "day"} aria-current={current}>
        {number}
      </span>
    );
  }

  // Dots are only colors, so screen readers get the names
  const names = [
    ...events.map((item) => item.title),
    ...signUps.map((item) => text[lang].signUpEnds(item.title)),
  ];
  return (
    <LinkedButton
      className="busy-day"
      ids={[...events, ...signUps].map((item) => item.id)}
      lit={lit}
      onPoint={onPoint}
      onClick={() => onPick(day)}
      aria-label={[monthDay(day, lang), ...names].join(text[lang].comma)}
      aria-pressed={day === pickedDay}
      aria-current={current}
    >
      <span className="day-number">{number}</span>
      <span className="dots">
        {events.map((item) => (
          <span key={item.id} className="dot" data-category={item.category} />
        ))}
        {signUps.map((item) => (
          <span
            key={`signup-${item.id}`}
            className="dot signup"
            data-category={item.category}
          />
        ))}
      </span>
    </LinkedButton>
  );
}
