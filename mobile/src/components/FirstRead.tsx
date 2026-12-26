import { useEffect, useEffectEvent, useState } from "react";
import { readFirstEmails } from "@web/api";
import { text, type Lang } from "@web/text";
import type { Home } from "@web/types";
import { BusyButton } from "./BusyButton";
import { StartPage } from "./StartPage";

type Props = {
  lang: Lang;
  onDone: (home: Home) => void; // with what it found
};

const NONE = { read: 0, total: 0 }; // it did not count them yet
const LOOK = 1000; // in ms

// The page after you sign in for the first time. The AI has a whole month of email to read, which takes a while.
// There is nothing to do here, so there is no button. When it is done, the brief comes by itself
export function FirstRead({ lang, onDone }: Props) {
  const [emails, setEmails] = useState(NONE);
  const [home, setHome] = useState<Home | null>(null); // what it found
  const [failed, setFailed] = useState(false);
  const done = useEffectEvent(onDone);
  const t = text[lang];

  async function start() {
    setEmails(NONE);
    setFailed(false);
    try {
      setHome(await readFirstEmails(setEmails));
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    start();
  }, []);

  // Just long enough to see that it is done
  useEffect(() => {
    if (!home) return;
    const timer = setTimeout(() => done(home), LOOK);
    return () => clearTimeout(timer);
  }, [home]);

  // Only here it needs you
  if (failed) {
    return (
      <StartPage
        icon="plane"
        title={t.firstReadFailed}
        words={t.firstReadFailedHint}
      >
        <BusyButton words={t.retry} size={52} onPress={start} />
      </StartPage>
    );
  }

  if (home) return <StartPage icon="check" far={1} title={t.firstReadDone} />;

  const { read, total } = emails;
  return (
    <StartPage
      icon="plane"
      far={total === 0 ? 0 : read / total}
      title={t.firstRead}
      words={read === 0 ? t.firstReadHint : t.readSoFar(read, total)}
    />
  );
}
