import { useEffect, useState } from "react";
import { getHome } from "./api";
import { Brief } from "./components/Brief";
import { Calendar } from "./components/Calendar";
import { Chat, type About } from "./components/Chat";
import { EmailCard } from "./components/EmailCard";
import { Header } from "./components/Header";
import { Later } from "./components/Later";
import { isSoon, signUpEndsOn } from "./items";
import { firstLang, text, type Lang } from "./text";
import type { Email, Home } from "./types";

export function App() {
  const [lang, setLang] = useState(firstLang);
  const [home, setHome] = useState<Home | null>(null);
  const [failed, setFailed] = useState(false);

  const [chatCount, setChatCount] = useState(0); // goes up by one for every "New chat"
  const [chatting, setChatting] = useState(false);
  const [folded, setFolded] = useState(false); // the brief is folded into one line
  const [about, setAbout] = useState<About | null>(null);

  const [openId, setOpenId] = useState<string | null>(null); // the email in the card
  const [pointed, setPointed] = useState<string[]>([]); // the emails under the mouse
  const [pickedDay, setPickedDay] = useState<string | null>(null); // the day clicked in the calendar

  const t = text[lang];

  async function loadHome() {
    setFailed(false);
    try {
      setHome(await getHome());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    loadHome();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  // What happens on the picked day may be out of view
  useEffect(() => {
    if (!pickedDay) return;
    const first = document.querySelector(".bar.lit, .row.lit");
    first?.scrollIntoView({ block: "nearest" });
  }, [pickedDay]);

  function itemsOn(day: string) {
    if (!home) return [];
    return home.items.filter(
      (item) => item.key_date === day || signUpEndsOn(item, day, home.today),
    );
  }

  // These emails are lit up everywhere on the page. Worked out again on every render, so nothing to keep in sync
  const lit = [...pointed];
  if (openId) lit.push(openId);
  if (pickedDay) lit.push(...itemsOn(pickedDay).map((item) => item.id));

  function changeLang(lang: Lang) {
    setLang(lang);
    localStorage.setItem("lang", lang);
  }

  function pickDay(day: string) {
    if (day === pickedDay) {
      setPickedDay(null); // the second click lets go of it
      return;
    }
    setPickedDay(day);
    // Unfold the brief if that day is in it
    if (home && itemsOn(day).some((item) => isSoon(item, home.today))) {
      setFolded(false);
    }
  }

  function startChat() {
    setChatting(true);
    setFolded(true);
    setPointed([]);
    setPickedDay(null);
  }

  function newChat() {
    setChatCount(chatCount + 1);
    setChatting(false);
    setFolded(false);
    setAbout(null);
    setOpenId(null);
    setPickedDay(null);
  }

  function askAbout(email: Email) {
    setAbout({ id: email.id, title: email.title });
    // On a narrow screen the card covers the input
    if (matchMedia("(max-width: 960px)").matches) setOpenId(null);
  }

  return (
    <div className={chatting ? "page chatting" : "page"}>
      <Header home={home} lang={lang} onHome={setHome} onLang={changeLang} />

      <main className="main">
        {home ? (
          <Brief
            home={home}
            lang={lang}
            chatting={chatting}
            folded={folded}
            lit={lit}
            onPoint={setPointed}
            onFold={setFolded}
            onNewChat={newChat}
            onOpen={setOpenId}
          />
        ) : (
          <section className="brief">
            <div className="brief-head">
              <h1>{failed ? t.homeFailed : t.loading}</h1>
              {failed && (
                <button
                  type="button"
                  className="text-button"
                  onClick={loadHome}
                >
                  {t.retry}
                </button>
              )}
            </div>
          </section>
        )}

        {/* A new key makes React throw away the old Chat and start an empty one.
            An answer that is still on its way to the old chat goes with it */}
        <Chat
          key={chatCount}
          lang={lang}
          about={about}
          openId={openId}
          startFocused={chatCount > 0}
          onStart={startChat}
          onOpen={setOpenId}
          onClearAbout={() => setAbout(null)}
        />
      </main>

      <aside className="side">
        {home && (
          <div className="side-body">
            <Calendar
              home={home}
              lang={lang}
              lit={lit}
              pickedDay={pickedDay}
              onPoint={setPointed}
              onPick={pickDay}
            />
            <Later
              home={home}
              lang={lang}
              lit={lit}
              onPoint={setPointed}
              onOpen={setOpenId}
            />
          </div>
        )}

        {/* The key gives every email its own card, so nothing is left over from the one before */}
        {openId && (
          <>
            <div className="veil" onClick={() => setOpenId(null)} />
            <EmailCard
              key={openId}
              id={openId}
              lang={lang}
              onAsk={askAbout}
              onClose={() => setOpenId(null)}
            />
          </>
        )}
      </aside>
    </div>
  );
}
