import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { knock } from "../haptics";
import { useColors } from "../theme";

type Props = Omit<PressableProps, "style"> & {
  size: number; // how high it is
  round?: boolean; // only an icon
  strong?: boolean; // the buttons not to miss: check for new mail, send
  style?: StyleProp<ViewStyle>;
};

// Most buttons. Each place only says what is different there
export function Pill(props: Props) {
  const { size, round, strong, style, onPress, ...rest } = props;
  const { pill, accent } = useColors();
  const works = !rest["aria-disabled"] && !rest["aria-busy"];
  return (
    <Pressable
      role="button"
      hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }} // a finger can also hit the space around it
      {...rest}
      style={({ pressed }) => [
        styles.pill,
        { height: size, backgroundColor: strong ? accent : pill },
        round && { width: size },
        style,
        pressed && styles.pressed,
      ]}
      onPress={(event) => {
        if (strong && works) knock();
        onPress?.(event);
      }}
    />
  );
}

const styles = StyleSheet.create({
  pill: {
    flexShrink: 0,
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  pressed: { opacity: 0.6 },
});
