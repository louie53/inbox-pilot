import { clock, formatDay, monthDay, partOfDay, weekday } from "../dates";
import { details, isSoon, signUpNote, weeksOf } from "../items";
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

export function Brief(props: Props) {
  const { home, lang, chatting, folded, onFold, onNewChat } = props;
  const { today, items } = home;
  const t = text[lang];
  const soon = items.filter((item) => isSoon(item, today));
  const title =
    soon.length === 0 ? t.nothing : t.things(weeksOf(soon, today), soon.length);

  return (
    <section className="brief">
      {!chatting && (
        <>
          <p className="brief-meta">
            <span>{t.today(monthDay(today, lang), weekday(today, lang))}</span>
            <span className="last-check" role="status">
              {t.lastCheck(checkedAt(home, lang))}
              {t.checkedCount(home.checked_count)}
            </span>
          </p>
          <h1>
            {t.greetings[partOfDay()]}
            <span className="brief-title">{title}</span>
          </h1>
        </>
      )}

      {chatting && (
        <div className="brief-line">
          <h1 className="one-line">{title}</h1>
          <span className="minis">
            {folded &&
              soon.map((item) => (
                <Tile key={item.id} category={item.category} />
              ))}
          </span>
          <button type="button" className="pill new-chat" onClick={onNewChat}>
            <Icon name="plus" size={16} />
            {t.newChat}
          </button>
          <button
            type="button"
            className="text-button"
            aria-expanded={!folded}
            onClick={() => onFold(!folded)}
          >
            {folded ? t.show : t.hide}
            <Icon name="down" size={17} />
          </button>
        </div>
      )}

      {!folded && <Things {...props} soon={soon} />}
    </section>
  );
}

// One row for each thing, and one line for every sign-up that is still open
function Things({
  soon,
  home,
  lang,
  lit,
  onPoint,
  onOpen,
}: Props & { soon: Item[] }) {
  const { today, items } = home;
  const t = text[lang];

  return (
    <div className="things scroll">
      {soon.length > 0 && (
        <ul className={soon.length > 4 ? "bars many" : "bars"}>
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
                  <span className="bar-title two-lines">{item.title}</span>
                  <span className="bar-note two-lines">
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
        </ul>
      )}

      {/* Of all items, because the event itself can be far away */}
      {items.map((item) => {
        const signUp = signUpNote(item, today, lang);
        if (!signUp) return null;
        return (
          <LinkedButton
            key={item.id}
            className="ahead"
            ids={[item.id]}
            lit={lit}
            onPoint={onPoint}
            onClick={() => onOpen(item.id)}
          >
            <Icon name="bell" size={18} />
            <span>
              {t.headsUp}
              {item.title}
              {t.comma}
              {signUp}
            </span>
          </LinkedButton>
        );
      })}
    </div>
  );
}

// 08:00, or 12 月 23 日 08:00 if it was not today
function checkedAt({ today, checked_at }: Home, lang: Lang) {
  const [day, time] = checked_at.split("T");
  return day === today
    ? clock(time, lang)
    : `${monthDay(day, lang)} ${clock(time, lang)}`;
}

// Chinese leaves out the month when it is this month: 28 日, but 1 月 2 日
function shortDate(day: string, today: string, lang: Lang) {
  const isThisMonth = day.slice(0, 7) === today.slice(0, 7);
  return lang === "zh" && isThisMonth
    ? formatDay(day, lang, { day: "numeric" })
    : monthDay(day, lang);
}
