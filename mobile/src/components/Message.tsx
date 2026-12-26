import { StyleSheet, View } from "react-native";
import { text, type Lang } from "@web/text";
import { useSide } from "../side";
import { useColors } from "../theme";
import { Pill } from "./Pill";
import { Words } from "./Words";

type Props = {
  words: string;
  lang: Lang;
  onRetry?: () => void; // only if something went wrong
};

// In place of a page that is still loading, or that did not come
export function Message({ words, lang, onRetry }: Props) {
  const side = useSide();
  const { onAccent } = useColors();
  return (
    <View style={[styles.message, { marginHorizontal: side }]}>
      <Words role="heading" style={styles.words}>
        {words}
      </Words>
      {onRetry && (
        <Pill size={38} strong style={styles.retry} onPress={onRetry}>
          <Words style={{ color: onAccent, fontSize: 14 }}>
            {text[lang].retry}
          </Words>
        </Pill>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  message: { flex: 1, paddingTop: 12, alignItems: "flex-start", gap: 14 },
  words: { fontSize: 25, fontWeight: "700", lineHeight: 34 },
  retry: { paddingHorizontal: 15 },
});
