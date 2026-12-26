import { Pressable, StyleSheet, View } from "react-native";
import { tick } from "../haptics";
import { useColors } from "../theme";
import { Words } from "./Words";

type Props<Value extends string> = {
  label: string;
  options: [Value, string][]; // each one with its words
  picked: Value;
  onPick: (value: Value) => void;
};

// A few choices next to each other. One of them is picked
export function Segments<Value extends string>(props: Props<Value>) {
  const { label, options, picked, onPick } = props;
  const colors = useColors();
  return (
    <View
      role="radiogroup"
      aria-label={label}
      style={[styles.all, { backgroundColor: colors.pill }]}
    >
      {options.map(([value, words]) => {
        const isPicked = value === picked;
        return (
          <Pressable
            key={value}
            role="radio"
            aria-checked={isPicked}
            hitSlop={{ top: 6, bottom: 6 }}
            style={[styles.one, isPicked && { backgroundColor: colors.ink }]}
            onPress={() => {
              if (isPicked) return;
              tick();
              onPick(value);
            }}
          >
            <Words
              style={[
                styles.words,
                { color: isPicked ? colors.paper : colors.hint },
              ]}
            >
              {words}
            </Words>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  all: {
    maxWidth: "100%",
    padding: 2,
    borderRadius: 18,
    flexDirection: "row",
    flexWrap: "wrap", // on a small phone with big words
  },
  one: {
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 16,
    justifyContent: "center",
  },
  words: { fontSize: 13, fontWeight: "500" },
});
