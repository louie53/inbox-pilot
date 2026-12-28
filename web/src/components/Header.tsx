import { useState } from "react";
import { checkNewEmails } from "../api";
import { useLook } from "../look";
import { text, type Lang } from "../text";
import type { Home } from "../types";
import { Icon } from "./Icon";

type Props = {
  lang: Lang;
  onLogo: () => void;
  onHome: (home: Home) => void; // the new brief, after a check
  onLang: (lang: Lang) => void;
};

export function Header({ lang, onLogo, onHome, onLang }: Props) {
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);
  const { dark, switchLook } = useLook();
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
      <button
        type="button"
        className="logo"
        aria-label={t.goHome}
        onClick={onLogo}
      >
        <span className="logo-mark">
          <Icon name="plane" size={21} />
        </span>
        <span className="logo-name">Inbox Pilot</span>
      </button>

      <button
        type="button"
        className="pill lang"
        aria-label={t.switchLang}
        onClick={() => onLang(lang === "zh" ? "en" : "zh")}
      >
        <span className={lang === "zh" ? "on" : ""}>中</span>/
        <span className={lang === "en" ? "on" : ""}>EN</span>
      </button>

      <button
        type="button"
        className="pill round"
        aria-label={dark ? t.toDay : t.toNight}
        onClick={switchLook}
      >
        <Icon name={dark ? "sun" : "moon"} size={18} />
      </button>

      {/* aria-live: a screen reader also says when the words change */}
      <button
        type="button"
        className="pill strong check-button"
        aria-busy={checking}
        aria-live="polite"
        onClick={check}
      >
        <Icon name="refresh" size={17} />
        <span className="one-line">
          {checking ? t.checking : failed ? t.checkFailed : t.check}
        </span>
      </button>
    </header>
  );
}
