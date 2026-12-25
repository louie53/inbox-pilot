import { useEffect, useRef, useState } from "react";
import { askQuestion } from "../api";
import { text, type Lang } from "../text";
import type { Answer, Source } from "../types";
import { Icon } from "./Icon";
import { Tile } from "./Tile";

type Turn = {
  question: string;
  reply: Answer | "waiting" | "failed";
};

export type About = { id: string; title: string };

type Props = {
  lang: Lang;
  about: About | null; // the email the next question is about, null for all emails
  openId: string | null; // the email in the card
  startFocused: boolean; // put the cursor in the input right away
  onStart: () => void;
  onOpen: (id: string) => void;
  onClearAbout: () => void;
};

export function Chat({
  lang,
  about,
  openId,
  startFocused,
  onStart,
  onOpen,
  onClearAbout,
}: Props) {
  const [threadId] = useState(() => `web-${Date.now()}`);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState(""); // what is in the input
  const talk = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const t = text[lang];
  const waiting = turns.at(-1)?.reply === "waiting";

  // Get ready to type after "New chat" or "Ask about this email"
  useEffect(() => {
    if (startFocused || about) input.current?.focus();
  }, [startFocused, about]);

  // Show the newest words. On a wide screen the chat scrolls, on a narrow one the whole page does
  useEffect(() => {
    if (turns.length === 0) return;
    talk.current?.scrollTo({ top: 0 }); // .talk is column-reverse, so 0 is the bottom
    form.current?.scrollIntoView({ block: "end" }); // the input at the bottom, the answer right above it
  }, [turns]);

  async function ask(question: string) {
    if (waiting) return; // one question at a time
    if (turns.length === 0) onStart();
    setTurns([...turns, { question, reply: "waiting" }]);

    let reply: Turn["reply"];
    try {
      reply = await askQuestion(question, threadId, about?.id ?? null);
    } catch (error) {
      console.error(error);
      reply = "failed";
    }
    // Here `turns` is still the list from before this question
    setTurns([...turns, { question, reply }]);
  }

  return (
    <>
      {turns.length > 0 && (
        <div className="talk scroll" ref={talk}>
          <div className="turns" aria-live="polite">
            {turns.map(({ question, reply }, index) => (
              <div key={index}>
                <p className="question">{question}</p>
                <div className="reply">
                  {reply === "waiting" && (
                    <p className="answer waiting">{t.loading}</p>
                  )}
                  {reply === "failed" && (
                    <p className="answer">
                      {t.askFailed}{" "}
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => ask(question)}
                      >
                        {t.retry}
                      </button>
                    </p>
                  )}
                  {typeof reply === "object" && (
                    <>
                      <p className="answer">{reply.answer}</p>
                      <Sources
                        sources={reply.sources}
                        lang={lang}
                        openId={openId}
                        onOpen={onOpen}
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* A real form: Enter sends, but not while it is choosing Chinese characters */}
      <form
        className="ask"
        ref={form}
        onSubmit={(event) => {
          event.preventDefault(); // or the browser reloads the page
          if (waiting || !draft.trim()) return;
          ask(draft.trim());
          setDraft("");
        }}
      >
        {about && (
          <button
            type="button"
            className="about"
            aria-label={t.notOnly(about.title)}
            onClick={() => {
              onClearAbout();
              input.current?.focus();
            }}
          >
            <span className="one-line">{about.title}</span>
            <Icon name="close" size={15} />
          </button>
        )}
        <input
          ref={input}
          type="text"
          autoComplete="off"
          placeholder={about ? t.askAbout : t.askAnything}
          aria-label={about ? t.askAbout : t.askAnything}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          className="send"
          aria-label={t.send}
          aria-disabled={waiting}
        >
          <Icon name="send" size={20} />
        </button>
      </form>

      {turns.length === 0 && (
        <div className="examples">
          {t.examples.map((example) => (
            <button
              key={example}
              type="button"
              className="example"
              onClick={() => ask(example)}
            >
              {example}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

type SourcesProps = {
  sources: Source[];
  lang: Lang;
  openId: string | null;
  onOpen: (id: string) => void;
};

// The emails behind an answer. One is shown right away, more than one are folded into a list
function Sources({ sources, lang, openId, onOpen }: SourcesProps) {
  const [open, setOpen] = useState(false);

  if (sources.length === 0) return null;

  if (sources.length === 1) {
    const [source] = sources;
    return (
      <button
        type="button"
        className="chip"
        aria-pressed={source.id === openId}
        onClick={() => onOpen(source.id)}
      >
        <Icon name="mail" size={17} />
        <span className="one-line">{source.subject}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className="chip"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="mail" size={17} />
        {text[lang].sources(sources.length)}
        <Icon name="down" size={15} />
      </button>
      {open && (
        <ul className="sources">
          {sources.map((source) => (
            <li key={source.id}>
              <button
                type="button"
                className="source"
                aria-pressed={source.id === openId}
                onClick={() => onOpen(source.id)}
              >
                <Tile category={source.category} />
                <span className="source-subject one-line">
                  {source.subject}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
