import { useEffect, useRef, useState } from "react";
import { Keyboard, Platform } from "react-native";

// An iPhone tells it just before the keyboard starts to move, Android a bit after
const [SHOWS, HIDES] =
  Platform.OS === "ios"
    ? (["keyboardWillShow", "keyboardWillHide"] as const)
    : (["keyboardDidShow", "keyboardDidHide"] as const);

// Where the keyboard starts, counted from the top of the page, or null while it is closed
export function useKeyboard(pageHeight: number) {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const listeners = [
      Keyboard.addListener(SHOWS, ({ endCoordinates }) =>
        setKeyboardTop(endCoordinates.screenY),
      ),
      Keyboard.addListener(HIDES, () => setKeyboardTop(null)),
    ];
    return () => listeners.forEach((listener) => listener.remove());
  }, []);

  // Call this when it does not have to open any more. If it is open, HIDES tells when it goes
  function forgetKeyboard() {
    clearTimeout(timer.current);
    if (!Keyboard.isVisible()) setKeyboardTop(null);
  }

  // And this when it is about to open. Android tells it too late to go up together with it.
  // So start with a guess: most keyboards take a bit more than a third of the screen
  function expectKeyboard() {
    setKeyboardTop((top) => top ?? pageHeight * 0.63);
    clearTimeout(timer.current);
    timer.current = setTimeout(forgetKeyboard, 1000); // none came? Maybe a real one is connected
  }

  return { keyboardTop, expectKeyboard, forgetKeyboard };
}
