import { monthDay, weekday } from "../dates";
import { details, isSoon, signUpNote } from "../items";
import { text, type Lang } from "../text";
import type { Home } from "../types";
import { LinkedButton, type Linked } from "./LinkedButton";
import { Tile } from "./Tile";

type Props = Linked & {
  home: Home;
  lang: Lang;
  onOpen: (id: string) => void;
};

export function Later({ home, lang, lit, onPoint, onOpen }: Props) {
  const t = text[lang];
  const { today, items } = home;
  const later = items.filter((item) => !isSoon(item, today));

  return (
    <section className="later scroll">
      <h3>{t.later}</h3>
      {later.length === 0 && <p className="later-empty">{t.nothingLater}</p>}
      <ul>
        {later.map((item) => {
          const when = t.dayAndWeekday(
            monthDay(item.key_date, lang),
            weekday(item.key_date, lang),
          );
          return (
            <li key={item.id}>
              <LinkedButton
                className="row"
                ids={[item.id]}
                lit={lit}
                onPoint={onPoint}
                onClick={() => onOpen(item.id)}
              >
                <Tile category={item.category} />
                <span className="row-words">
                  <span className="row-title">{item.title}</span>
                  <span className="row-note">
                    {[when, details(item, today, lang)]
                      .filter(Boolean)
                      .join(t.comma)}
                  </span>
                  <span className="row-signup">
                    {signUpNote(item, today, lang)}
                  </span>
                </span>
              </LinkedButton>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
