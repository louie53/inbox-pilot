import type { Ref } from "react";
import {
  StyleSheet,
  Text,
  View,
  type TextInstance,
  type TextProps,
} from "react-native";
import { useColors } from "../theme";

type Props = TextProps & { ref?: Ref<TextInstance> };

// All words go through here. On a web page everything inherits color and size,
// but in React Native a Text only inherits from another Text that it is in
export function Words({ style, ...rest }: Props) {
  const { ink } = useColors();
  return (
    <Text
      // The phone's text size also counts here, but only up to where the words still fit
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[{ color: ink, fontSize: 16 }, style]}
    />
  );
}

// The small words above a card or a list
export function Heading({ style, ...rest }: TextProps) {
  const { soft } = useColors();
  return (
    <Words
      role="heading"
      {...rest}
      style={[styles.heading, { color: soft }, style]}
    />
  );
}

type PartsProps = {
  first: string;
  second: string;
  style: TextProps["style"];
};

// Two parts of one line. When there is no room for the second one, it goes to the next line as a whole,
// so there is never a line with only the last word
export function Parts({ first, second, style }: PartsProps) {
  return (
    <View style={styles.parts}>
      <Words style={style}>{first}</Words>
      <Words style={style}>{second}</Words>
    </View>
  );
}

// "next week" becomes "Next week". On the web page, CSS does this with ::first-letter
export function capital(words: string) {
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const styles = StyleSheet.create({
  heading: { fontSize: 14, fontWeight: "600", lineHeight: 22 },
  parts: { flexShrink: 1, flexDirection: "row", flexWrap: "wrap" },
});
