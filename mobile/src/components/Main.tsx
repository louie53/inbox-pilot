import {
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Keyboard,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type ViewInstance,
} from "react-native";
import {
  checkNewEmails,
  deleteEvent,
  getChat,
  getHome,
  saveCategory,
  saveChoice,
  saveEvent,
} from "@web/api";
import { daysOn, pageOf } from "@web/dates";
import { forBrief, isOn, ofKind } from "@web/items";
import { text, type Lang } from "@web/text";
import type {
  Category,
  ChatInfo,
  Choice,
  Email,
  Home,
  Kind,
  OwnEvent,
  Profile,
} from "@web/types";
import {
  briefReminder,
  ownReminders,
  planNotifications,
  useTapped,
} from "../notifications";
import { scrollToShow } from "../scrollToShow";
import { useSide } from "../side";
import { useColors } from "../theme";
import { useReturn } from "../useReturn";
import { AskNotify } from "./AskNotify";
import { Brief } from "./Brief";
import { Calendar } from "./Calendar";
import { Chat, type About, type OpenChat } from "./Chat";
import { EmailCard } from "./EmailCard";
import { EventSheet } from "./EventSheet";
import { Fade } from "./Fade";
import { GmailLost } from "./GmailLost";
import { Header } from "./Header";
import { Later } from "./Later";
import { Menu } from "./Menu";
import { Message } from "./Message";
import { Plans } from "./Plans";
import { Tabs, type Tab } from "./Tabs";
import type { Turn } from "./Talk";

type Props = {
  lang: Lang;
  profile: Profile;
  firstHome: Home | null; // it was just loaded on the page before this one
  notifies: boolean; // the phone shows our notifications
  asksNotify: boolean; // you did not say yet if you want that
  onNotify: (on: boolean, more?: Partial<Profile>) => void; // more: what else you picked in the same window
  onSettings: (open: boolean) => void;
  onSignedIn: (profile: Profile) => void; // again, after Gmail was lost
  onCheckFailed: () => void;
  children: ReactNode; // the settings, when they are open
};

const emptyChat = (): OpenChat => ({ id: `app-${Date.now()}`, turns: [] });

// Everything about your email: the three tabs, and over them the chat, the menu, and the card with one email.
// Most of the state is the same as in web/src/App.tsx, without the things for a mouse and a wide screen
export function Main(props: Props) {
  const { lang, profile, notifies, asksNotify, children } = props;
  const { onNotify, onSettings, onCheckFailed } = props;
  const [tab, setTab] = useState<Tab>("brief");
  const [menuOpen, setMenuOpen] = useState(false);
  const [home, setHome] = useState(props.firstHome);
  const [failed, setFailed] = useState(false);

  // The tab you look at comes first. React draws the other ones after that, when the phone has time.
  // So when you open the app, the brief does not have to wait for a whole calendar
  const laterHome = useDeferredValue(home, null);
  const calendarHome = tab === "calendar" ? home : laterHome;

  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [pulled, setPulled] = useState(false); // the check started by pulling the page down
  const [behind, setBehind] = useState(!profile.gmail_connected); // there is mail that is not in the brief

  const [chat, setChat] = useState(emptyChat);
  const [chatting, setChatting] = useState(false); // the page with the chat is open
  const [about, setAbout] = useState<About | null>(null);

  const [openId, setOpenId] = useState<string | null>(null); // the email in the card
  const [sorted, setSorted] = useState<Record<string, Category>>({}); // the emails you just put under another kind
  const [event, setEvent] = useState<OwnEvent | null>(null); // something of your own in the form
  const [pickedId, setPickedId] = useState<string | null>(null); // the one opened last. Still lit after its card is closed
  const [pickedDay, setPickedDay] = useState<string | null>(null); // the day tapped in the calendar
  const [pickedKind, setPickedKind] = useState<Kind | null>(null); // the tag tapped above it
  const [page, setPage] = useState(0); // the calendar is this many months ahead
  const [askOpen, setAskOpen] = useState(false); // the window that asks about notifications

  const schedule = useRef<ScrollViewInstance>(null);
  const litRow = useRef<ViewInstance>(null);
  const side = useSide();
  const colors = useColors();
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
    if (!home) loadHome();
  }, []);
  useReturn(loadHome);

  // Planned again when something in it changes, and when you come back, because that loads home again
  useEffect(() => {
    if (!home) return;
    const wanted = [
      briefReminder(profile.brief_at, lang),
      ...ownReminders(home.items, lang),
    ];
    planNotifications(notifies ? wanted : [], lang);
  }, [home, notifies, profile.brief_at, lang]);

  async function check() {
    if (checking) return;
    setChecking(true);
    setCheckFailed(false);
    try {
      setHome(await checkNewEmails());
    } catch (error) {
      console.error(error);
      setCheckFailed(true);
      onCheckFailed(); // maybe Gmail is lost
    }
    setChecking(false);
    setPulled(false);
  }

  // Without Gmail the brief gets behind. When Gmail is back, first read the mail of the meantime,
  // and only then take the card away. This way the page changes once and not twice
  useEffect(() => {
    if (!profile.gmail_connected) setBehind(true);
    else if (behind) check().then(() => setBehind(false));
  }, [profile.gmail_connected]);

  // First you see the brief. A moment later the question comes over it, but not while you do something else
  const busy = menuOpen || chatting || openId !== null || event !== null;
  const canAsk = asksNotify && home !== null && tab === "brief" && !busy;
  useEffect(() => {
    if (!canAsk) return;
    const timer = setTimeout(() => setAskOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [canAsk]);

  // What happens on the picked day may be out of view
  useEffect(() => {
    if (pickedDay) scrollToShow(litRow.current, schedule.current);
  }, [pickedDay]);

  // These emails are lit up in the brief and in the calendar. Worked out again on every render, so nothing to keep in sync
  const lit: string[] = [];
  if (pickedId) lit.push(pickedId);
  if (home && pickedDay) {
    const items = ofKind(home.items, pickedKind);
    const onThatDay = items.filter((item) => isOn(item, pickedDay, home.today));
    lit.push(...onThatDay.map((item) => item.id));
  }

  function letGo() {
    setPickedId(null);
    setPickedDay(null);
  }

  // null lets go of the day
  function pickDay(day: string | null) {
    letGo();
    setPickedDay(day);
  }

  // Makes sure that you can see this day in the calendar, and that no other tag hides what is on it
  function showDay(day: string, kind: Kind) {
    if (home && !daysOn(page, home.today).includes(day))
      setPage(pageOf(day, home.today));
    if (kind !== pickedKind) setPickedKind(null);
  }

  // An email opens in the card, and something of your own in the form
  function open(id: string) {
    Keyboard.dismiss();
    letGo();
    setPickedId(id);
    const item = home?.items.find((item) => item.id === id);
    if (item?.category === "own") {
      const { title, key_date, time, repeat, reminder } = item;
      setEvent({ id, title, key_date, time, repeat, reminder });
    } else {
      setOpenId(id);
    }
    if (item) showDay(item.key_date, item.category);
  }

  // The form shows a message when one of these two fails
  async function save(event: OwnEvent) {
    setHome(await saveEvent(event));
    setEvent(null);
    pickDay(event.key_date);
    showDay(event.key_date, "own");
  }

  async function remove(id: string) {
    setHome(await deleteEvent(id));
    setEvent(null);
    letGo();
  }

  // Changes the item only after the backend has it. The one who asks for it catches the error
  async function choose(id: string, choice: Choice, on: boolean) {
    await saveChoice(id, choice, on);
    setHome(
      (home) =>
        home && {
          ...home,
          items: home.items.map((item) =>
            item.id === id ? { ...item, [choice]: on } : item,
          ),
        },
    );
  }

  // The AI had it under the wrong kind. The brief, the calendar and the subscriptions change too
  async function sort(id: string, category: Category) {
    const email = await saveCategory(id, category);
    setSorted((sorted) => ({ ...sorted, [id]: category }));
    await loadHome();
    return email;
  }

  // The second tap lets go of it
  function pickKind(kind: Kind) {
    setPickedKind(kind === pickedKind ? null : kind);
    setPickedDay(null);
  }

  function turnTo(page: number) {
    setPage(page);
    setPickedDay(null); // that day is not on the new page
  }

  // An answer can come when another chat is already open. Then only the backend keeps it
  function changeTurns(id: string, turns: Turn[]) {
    setChat((chat) => (chat.id === id ? { id, turns } : chat));
  }

  function newChat() {
    setChat(emptyChat());
    setAbout(null);
    setChatting(true);
  }

  // From the menu, which shows a message if this fails
  async function openChat({ id }: ChatInfo) {
    const asked = await getChat(id);
    const turns = asked.map(({ question, answer }) => ({
      question,
      reply: answer,
    }));
    setChat({ id, turns });
    setChatting(true);
    setMenuOpen(false);
  }

  function askAbout({ id, title }: Email) {
    setOpenId(null);
    setAbout({ id, title });
    setChatting(true);
  }

  function closeChat() {
    Keyboard.dismiss();
    setAbout(null);
    setChatting(false);
  }

  // Everything that is open goes away. Something of your own is in the calendar, the rest is in the brief.
  // It waits for the other tabs too, because you cannot scroll in a calendar that is not there yet
  useTapped(laterHome !== null, (day) => {
    setMenuOpen(false);
    onSettings(false);
    setOpenId(null);
    setEvent(null);
    closeChat();
    setTab(day ? "calendar" : "brief");
    if (!day) return;
    pickDay(day);
    showDay(day, "own");
  });

  // All tabs are always there, on top of each other, and only one shows.
  // This way the others stay as they were, also how far they were scrolled
  const place = (name: Tab) => ({
    "aria-hidden": name !== tab,
    style: [StyleSheet.absoluteFill, name !== tab && styles.hidden],
  });

  // The same for all three tabs. It only spins after a pull, because the button at the top has its own spinner
  const pull = (
    <RefreshControl
      refreshing={pulled}
      onRefresh={() => {
        setPulled(true);
        check();
      }}
      tintColor={colors.accent} // on an iPhone
      colors={[colors.accent]} // on Android
      progressBackgroundColor={colors.card}
    />
  );

  return (
    <>
      {/* While the chat is over it, a screen reader does not see it */}
      <View style={styles.main} aria-hidden={chatting}>
        <Header
          lang={lang}
          checking={checking}
          failed={checkFailed}
          onCheck={check}
          onMenu={() => setMenuOpen(true)}
        />

        <View style={styles.main}>
          <View {...place("brief")}>
            {home ? (
              <Brief
                home={{ ...home, items: forBrief(home.items, profile.remind) }}
                lang={lang}
                lit={lit}
                pull={pull}
                notice={
                  behind && (
                    <GmailLost
                      lang={lang}
                      reading={profile.gmail_connected}
                      onSignedIn={props.onSignedIn}
                    />
                  )
                }
                onOpen={open}
                onCloseHeadsUp={(id) => choose(id, "closed", true)}
              />
            ) : (
              <Message
                words={failed ? t.homeFailed : t.loading}
                lang={lang}
                onRetry={failed ? loadHome : undefined}
              />
            )}
            {/* The input is here, see Chat */}
            <View style={styles.input} />
          </View>

          <View {...place("calendar")}>
            {calendarHome && (
              <ScrollView
                ref={schedule}
                refreshControl={pull}
                contentContainerStyle={{
                  paddingTop: 12,
                  paddingHorizontal: side,
                  paddingBottom: 20,
                }}
              >
                <Calendar
                  home={calendarHome}
                  lang={lang}
                  page={page}
                  pickedDay={pickedDay}
                  pickedId={pickedId}
                  pickedKind={pickedKind}
                  lit={lit}
                  onPage={turnTo}
                  onPickDay={pickDay}
                  onPickKind={pickKind}
                  onAdd={(key_date) =>
                    setEvent({
                      id: null,
                      title: "",
                      key_date,
                      time: null,
                      repeat: null,
                      reminder: null,
                    })
                  }
                />
                <Later
                  home={calendarHome}
                  lang={lang}
                  pickedKind={pickedKind}
                  lit={lit}
                  litRow={litRow}
                  onOpen={open}
                />
              </ScrollView>
            )}
            <Fade />
          </View>

          <View {...place("plans")}>
            <Plans lang={lang} home={laterHome} pull={pull} onOpen={open} />
            <Fade />
          </View>
        </View>

        <Tabs tab={tab} lang={lang} onTab={setTab} />
      </View>

      <Chat
        chat={chat}
        open={chatting}
        onBrief={tab === "brief"}
        lang={lang}
        about={about}
        openId={openId}
        sorted={sorted}
        onOpen={() => setChatting(true)}
        onTurns={changeTurns}
        onNewChat={newChat}
        onClose={closeChat}
        onClosed={() => {
          if (chat.turns.length > 0) setChat(emptyChat());
        }}
        onEmail={open}
        onClearAbout={() => setAbout(null)}
      />

      {menuOpen && (
        <Menu
          lang={lang}
          today={home?.today}
          profile={profile}
          onNewChat={() => {
            newChat();
            setMenuOpen(false);
          }}
          onOpenChat={openChat}
          onSettings={() => onSettings(true)}
          onClose={() => setMenuOpen(false)}
        >
          {children}
        </Menu>
      )}

      {/* The key gives every email its own card, so nothing is left over from the one before */}
      {openId && (
        <EmailCard
          key={openId}
          id={openId}
          item={home?.items.find((item) => item.id === openId)}
          lang={lang}
          onChoose={choose}
          onSort={sort}
          onAsk={askAbout}
          onClose={() => setOpenId(null)}
        />
      )}

      {home && event && (
        <EventSheet
          event={event}
          today={home.today}
          lang={lang}
          notifies={notifies}
          onNotify={() => onNotify(true)}
          onSave={save}
          onDelete={remove}
          onClose={() => setEvent(null)}
        />
      )}

      {askOpen && (
        <AskNotify
          lang={lang}
          briefAt={profile.brief_at}
          asks={asksNotify}
          on={notifies}
          onYes={(brief_at) => onNotify(true, { brief_at })}
          onNo={() => onNotify(false)}
          onClose={() => setAskOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1 },
  input: { height: 62 },
  hidden: { opacity: 0, pointerEvents: "none" },
});
