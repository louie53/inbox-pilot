import { useEffect, useEffectEvent } from "react";
import { AppState } from "react-native";

// Runs when you come back from another app. A web page is loaded again and again,
// but a phone keeps an app open for days. So what it shows can be from yesterday
export function useReturn(onReturn: () => void) {
  const returned = useEffectEvent(onReturn);

  useEffect(() => {
    let away = false;
    const listener = AppState.addEventListener("change", (state) => {
      // An iPhone also says "inactive", when you only pull down the notifications. That is not away
      if (state === "background") away = true;
      if (state !== "active" || !away) return;
      away = false;
      returned();
    });
    return () => listener.remove();
  }, []);
}
