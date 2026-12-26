import { StyleSheet, View } from "react-native";
import { text, type Lang } from "@web/text";
import type { Profile } from "@web/types";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { SignInButton } from "./SignInButton";
import { Words } from "./Words";

type Props = {
  lang: Lang;
  reading: boolean; // connected again, and now it reads the mail of the meantime
  onSignedIn: (profile: Profile) => void;
};

// Google can stop letting us in: you changed your password, or took the access back.
// Then everything in the brief gets old, so this card is above it, and you cannot close it
export function GmailLost({ lang, reading, onSignedIn }: Props) {
  const colors = useColors();
  const t = text[lang];
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.ahead, borderColor: colors.aheadLine },
      ]}
    >
      <View style={[styles.tile, { backgroundColor: colors.bubble }]}>
        <Icon name="mail" size={21} color={colors.link} />
      </View>
      <View style={styles.words}>
        <Words style={styles.title}>{t.gmailLost}</Words>
        <Words style={[styles.hint, { color: colors.hint }]}>
          {t.gmailLostHint}
        </Words>
        <View style={styles.button}>
          <SignInButton
            words={t.reconnect}
            lang={lang}
            size={38}
            busyWith={reading ? t.checking : undefined}
            onSignedIn={onSignedIn}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    paddingTop: 14,
    paddingHorizontal: 15,
    paddingBottom: 15,
    borderWidth: 1,
    borderRadius: 20,
    flexDirection: "row",
    gap: 14,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  words: { flex: 1 },
  title: { fontWeight: "600", lineHeight: 22 },
  hint: { fontSize: 14, lineHeight: 20 },
  button: { marginTop: 11, flexDirection: "row" }, // so the button is only as wide as its words
});
