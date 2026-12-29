import {
  daysOn,
  formatDay,
  isSameMonth,
  monthDay,
  monthOn,
  monthYear,
  weekday,
} from "../dates";
import { happensOn, isOn, ofKind, signUpEndsOn } from "../items";
import { text, type Lang } from "../text";
import type { Home, Item, Kind } from "../types";
import { Icon } from "./Icon";
import { LinkedButton, type Linked } from "./LinkedButton";

type Props = Linked & {
  home: Home;
  lang: Lang;
  page: number; // 0 is this month, 1 the next one, -1 the last one
  pickedDay: string | null;
  pickedId: string | null;
  pickedKind: Kind | null; // the calendar shows only this kind
  onPage: (page: number) => void;
  onPickDay: (day: string | null) => void; // null: let go of it
  onPickKind: (kind: Kind) => void;
};

const KINDS: Kind[] = ["meetup", "deal", "subscription", "other", "own"];

export function Calendar(props: Props) {
  const { home, lang, page, pickedKind, onPage, onPickKind } = props;
  const { today, items } = home;
  const t = text[lang];

  const first = monthOn(page, today);
  const days = daysOn(page, today);
  const thisMonth = items.filter((item) =>
    days.some((day) => isSameMonth(day, first) && isOn(item, day, today)),
  );
  // One tag for every kind there is. The picked one always stays, or you could not let go of it
  const kinds = KINDS.filter(
    (kind) => kind === pickedKind || ofKind(items, kind).length > 0,
  );

  return (
    <section className="calendar">
      <div className="calendar-head">
        <h2 aria-live="polite">{monthYear(first, lang)}</h2>
        {page !== 0 && (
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
          aria-label={t.monthBack}
          onClick={() => onPage(page - 1)}
        >
          <Icon name="back" size={17} />
        </button>
        <button
          type="button"
          className="pill round arrow"
          aria-label={t.monthOn}
          onClick={() => onPage(page + 1)}
        >
          <Icon name="next" size={17} />
        </button>
      </div>

      <div className="tags" role="group" aria-label={t.tagsHint}>
        {kinds.map((kind) => {
          const count = ofKind(thisMonth, kind).length;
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
            outside={!isSameMonth(day, first)}
            items={ofKind(items, pickedKind)}
          />
        ))}
      </div>
      <PickedDay {...props} />
    </section>
  );
}

function Day({
  day,
  outside,
  items,
  home,
  lang,
  lit,
  pickedDay,
  pickedId,
  onPoint,
  onPickDay,
}: Props & { day: string; outside: boolean; items: Item[] }) {
  const { today } = home;
  const current = day === today ? "date" : undefined; // marks today
  // Where the next month starts, the 1st also shows its month: 1/1
  const number =
    outside && day.endsWith("-01")
      ? formatDay(day, lang, { month: "numeric", day: "numeric" })
      : Number(day.slice(8));

  const events = items.filter((item) => happensOn(item, day));
  const signUps = items.filter((item) => signUpEndsOn(item, day, today));
  const busy = events.length + signUps.length > 0;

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
      className={`day ${busy ? "busy" : "free"} ${outside ? "outside" : ""}`}
      ids={[...events, ...signUps].map((item) => item.id)}
      lit={lit}
      onPoint={onPoint}
      onClick={() => onPickDay(picked ? null : day)}
      // The Tab key skips the empty days, or it takes 30 of them to get past the calendar
      tabIndex={busy ? 0 : -1}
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

// The line at the bottom: how much there is on the day you clicked.
// It is always there, so the list below does not move when you click a day
function PickedDay({ home, lang, pickedDay }: Props) {
  const { today, items } = home;
  const t = text[lang];
  // Of every kind, also when the calendar shows only one
  const count = items.filter(
    (item) => pickedDay && isOn(item, pickedDay, today),
  ).length;

  return (
    <p className="picked-day" role="status">
      {pickedDay ? (
        <>
          <b>{t.today(monthDay(pickedDay, lang), weekday(pickedDay, lang))}</b>
          {pickedDay < today ? t.over : t.onDay(count)}
        </>
      ) : (
        t.pickADay
      )}
    </p>
  );
}
