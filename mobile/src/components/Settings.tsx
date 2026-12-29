import { useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isConnected } from "@web/api";
import { CATEGORIES } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Category, Profile } from "@web/types";
import app from "../../app.json";
import type { Look } from "../look";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Avatar } from "./Avatar";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { Action, Line } from "./Line";
import { Pill } from "./Pill";
import { PrivacySheet } from "./PrivacySheet";
import { Segments } from "./Segments";
import { SignInButton } from "./SignInButton";
import { Tile } from "./Tile";
import { Toggle } from "./Toggle";
import { WhenToTell } from "./WhenToTell";
import { Heading, Words } from "./Words";

type Props = {
  lang: Lang;
  look: Look;
  profile: Profile;
  notifies: boolean;
  notSaved: boolean;
  onLang: (lang: Lang) => void;
  onLook: (look: Look) => void;
  onChange: (change: Partial<Profile>) => void;
  onNotify: (on: boolean) => void;
  onSignedIn: (profile: Profile) => void; // again, after Gmail was lost
  onSignOut: () => void;
  onDelete: () => void;
  onClose: () => void;
};

const FEEDBACK = "https://github.com/louie53/inbox-pilot/issues";

// A whole page that comes up from the bottom.
// The things to type are at the top, so the keyboard does not cover them
export function Settings(props: Props) {
  const { lang, look, profile, notSaved, onLang, onLook, onChange } = props;
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const { top, bottom } = useSafeAreaInsets();
  const side = useSide();
  const colors = useColors();
  const t = text[lang];
  const hint = [styles.hint, { color: colors.soft }];
  const connected = isConnected(); // to the backend. It does not know your address yet, and cannot delete anything

  function toggleKind(kind: Category) {
    const { remind } = profile;
    onChange({
      remind: remind.includes(kind)
        ? remind.filter((other) => other !== kind)
        : [...remind, kind],
    });
  }

  // Asks first
  function leave(title: string, hint: string, yes: string, onYes: () => void) {
    Alert.alert(title, hint, [
      { text: t.cancel, style: "cancel" },
      { text: yes, style: "destructive", onPress: onYes },
    ]);
  }

  return (
    <Modal
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={props.onClose} // the back button on Android
    >
      <View style={[styles.page, { backgroundColor: colors.base }]}>
        <View
          style={[
            styles.head,
            { paddingTop: Math.max(14, top), paddingHorizontal: side },
          ]}
        >
          <Words role="heading" style={styles.title}>
            {t.settings}
          </Words>
          <Pill
            size={36}
            round
            aria-label={t.closeSettings}
            onPress={props.onClose}
          >
            <Icon name="close" size={18} color={colors.hint} />
          </Pill>
        </View>

        <ScrollView
          contentContainerStyle={{
            paddingTop: 8,
            paddingHorizontal: side,
            paddingBottom: Math.max(28, bottom + 12),
          }}
          automaticallyAdjustKeyboardInsets // only on an iPhone
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {notSaved && (
            <Words style={[styles.notSaved, { color: colors.link }]}>
              {t.notSaved}
            </Words>
          )}

          <Card>
            <View style={styles.me}>
              <Avatar profile={profile} size={52} />
              <View style={styles.meWords}>
                <TextInput
                  style={[styles.name, { color: colors.ink }]}
                  maxFontSizeMultiplier={1.4}
                  aria-label={t.name}
                  placeholder={t.name}
                  placeholderTextColor={colors.soft}
                  keyboardAppearance={colors.keyboard}
                  selectionColor={colors.accent}
                  autoComplete="off"
                  returnKeyType="done"
                  value={profile.name}
                  onChangeText={(name) => onChange({ name })}
                />
                {profile.email !== "" && (
                  <Words
                    numberOfLines={1}
                    style={{ color: colors.soft, fontSize: 14 }}
                  >
                    {profile.email}
                  </Words>
                )}
              </View>
            </View>
            <View style={styles.about}>
              <Words style={styles.aboutTitle}>{t.aboutMe}</Words>
              <TextInput
                multiline
                style={[styles.aboutInput, { color: colors.ink }]}
                maxFontSizeMultiplier={1.4}
                aria-label={t.aboutMe}
                placeholder={t.aboutMeExample}
                placeholderTextColor={colors.soft}
                keyboardAppearance={colors.keyboard}
                selectionColor={colors.accent}
                value={profile.about}
                onChangeText={(about) => onChange({ about })}
              />
            </View>
          </Card>
          <Words style={hint}>{t.aboutMeHint}</Words>

          <Heading style={styles.heading}>{t.remind}</Heading>
          <Card>
            {CATEGORIES.map((kind) => (
              <Toggle
                key={kind}
                tile={<Tile category={kind} size={30} />}
                words={t.tags[kind]}
                on={profile.remind.includes(kind)}
                onToggle={() => toggleKind(kind)}
              />
            ))}
          </Card>

          <Heading style={styles.heading}>{t.schedule}</Heading>
          <WhenToTell
            lang={lang}
            profile={profile}
            notifies={props.notifies}
            onChange={onChange}
            onNotify={props.onNotify}
          />
          <Words style={hint}>{t.notifyHint}</Words>

          <Heading style={styles.heading}>{t.display}</Heading>
          <Card>
            <Line words={t.language}>
              <Segments
                label={t.language}
                options={[
                  ["zh", "中文"],
                  ["en", "English"],
                ]}
                picked={lang}
                onPick={onLang}
              />
            </Line>
            <Line words={t.look}>
              <Segments
                label={t.look}
                options={[
                  ["phone", t.looks.phone],
                  ["light", t.looks.light],
                  ["dark", t.looks.dark],
                ]}
                picked={look}
                onPick={onLook}
              />
            </Line>
          </Card>

          <Heading style={styles.heading}>{t.mailbox}</Heading>
          <Card>
            <View style={styles.mailbox}>
              <Tile category="other" size={38} />
              <View style={styles.mailboxWords}>
                <View style={styles.gmail}>
                  <Words style={styles.gmailWords}>Gmail</Words>
                  {profile.gmail_connected ? (
                    <>
                      <Icon name="check" size={16} color={colors.dealKind} />
                      <Words style={{ color: colors.dealKind, fontSize: 14 }}>
                        {t.connected}
                      </Words>
                    </>
                  ) : (
                    <SignInButton
                      words={t.reconnect}
                      lang={lang}
                      size={34}
                      onSignedIn={props.onSignedIn}
                    />
                  )}
                </View>
                {/* On a line of its own, so a long address also fits */}
                {profile.email !== "" && (
                  <Words style={{ color: colors.hint, fontSize: 14 }}>
                    {profile.email}
                  </Words>
                )}
              </View>
            </View>
            {/* The fake Gmail never disconnects by itself. __DEV__ is false in the app that people install */}
            {__DEV__ && !connected && profile.gmail_connected && (
              <Action
                words="假装断开，看看样子（只有开发时有）"
                onPress={() => onChange({ gmail_connected: false })}
              />
            )}
          </Card>
          {profile.gmail_connected ? (
            <Words style={hint}>{t.readOnly}</Words>
          ) : (
            <Words style={[styles.hint, { color: colors.link }]}>
              {t.gmailLostHint}
            </Words>
          )}

          <Heading style={styles.heading}>{t.account}</Heading>
          <Card>
            <Action
              words={t.signOut}
              onPress={() =>
                leave(
                  t.signOut,
                  connected ? t.forgetKeyHint : t.signOutHint,
                  t.signOut,
                  props.onSignOut,
                )
              }
            />
            {!connected && (
              <Action
                words={t.deleteAll}
                onPress={() =>
                  leave(t.deleteAll, t.deleteAllHint, t.delete, props.onDelete)
                }
              />
            )}
          </Card>

          <Heading style={styles.heading}>{t.aboutApp}</Heading>
          <Card>
            <Action
              words={t.privacy}
              icon="next"
              onPress={() => setPrivacyOpen(true)}
            />
            <Action
              words={t.feedback}
              icon="out"
              onPress={() => Linking.openURL(FEEDBACK)}
            />
            <Line words={t.version}>
              <Words style={{ color: colors.soft }}>{app.expo.version}</Words>
            </Line>
          </Card>
        </ScrollView>
      </View>

      {privacyOpen && (
        <PrivacySheet lang={lang} onClose={() => setPrivacyOpen(false)} />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: {
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 25, fontWeight: "700", lineHeight: 34 },
  notSaved: { marginBottom: 12, fontSize: 14, fontWeight: "600" },
  heading: { marginTop: 22, marginBottom: 7 },
  hint: { marginTop: 8, fontSize: 13, lineHeight: 19 },

  me: { padding: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  meWords: { flex: 1 },
  name: { minHeight: 32, padding: 0, fontSize: 19, fontWeight: "600" },
  about: { paddingTop: 12, paddingHorizontal: 16, paddingBottom: 14 },
  aboutTitle: { fontSize: 15, fontWeight: "600", lineHeight: 22 },
  aboutInput: {
    minHeight: 72,
    maxHeight: 168,
    marginTop: 2,
    padding: 0,
    fontSize: 15,
    lineHeight: 24,
    textAlignVertical: "top",
  },

  mailbox: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  mailboxWords: { flex: 1 },
  gmail: {
    flexDirection: "row",
    flexWrap: "wrap", // the button goes under it when the words are big
    alignItems: "center",
    gap: 6,
  },
  gmailWords: { flexGrow: 1, fontWeight: "600", lineHeight: 22 },
});
