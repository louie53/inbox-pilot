import { addDays, formatDay, mondayOf, monthDay, PAGE_DAYS } from "../dates";
import { isOn, ofKind, signUpEndsOn } from "../items";
import { text, type Lang } from "../text";
import type { Category, Home, Item } from "../types";
import { Icon } from "./Icon";
import { LinkedButton, type Linked } from "./LinkedButton";

type Props = Linked & {
  home: Home;
  lang: Lang;
  page: number; // 0 is now, 1 is the five weeks after that
  pickedDay: string | null;
  pickedId: string | null;
  pickedKind: Category | null; // the calendar shows only this kind
  onPage: (page: number) => void;
  onPickDay: (day: string | null) => void; // null: let go of it
  onPickKind: (kind: Category) => void;
};

const KINDS: Category[] = ["meetup", "deal", "subscription", "other"];

export function Calendar(props: Props) {
  const { home, lang, page, pickedKind, onPage, onPickKind } = props;
  const { today, items } = home;
  const t = text[lang];

  const monday = addDays(mondayOf(today), page * PAGE_DAYS);
  const days = Array.from({ length: PAGE_DAYS }, (_, index) =>
    addDays(monday, index),
  );

  const onThisPage = items.filter((item) =>
    days.some((day) => isOn(item, day, today)),
  );
  // One tag for every kind there is. The picked one always stays, or you could not let go of it
  const kinds = KINDS.filter(
    (kind) => kind === pickedKind || ofKind(items, kind).length > 0,
  );

  return (
    <section className="calendar">
      <div className="calendar-head">
        <h2 aria-live="polite">
          {page === 0
            ? t.calendar
            : `${monthDay(days[0], lang)} – ${monthDay(days[PAGE_DAYS - 1], lang)}`}
        </h2>
        {page > 0 && (
          <button
            type="button"
            className="text-button"
            onClick={() => onPage(0)}
          >
            {t.toToday}
          </button>
        )}
        <button
          type="button"
          className="pill round arrow"
          aria-label={t.weeksBack}
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
        >
          <Icon name="back" size={17} />
        </button>
        <button
          type="button"
          className="pill round arrow"
          aria-label={t.weeksOn}
          onClick={() => onPage(page + 1)}
        >
          <Icon name="next" size={17} />
        </button>
      </div>

      <div className="tags" role="group" aria-label={t.tagsHint}>
        {kinds.map((kind) => {
          const count = ofKind(onThisPage, kind).length;
          const picked = kind === pickedKind;
          return (
            <button
              key={kind}
              type="button"
              className={count === 0 && !picked ? "pill tag empty" : "pill tag"}
              aria-pressed={picked}
              onClick={() => onPickKind(kind)}
            >
              <span className="dot" data-category={kind} />
              {t.tags[kind]} <b>{count}</b>
            </button>
          );
        })}
      </div>

      <div className="weekdays" aria-hidden="true">
        {days.slice(0, 7).map((day) => (
          <span key={day}>{formatDay(day, lang, { weekday: "narrow" })}</span>
        ))}
      </div>
      <div className="days">
        {days.map((day) => (
          <Day
            key={day}
            {...props}
            day={day}
            items={ofKind(items, pickedKind)}
          />
        ))}
      </div>
    </section>
  );
}

function Day({
  day,
  items,
  home,
  lang,
  lit,
  pickedDay,
  pickedId,
  onPoint,
  onPickDay,
}: Props & { day: string; items: Item[] }) {
  const { today } = home;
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

  // This day was clicked, or something that happens on it
  const picked =
    day === pickedDay || events.some((item) => item.id === pickedId);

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
      onClick={() => onPickDay(picked ? null : day)}
      aria-label={[monthDay(day, lang), ...names].join(text[lang].comma)}
      aria-pressed={picked}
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
