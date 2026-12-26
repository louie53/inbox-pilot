import { useEffect } from "react";
import { Animated, Easing, useAnimatedValue } from "react-native";

type Options = {
  duration?: number; // in ms
  easing?: (time: number) => number; // how the speed changes on the way
  pushes?: boolean; // moves the things around it, like a height
  onThere?: () => void;
};

// A number that glides to its new value, instead of jumping to it
export function useGlide(to: number, options: Options = {}) {
  const {
    duration = 250,
    easing = Easing.out(Easing.cubic),
    pushes = false,
    onThere,
  } = options;
  const value = useAnimatedValue(to);

  useEffect(() => {
    Animated.timing(value, {
      toValue: to,
      duration,
      easing,
      useNativeDriver: !pushes, // runs outside of JavaScript, so it stays smooth. Not possible for a height
    }).start(({ finished }) => {
      if (finished) onThere?.(); // not when it has to turn around halfway
    });
  }, [to]);

  return value;
}
