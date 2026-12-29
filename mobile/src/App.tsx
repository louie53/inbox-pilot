import { StatusBar } from "expo-status-bar";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { deleteAccount, getProfile, saveProfile, signOut } from "@web/api";
import { text, type Lang } from "@web/text";
import type { Home, Profile } from "@web/types";
import { forgetKey, useConnection } from "./backend";
import { Appear } from "./components/Appear";
import { FirstRead } from "./components/FirstRead";
import { Main } from "./components/Main";
import { Message } from "./components/Message";
import { Settings } from "./components/Settings";
import { Welcome } from "./components/Welcome";
import { firstLang } from "./lang";
import { useLook, type Look } from "./look";
import { planNotifications, useAllowed } from "./notifications";
import { ColorsContext, day, night, useColors } from "./theme";
import { useReturn } from "./useReturn";

// What is around the page: it knows where the camera and the clock are, and gives every part its colors
export function App() {
  const { dark, look, changeLook } = useLook();
  // Really everything is drawn again in the other colors, and that takes a moment.
  // So first you see that your tap in the settings worked, and the colors come right after it
  const isDark = useDeferredValue(dark);
  const connection = useConnection();
  return (
    <SafeAreaProvider>
      <ColorsContext value={isDark ? night : day}>
        <StatusBar style={isDark ? "light" : "dark"} />
        {/* After a scan React starts the page from scratch, so nothing is left of the emails before */}
        <Page key={connection} look={look} onLook={changeLook} />
      </ColorsContext>
    </SafeAreaProvider>
  );
}

type PageProps = { look: Look; onLook: (look: Look) => void };

// Who you are decides what you see: the page to sign in, the page while your first emails are read, or everything else
function Page({ look, onLook }: PageProps) {
  const [lang, setLang] = useState(firstLang);
  const [profile, setProfile] = useState<Profile | null>(); // undefined: still loading. null: not signed in
  const [firstHome, setFirstHome] = useState<Home | null>(null); // what was found while you waited
  const [failed, setFailed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notSaved, setNotSaved] = useState(false);
  const saving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { allowed, ask } = useAllowed(lang);
  const asking = useRef(false);
  const colors = useColors();

  // On only if they really come: you said yes, and the phone lets them through
  const notifies = allowed === true && profile?.notify === true;
  // Until you have said it, also when the phone would let them through without a question.
  // Or you said yes, but not to this phone yet
  const asksNotify =
    allowed !== undefined && !notifies && profile?.notify !== false;

  async function load() {
    setFailed(false);
    try {
      const now = await getProfile();
      // When it loads again, only Gmail can be different. What you just changed here may not be saved yet
      setProfile((profile) =>
        profile && now
          ? { ...profile, gmail_connected: now.gmail_connected }
          : now,
      );
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }

  useEffect(() => {
    load();
  }, []);
  useReturn(() => {
    if (profile !== null) load();
  });

  function changeLang(lang: Lang) {
    setLang(lang);
    localStorage.setItem("lang", lang);
  }

  function changeProfile(change: Partial<Profile>) {
    if (!profile) return;
    const changed = { ...profile, ...change };
    setProfile(changed);

    // Wait until you stop typing, so there is not one request for every letter
    clearTimeout(saving.current);
    saving.current = setTimeout(async () => {
      try {
        await saveProfile(changed);
        setNotSaved(false);
      } catch (error) {
        console.error(error);
        setNotSaved(true);
      }
    }, 500);
  }

  // There are three ways to say no: here, to the phone, or when you do not want to go to its settings.
  // They all mean the same. Then nothing asks you again, and you can still turn it on in our settings
  async function changeNotify(on: boolean, more: Partial<Profile> = {}) {
    if (asking.current) return; // or two quick taps make the phone ask twice
    const say = (notify: boolean) => changeProfile({ ...more, notify });
    say(on);
    if (!on) return;
    asking.current = true;
    const answer = await ask().finally(() => {
      asking.current = false;
    });
    if (answer === "no") say(false);
    if (answer !== "blocked") return;
    const t = text[lang];
    Alert.alert(t.blocked, t.blockedHint, [
      { text: t.cancel, style: "cancel", onPress: () => say(false) },
      { text: t.toSettings, onPress: () => Linking.openSettings() },
    ]);
  }

  // Sign out, or also delete everything. Either way this phone cannot get in any more
  async function leave(how: () => Promise<void>) {
    clearTimeout(saving.current); // or it could still save something after that
    try {
      await how();
      await forgetKey();
      planNotifications([], lang);
      setProfile(null);
    } catch (error) {
      console.error(error);
      setNotSaved(true);
    }
  }

  const main = profile && !profile.is_new && (
    <Main
      lang={lang}
      profile={profile}
      firstHome={firstHome}
      notifies={notifies}
      asksNotify={asksNotify}
      onNotify={changeNotify}
      onSettings={setSettingsOpen}
      onSignedIn={setProfile}
      onCheckFailed={load}
    >
      {settingsOpen && (
        <Settings
          lang={lang}
          look={look}
          profile={profile}
          notifies={notifies}
          notSaved={notSaved}
          onLang={changeLang}
          onLook={onLook}
          onChange={changeProfile}
          onNotify={changeNotify}
          onSignedIn={setProfile}
          onSignOut={() => leave(signOut)}
          onDelete={() => leave(deleteAccount)}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </Main>
  );

  return (
    <View
      style={[
        styles.page,
        { backgroundColor: colors.base, backgroundImage: colors.glow },
      ]}
    >
      {failed && !profile && (
        <View style={styles.failed}>
          <Message words={text[lang].homeFailed} lang={lang} onRetry={load} />
        </View>
      )}
      {profile === null && (
        <Welcome
          lang={lang}
          onSignedIn={(profile) => {
            setSettingsOpen(false); // you may have signed out in there
            setFirstHome(null);
            setProfile(profile);
          }}
        />
      )}
      {profile?.is_new && (
        <FirstRead
          lang={lang}
          onDone={(home) => {
            setFirstHome(home);
            changeProfile({ is_new: false });
          }}
        />
      )}
      {/* The first time it comes by itself, without a tap. So it does not just jump into view */}
      {main && firstHome ? <Appear style={styles.page}>{main}</Appear> : main}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  failed: { flex: 1, paddingTop: 80 },
});
