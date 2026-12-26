import { StyleSheet, View } from "react-native";
import { useColors } from "../theme";

// Put after a list: its end fades into the page, to show that there is more
export function Fade() {
  const { fade } = useColors();
  return <View style={[styles.fade, { backgroundImage: fade }]} />;
}

const styles = StyleSheet.create({
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 18,
    pointerEvents: "none", // touches go through it, to the list
  },
});
