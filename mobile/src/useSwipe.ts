import { useEffect, useRef } from "react";
import {
  Animated,
  PanResponder,
  useAnimatedValue,
  type PanResponderGestureState,
} from "react-native";

// How far and how fast the finger pushes it back to where it came from
const pushed = {
  bottom: ({ dx, dy, vy }: PanResponderGestureState) => ({
    far: dy,
    fast: vy,
    across: Math.abs(dx),
  }),
  left: ({ dx, dy, vx }: PanResponderGestureState) => ({
    far: -dx,
    fast: -vx,
    across: Math.abs(dy),
  }),
};

// For what comes in over the page: it glides to its place, and follows the finger when you push it back.
// `place` goes on the thing itself, `swipe` on the part you can push
export function useSwipe(from: "bottom" | "left", onClose: () => void) {
  const push = pushed[from];
  const side = from === "bottom" ? 1 : -1; // down is more than 0, left is less
  const away = useAnimatedValue(70 * side); // how far it is from its place

  const comeIn = () =>
    Animated.spring(away, {
      toValue: 0,
      bounciness: 0,
      useNativeDriver: true, // runs outside of JavaScript, so it stays smooth
    }).start();
  useEffect(comeIn, []);

  const swipe = useRef(
    PanResponder.create({
      // Less than 5 is a tap, and the other way is for scrolling a list
      onMoveShouldSetPanResponder: (_, finger) => {
        const { far, across } = push(finger);
        return far > 5 && far > across;
      },
      onPanResponderMove: (_, finger) =>
        away.setValue(Math.max(0, push(finger).far) * side),
      onPanResponderRelease: (_, finger) => {
        const { far, fast } = push(finger);
        if (far > 100 || fast > 0.5) onClose();
        else comeIn();
      },
      onPanResponderTerminate: comeIn,
    }),
  ).current.panHandlers;

  const place = {
    transform: [
      from === "bottom" ? { translateY: away } : { translateX: away },
    ],
  };
  return { place, swipe };
}
