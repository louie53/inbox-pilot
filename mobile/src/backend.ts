import Constants from "expo-constants";
import { deleteItemAsync, getItem, setItem } from "expo-secure-store";
import { useEffect, useState } from "react";
import { Linking } from "react-native";
import { connect, disconnect } from "@web/api";

// The key of the backend comes from a QR code: run `npm run connect` on your computer and scan it with Expo Go.
// It must never be in our code, because Metro gives that to everyone on the Wi-Fi who asks for it.
// So the app keeps it in the place that the phone has for passwords
const KEY = "backend-key";

// The backend is on the same computer as Metro, and the app knows where that is, because it came from there.
// Later, when people install the app: the address of the server
const computer = Constants.expoConfig?.hostUri?.split(":")[0];
const BACKEND = `http://${computer}:8000`;

// The key from last time. This runs before any page asks for data
const saved = getItem(KEY);
if (saved) connect(BACKEND, saved);

// The key in exp://192.168.1.5:8081/--/connect?key=..., or null if it is another link.
// The link does not say where the backend is. Or a link from somebody else could send your key to their computer
function keyIn(link: string | null | undefined) {
  if (!link?.includes("/--/connect?")) return null;
  return new URL(link).searchParams.get("key");
}

// A number that changes when you scan the code. From then on there are other emails, so everything has to start again
export function useConnection() {
  const [connection, setConnection] = useState(0);

  useEffect(() => {
    function take(link: string | null | undefined) {
      const key = keyIn(link);
      if (!key || key === getItem(KEY)) return;
      setItem(KEY, key);
      connect(BACKEND, key);
      setConnection((connection) => connection + 1);
    }

    Linking.getInitialURL().then(take); // the link that opened the app
    const links = Linking.addEventListener("url", ({ url }) => take(url)); // or the app was already open
    return () => links.remove();
  }, []);

  return connection;
}

// After this the phone gets nothing from the backend any more. To come back, scan the code again
export async function forgetKey() {
  await deleteItemAsync(KEY);
  disconnect();
}
