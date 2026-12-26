import { useEffect } from "react";
import { Animated, Easing, useAnimatedValue } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useColors } from "../theme";

const LINE = 4;

type Props = {
  size: number;
  far: number; // from 0 to 1. Then it is a whole circle
};

// It goes round all the time, so you see that it is busy. And its line gets longer, so you see how far it is
export function Ring({ size, far }: Props) {
  const turned = useAnimatedValue(0);
  const colors = useColors();
  const busy = far < 1;

  useEffect(() => {
    if (!busy) return;
    const turning = Animated.loop(
      Animated.timing(turned, {
        toValue: 1,
        duration: 1600,
        easing: Easing.linear,
        useNativeDriver: true, // runs outside of JavaScript, so it stays smooth
      }),
    );
    turning.start();
    return () => turning.stop();
  }, [busy]);

  const rotate = turned.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const circle = {
    cx: size / 2,
    cy: size / 2,
    r: (size - LINE) / 2,
    fill: "none",
    strokeWidth: LINE,
  };
  const round = 2 * Math.PI * circle.r;
  const line = round * Math.max(far, 0.12); // at the start there is already something to see

  return (
    <Animated.View
      accessible // a screen reader says how far it is
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(far * 100)}
      style={{ transform: [{ rotate }] }}
    >
      <Svg width={size} height={size}>
        <Circle {...circle} stroke={colors.bubble} />
        <Circle
          {...circle}
          stroke={colors.accent}
          strokeLinecap="round"
          strokeDasharray={[line, round]} // so much line, and then nothing
        />
      </Svg>
    </Animated.View>
  );
}
