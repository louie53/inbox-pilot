import { StyleSheet, View } from "react-native";
import { isConnected } from "@web/api";
import { text, type Lang } from "@web/text";
import { useColors } from "../theme";
import { Card } from "./Card";
import { Sheet } from "./Sheet";
import { Words } from "./Words";

type Props = {
  lang: Lang;
  onClose: () => void;
};

// What happens with your email, in plain words.
// Later: compare it with the real backend before anybody else uses the app. Then the box at the top can go too
export function PrivacySheet({ lang, onClose }: Props) {
  const colors = useColors();
  const t = text[lang];
  return (
    <Sheet title={t.privacy} lang={lang} form onClose={onClose}>
      <View
        style={[
          styles.now,
          { backgroundColor: colors.ahead, borderColor: colors.aheadLine },
        ]}
      >
        <Words style={styles.words}>
          {isConnected() ? t.privacyReal : t.privacyNow}
        </Words>
      </View>
      <Card>
        {t.privacyParts.map(([title, words]) => (
          <View key={title} style={styles.part}>
            <Words role="heading" style={styles.title}>
              {title}
            </Words>
            <Words style={[styles.words, { color: colors.hint }]}>
              {words}
            </Words>
          </View>
        ))}
      </Card>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  now: {
    marginTop: 4,
    marginBottom: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 18,
  },
  part: { paddingVertical: 14, paddingHorizontal: 16 },
  title: { fontWeight: "600", lineHeight: 23 },
  words: { fontSize: 15, lineHeight: 23 },
});
