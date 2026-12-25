import { monthDay, weekday } from "../dates";
import { details, isSoon, ofKind, signUpNote, weeksOf } from "../items";
import { text, type Lang } from "../text";
import type { Category, Home, Item } from "../types";
import { LinkedButton, type Linked } from "./LinkedButton";
import { Tile } from "./Tile";

type Props = Linked & {
  home: Home;
  lang: Lang;
  pickedKind: Category | null;
  onOpen: (id: string) => void;
};

// The list below the calendar
export function Later(props: Props) {
  const { home, lang, pickedKind } = props;
  const { today } = home;
  const t = text[lang];
  const items = ofKind(home.items, pickedKind);
  const soon = items.filter((item) => isSoon(item, today));
  const later = items.filter((item) => !isSoon(item, today));

  return (
    <div className="later scroll">
      {/* The brief has these too. On a narrow screen it is on the other tab, so only there we repeat them */}
      {soon.length > 0 && (
        <section className="soon">
          <h3>{t.weeks[weeksOf(soon, today)]}</h3>
          <Rows {...props} items={soon} />
        </section>
      )}
      <section>
        <h3>{t.later}</h3>
        {later.length === 0 && <p className="later-empty">{t.nothingLater}</p>}
        <Rows {...props} items={later} />
      </section>
    </div>
  );
}

function Rows({
  items,
  home,
  lang,
  lit,
  onPoint,
  onOpen,
}: Props & { items: Item[] }) {
  const { today } = home;
  const t = text[lang];

  return (
    <ul>
      {items.map((item) => {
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
                <span className="row-title two-lines">{item.title}</span>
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
  );
}
