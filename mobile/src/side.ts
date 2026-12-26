import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// The space at the left and right of everything.
// A phone on its side has its camera there, a tablet has room to spare: the words get at most 680 wide
export function useSide() {
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  return Math.max(width * 0.06, left, right, width / 2 - 340);
}
