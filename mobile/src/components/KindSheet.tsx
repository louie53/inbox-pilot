import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { CATEGORIES } from "@web/items";
import { text, type Lang } from "@web/text";
import type { Category } from "@web/types";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { Tile } from "./Tile";
import { Words } from "./Words";

type Props = {
  picked: Category;
  lang: Lang;
  onPick: (category: Category) => Promise<void>;
  onClose: () => void;
};

// The AI put the email under the wrong kind. Here you pick the right one
export function KindSheet({ picked, lang, onPick, onClose }: Props) {
  const [saving, setSaving] = useState<Category | null>(null);
  const [notSaved, setNotSaved] = useState(false);
  const colors = useColors();
  const t = text[lang];

  async function pick(category: Category) {
    if (saving) return;
    if (category === picked) return onClose();
    tick();
    setSaving(category);
    setNotSaved(false);
    try {
      await onPick(category);
      onClose();
    } catch (error) {
      console.error(error);
      setNotSaved(true);
      setSaving(null);
    }
  }

  return (
    <Sheet title={t.whichKind} lang={lang} onClose={onClose}>
      <View role="radiogroup" aria-label={t.whichKind}>
        {CATEGORIES.map((category) => (
          <Pressable
            key={category}
            role="radio"
            aria-checked={category === picked}
            aria-busy={category === saving}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            onPress={() => pick(category)}
          >
            <Tile category={category} size={38} />
            <Words style={styles.words}>{t.kinds[category]}</Words>
            {category === saving ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              category === picked && (
                <Icon name="check" size={21} color={colors.link} />
              )
            )}
          </Pressable>
        ))}
      </View>
      <Words
        style={[styles.hint, { color: notSaved ? colors.link : colors.soft }]}
      >
        {notSaved ? t.notSaved : t.whichKindHint}
      </Words>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  words: { flex: 1, fontWeight: "500" },
  hint: { marginTop: 10, fontSize: 13, lineHeight: 19 },
  pressed: { opacity: 0.6 },
});
