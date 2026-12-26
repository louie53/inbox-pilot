import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { useColors } from "../theme";
import { Words } from "./Words";

type Props = PressableProps & { words: string };

// A button that is only words: Today
export function TextButton({ words, ...rest }: Props) {
  const { link } = useColors();
  return (
    <Pressable
      role="button"
      hitSlop={6}
      {...rest}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Words style={[styles.words, { color: link }]}>{words}</Words>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexShrink: 0,
    height: 34,
    paddingHorizontal: 4,
    justifyContent: "center",
  },
  words: { fontSize: 14, fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
