import { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, PanResponder, useAnimatedValue } from "react-native";
import { tick } from "./haptics";

type Options = {
  page: number;
  first?: number; // you cannot go back further than this page
  width: number; // of one page
  onPage: (page: number) => void;
};

// For pages that are next to each other, like the months. Every page has its own place in one long row, and
// `across` moves the row until the right page shows. It glides there, and follows your finger when you swipe
export function useTurn({ page, first, width, onPage }: Options) {
  const start = useRef(page).current; // this page is at 0, so it is also right before we know the width
  const placeOf = (page: number) => (page - start) * width;

  const across = useAnimatedValue(0);
  const last = useRef(page); // the page before this one
  const swiped = useRef(false);

  const glideTo = (page: number) =>
    Animated.timing(across, {
      toValue: -placeOf(page),
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true, // runs outside of JavaScript, so it stays smooth
    }).start();

  useEffect(() => {
    // Only the pages next to this one are drawn. So it always comes from there, also if you were further away
    const step = Math.sign(page - last.current);
    last.current = page;
    if (swiped.current) {
      swiped.current = false; // it is on its way already
    } else {
      across.setValue(-placeOf(page - step));
      glideTo(page);
    }
  }, [page, width]);

  const swipe = useMemo(() => {
    const canTurn = (dx: number) => dx < 0 || page !== first;
    return PanResponder.create({
      // Less than 8 is a tap, and up or down is for scrolling
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.5,
      onPanResponderTerminationRequest: () => false, // the list around it does not take over
      onPanResponderMove: (_, { dx }) =>
        across.setValue(-placeOf(page) + (canTurn(dx) ? dx : dx / 4)),
      onPanResponderRelease: (_, { dx, vx }) => {
        const far = dx + vx * 100; // a quick finger does not have to go as far
        if (Math.abs(far) < width / 5 || !canTurn(far)) return glideTo(page);
        const next = page - Math.sign(far);
        swiped.current = true;
        tick();
        glideTo(next);
        onPage(next);
      },
      onPanResponderTerminate: () => glideTo(page),
    }).panHandlers;
  }, [page, width]);

  return { across, placeOf, swipe };
}
