import {
  addDays,
  formatDay,
  mondayOf,
  monthDay,
  partOfDay,
  weekday,
} from "../dates";
import { details, isSoon, signUpNote } from "../items";
import { text, type Lang } from "../text";
import type { Home, Item } from "../types";
import { Icon } from "./Icon";
import { LinkedButton, type Linked } from "./LinkedButton";
import { Tile } from "./Tile";

type Props = Linked & {
  home: Home;
  lang: Lang;
  chatting: boolean; // the brief is one line at the top once the chat has started
  folded: boolean;
  onFold: (folded: boolean) => void;
  onNewChat: () => void;
  onOpen: (id: string) => void;
};

export function Brief({
  home,
  lang,
  chatting,
  folded,
  lit,
  onPoint,
  onFold,
  onNewChat,
  onOpen,
}: Props) {
  const t = text[lang];
  const { today, items } = home;
  const soon = items.filter((item) => isSoon(item, today));

  return (
    <section className="brief">
      {!chatting && (
        <p className="today">
          {t.today(monthDay(today, lang), weekday(today, lang))}
        </p>
      )}

      <div className="brief-head">
        <h1>
          {!chatting && t.greetings[partOfDay()]}
          {title(soon, today, lang)}
        </h1>
        {chatting && (
          <>
            <span className="minis">
              {folded &&
                soon.map((item) => (
                  <Tile key={item.id} category={item.category} />
                ))}
            </span>
            <button type="button" className="text-button" onClick={onNewChat}>
              {t.newChat}
            </button>
            <button
              type="button"
              className="text-button fold"
              aria-expanded={!folded}
              onClick={() => onFold(!folded)}
            >
              {folded ? t.show : t.hide}
              <Icon name="down" size={18} />
            </button>
          </>
        )}
      </div>

      {!(chatting && folded) && (
        <ul className={soon.length > 4 ? "bars many scroll" : "bars scroll"}>
          {soon.map((item) => (
            <li key={item.id}>
              <LinkedButton
                className="bar"
                ids={[item.id]}
                lit={lit}
                onPoint={onPoint}
                onClick={() => onOpen(item.id)}
              >
                <Tile category={item.category} />
                <span className="bar-words">
                  <span className="bar-title one-line">{item.title}</span>
                  <span className="bar-note one-line">
                    {details(item, today, lang)}
                  </span>
                </span>
                <span className="bar-when">
                  <span className="bar-weekday">
                    {weekday(item.key_date, lang)}
                  </span>
                  <span className="bar-date">
                    {shortDate(item.key_date, today, lang)}
                  </span>
                </span>
              </LinkedButton>
            </li>
          ))}

          {/* One line for every sign-up that is still open, even if the event itself is far away */}
          {items.map((item) => {
            const signUp = signUpNote(item, today, lang);
            if (!signUp) return null;
            return (
              <li key={`signup-${item.id}`}>
                <LinkedButton
                  className="ahead"
                  ids={[item.id]}
                  lit={lit}
                  onPoint={onPoint}
                  onClick={() => onOpen(item.id)}
                >
                  <span className="ahead-icon">
                    <Icon name="clock" size={21} />
                  </span>
                  <span>
                    <b>{t.headsUp}</b>
                    {item.title}
                    {t.comma}
                    {signUp}
                  </span>
                </LinkedButton>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// 下周有三件事, 3 things next week
function title(soon: Item[], today: string, lang: Lang) {
  const t = text[lang];
  if (soon.length === 0) return t.nothing;

  const nextMonday = addDays(mondayOf(today), 7);
  const thisWeek = soon.filter((item) => item.key_date < nextMonday);
  if (thisWeek.length === 0) return t.things("nextWeek", soon.length);
  if (thisWeek.length === soon.length) return t.things("thisWeek", soon.length);
  return t.things("both", soon.length);
}

// Chinese leaves out the month when it is this month: 28 日, but 1 月 2 日
function shortDate(day: string, today: string, lang: Lang) {
  const isThisMonth = day.slice(0, 7) === today.slice(0, 7);
  return lang === "zh" && isThisMonth
    ? formatDay(day, lang, { day: "numeric" })
    : monthDay(day, lang);
}
