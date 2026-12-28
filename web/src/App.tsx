import { useEffect, useState } from "react";
import { getHome } from "./api";
import { Brief } from "./components/Brief";
import { Calendar } from "./components/Calendar";
import { Chat, type About } from "./components/Chat";
import { EmailCard } from "./components/EmailCard";
import { Header } from "./components/Header";
import { Later } from "./components/Later";
import { Tabs, type Tab } from "./components/Tabs";
import { daysOn, pageOf } from "./dates";
import { isOn, isSoon, ofKind } from "./items";
import { firstLang, text, type Lang } from "./text";
import type { Email, Home, Kind } from "./types";

// A phone or tablet: one part at a time. The same width as in style.css
const narrow = matchMedia("(width <= 960px)");

export function App() {
  const [lang, setLang] = useState(firstLang);
  const [tab, setTab] = useState<Tab>("brief"); // the part that a narrow screen shows
  const [home, setHome] = useState<Home | null>(null);
  const [failed, setFailed] = useState(false);

  const [chatCount, setChatCount] = useState(0); // goes up by one for every "New chat"
  const [chatting, setChatting] = useState(false);
  const [folded, setFolded] = useState(false); // the brief is folded into one line
  const [about, setAbout] = useState<About | null>(null);

  const [openId, setOpenId] = useState<string | null>(null); // the email in the card
  const [pickedId, setPickedId] = useState<string | null>(null); // the one opened last. Still lit after its card is closed
  const [pickedDay, setPickedDay] = useState<string | null>(null); // the day clicked in the calendar
  const [pickedKind, setPickedKind] = useState<Kind | null>(null); // the tag clicked above it
  const [pointed, setPointed] = useState<string[]>([]); // the emails under the mouse
  const [page, setPage] = useState(0); // the calendar is this many months ahead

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
    [...document.querySelectorAll(".bar.lit, .row.lit")]
      .find((row) => row.checkVisibility({ visibilityProperty: true }))
      ?.scrollIntoView({ block: "nearest" });
  }, [pickedDay]);

  function itemsOn(day: string) {
    if (!home) return [];
    return ofKind(home.items, pickedKind).filter((item) =>
      isOn(item, day, home.today),
    );
  }

  // These emails are lit up everywhere on the page. Worked out again on every render, so nothing to keep in sync
  const lit = [...pointed];
  if (pickedId) lit.push(pickedId);
  if (pickedDay) lit.push(...itemsOn(pickedDay).map((item) => item.id));

  function changeLang(lang: Lang) {
    setLang(lang);
    localStorage.setItem("lang", lang);
  }

  function letGo() {
    setPickedId(null);
    setPickedDay(null);
    setPointed([]);
  }

  function openEmail(id: string) {
    letGo();
    const item = home?.items.find((item) => item.id === id);
    setOpenId(item?.category === "own" ? null : id); // there is no email about your own things. They only light up
    setPickedId(id);

    // Make sure you can see its day in the calendar
    if (!home || !item) return;
    if (!daysOn(page, home.today).includes(item.key_date))
      setPage(pageOf(item.key_date, home.today));
    if (item.category !== pickedKind) setPickedKind(null);
  }

  // null lets go of the day
  function pickDay(day: string | null) {
    letGo();
    setPickedDay(day);
    // Unfold the brief if that day is in it. On a narrow screen that is the other part, so leave it alone
    if (!day || !home || narrow.matches) return;
    if (itemsOn(day).some((item) => isSoon(item, home.today))) setFolded(false);
  }

  // The second click lets go of it
  function pickKind(kind: Kind) {
    setPickedKind(kind === pickedKind ? null : kind);
    setPickedDay(null);
  }

  function turnTo(page: number) {
    setPage(page);
    setPickedDay(null); // that day is not on the new page
  }

  function startChat() {
    letGo();
    setChatting(true);
    setFolded(true);
  }

  function newChat() {
    letGo();
    setChatCount(chatCount + 1);
    setChatting(false);
    setFolded(false);
    setAbout(null);
    setOpenId(null);
  }

  // The logo: a new chat, the calendar back to this month, and everything at the top again
  function goHome() {
    newChat();
    setTab("brief");
    setPickedKind(null);
    setPage(0);
    loadHome(); // it may be a new day by now
    for (const part of document.querySelectorAll(".brief, .later, .side-body"))
      part.scrollTo({ top: 0 });
  }

  function askAbout(email: Email) {
    setAbout({ id: email.id, title: email.title });
    // On a narrow screen the card covers the input, and the input is in the first part
    if (narrow.matches) setOpenId(null);
    setTab("brief");
  }

  return (
    // Until there is something in the calendar, stay with the brief: it says what is going on
    <div
      className={chatting ? "page chatting" : "page"}
      data-tab={home ? tab : "brief"}
    >
      <Header
        lang={lang}
        onLogo={goHome}
        onHome={setHome}
        onLang={changeLang}
      />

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
            onOpen={openEmail}
          />
        ) : (
          <section className="brief">
            <div className={chatting ? "brief-line" : undefined}>
              <h1>{failed ? t.homeFailed : t.loading}</h1>
              {failed && (
                <button
                  type="button"
                  className="pill strong"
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
          // On a touch screen this would open the keyboard, over half of the page
          startFocused={chatCount > 0 && matchMedia("(hover: hover)").matches}
          onStart={startChat}
          onOpen={openEmail}
          onClearAbout={() => setAbout(null)}
        />
      </main>

      <aside className="side">
        {home && (
          <div className="side-body scroll">
            <Calendar
              home={home}
              lang={lang}
              page={page}
              lit={lit}
              pickedDay={pickedDay}
              pickedId={pickedId}
              pickedKind={pickedKind}
              onPoint={setPointed}
              onPage={turnTo}
              onPickDay={pickDay}
              onPickKind={pickKind}
            />
            <Later
              home={home}
              lang={lang}
              pickedKind={pickedKind}
              lit={lit}
              onPoint={setPointed}
              onOpen={openEmail}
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

      <Tabs tab={home ? tab : "brief"} lang={lang} onTab={setTab} />
    </div>
  );
}
