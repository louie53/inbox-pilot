import { useEffect, useRef, useState } from "react";
import { getEmail } from "../api";
import { clock, monthDay, weekday } from "../dates";
import { text, type Lang } from "../text";
import type { Email, Field } from "../types";
import { Icon } from "./Icon";
import { Tile } from "./Tile";

type Props = {
  id: string;
  lang: Lang;
  onAsk: (email: Email) => void;
  onClose: () => void;
};

export function EmailCard({ id, lang, onAsk, onClose }: Props) {
  const [email, setEmail] = useState<Email | null>(null);
  const [failed, setFailed] = useState(false);
  const [marked, setMarked] = useState<Field | null>(null); // the fact whose words are marked in the text
  const closeButton = useRef<HTMLButtonElement>(null);
  const t = text[lang];

  useEffect(() => {
    async function load() {
      try {
        const loaded = await getEmail(id);
        setEmail(loaded);
        if (loaded.signup_deadline) setMarked("signup_deadline"); // the one thing not to miss
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    }
    load();
  }, [id]);

  // Move the keyboard into the card, and back to where it was when the card closes
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeButton.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, []);

  // Esc closes the card, unless it is cancelling Chinese input (isComposing)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.isComposing) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // [["key_date", "When"], ["location", "Where"], ...]
  const facts = email
    ? (Object.entries(t.facts[email.category]) as [Field, string][])
    : [];

  return (
    <article className="card" role="dialog" aria-labelledby="card-title">
      <div className="card-head">
        {email && <Tile category={email.category} />}
        <span className="card-kind">{email && t.kinds[email.category]}</span>
        <button
          type="button"
          className="card-close"
          ref={closeButton}
          aria-label={t.close}
          onClick={onClose}
        >
          <Icon name="close" size={19} />
        </button>
      </div>

      {!email && (
        <div className="card-body">
          <h2 id="card-title">{failed ? t.emailFailed : t.loading}</h2>
          {failed && <p className="card-from">{t.emailFailedHint}</p>}
        </div>
      )}

      {email && (
        <>
          <div className="card-body scroll">
            <h2 id="card-title">{email.subject}</h2>
            <p className="card-from">
              {t.from(
                senderName(email.from),
                monthDay(email.date.slice(0, 10), lang),
              )}
            </p>

            {facts.length > 0 && (
              <section className="facts">
                <div className="facts-head">
                  <h3>{t.keyFacts}</h3>
                  <span>{t.keyFactsHint}</span>
                </div>
                {facts.map(([field, label]) => {
                  const quote = email.quotes[field];
                  return (
                    <button
                      key={field}
                      type="button"
                      className={
                        email[field] ? `fact ${field}` : "fact missing"
                      }
                      // The AI may not copy the words exactly. Then there is nothing to mark
                      disabled={!quote || !email.body.includes(quote)}
                      aria-pressed={field === marked}
                      onClick={() => setMarked(field === marked ? null : field)}
                    >
                      <span className="fact-label">{label}</span>
                      <span className="fact-value">
                        {factValue(email, field, lang)}
                      </span>
                    </button>
                  );
                })}
              </section>
            )}

            <p className="card-text">
              <MarkedText
                body={email.body}
                quote={marked && email.quotes[marked]}
              />
            </p>
          </div>

          <div className="card-foot">
            <button
              type="button"
              className="card-ask"
              onClick={() => onAsk(email)}
            >
              <Icon name="chat" size={19} />
              {t.askThis}
            </button>
            <a
              href={`https://mail.google.com/mail/#all/${email.id}`}
              target="_blank"
              rel="noreferrer"
            >
              {t.openInGmail}
            </a>
          </div>
        </>
      )}
    </article>
  );
}

// "Rust Auckland <hello@rust-akl.example>" becomes "Rust Auckland". Without a name, show the address
function senderName(from: string) {
  return from.replace(/<.*>/, "").replaceAll('"', "").trim() || from;
}

function factValue(email: Email, field: Field, lang: Lang) {
  const t = text[lang];
  if (field === "key_date" && email.key_date) {
    const day = t.dayAndWeekday(
      monthDay(email.key_date, lang),
      weekday(email.key_date, lang),
    );
    return email.time ? day + t.comma + clock(email.time, lang) : day;
  }
  if (field === "signup_deadline") {
    return email.signup_deadline
      ? t.by(monthDay(email.signup_deadline, lang))
      : t.noDeadline;
  }
  return email[field] ?? t.notGiven;
}

// The email text in three parts: before the marked words, the words, and after.
// Other people wrote the email, so it is only ever shown as text, never as HTML
function MarkedText({ body, quote }: { body: string; quote: string | null }) {
  const mark = useRef<HTMLElement>(null);

  // In a long email the marked words may be further down
  useEffect(() => {
    mark.current?.scrollIntoView({ block: "nearest" });
  }, [quote]);

  if (!quote || !body.includes(quote)) return body;

  const start = body.indexOf(quote);
  return (
    <>
      {body.slice(0, start)}
      <mark ref={mark}>{quote}</mark>
      {body.slice(start + quote.length)}
    </>
  );
}
