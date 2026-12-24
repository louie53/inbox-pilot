import { useState } from "react";
import { checkNewEmails } from "../api";
import { clock, monthDay } from "../dates";
import { text, type Lang } from "../text";
import type { Home } from "../types";
import { Icon } from "./Icon";

type Props = {
  home: Home | null;
  lang: Lang;
  onHome: (home: Home) => void;
  onLang: (lang: Lang) => void;
};

export function Header({ home, lang, onHome, onLang }: Props) {
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = text[lang];

  async function check() {
    if (checking) return;
    setChecking(true);
    setFailed(false);
    try {
      onHome(await checkNewEmails());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setChecking(false);
  }

  return (
    <header className="top">
      <div className="logo">
        <span className="logo-mark">
          <Icon name="plane" size={20} />
        </span>
        <span className="logo-name">Inbox Pilot</span>
      </div>

      <button
        type="button"
        className="lang"
        aria-label={t.switchLang}
        onClick={() => onLang(lang === "zh" ? "en" : "zh")}
      >
        <span className={lang === "zh" ? "on" : ""}>中</span> /{" "}
        <span className={lang === "en" ? "on" : ""}>EN</span>
      </button>

      <div className="check">
        <span
          className={failed ? "check-status failed" : "check-status"}
          role="status"
        >
          {failed ? t.checkFailed : home && lastCheck(home, lang)}
        </span>
        <button
          type="button"
          className="check-button"
          aria-busy={checking}
          onClick={check}
        >
          <Icon name="refresh" size={19} />
          {checking ? t.checking : t.check}
        </button>
      </div>
    </header>
  );
}

// 上次 08:00，看了 30 封. Gives the date too if it was not today
function lastCheck({ today, checked_at, checked_count }: Home, lang: Lang) {
  const [day, time] = checked_at.split("T");
  const when =
    day === today
      ? clock(time, lang)
      : `${monthDay(day, lang)} ${clock(time, lang)}`;
  return text[lang].lastCheck(when, checked_count);
}
