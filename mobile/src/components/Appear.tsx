import { useEffect, type ReactNode } from "react";
import {
  Animated,
  Easing,
  useAnimatedValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type Props = {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

// Fades in when it comes on the page. For React, something with another `key` is a new thing,
// so give it the words as a key when it has to fade in again with other words
export function Appear({ style, children }: Props) {
  const shown = useAnimatedValue(0);

  useEffect(() => {
    Animated.timing(shown, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic), // fast at the start, so the page is never empty for a moment
      useNativeDriver: true, // runs outside of JavaScript, so it stays smooth
    }).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity: shown }]}>
      {children}
    </Animated.View>
  );
}
