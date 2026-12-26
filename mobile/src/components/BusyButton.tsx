import { ActivityIndicator } from "react-native";
import { useColors } from "../theme";
import { Pill } from "./Pill";
import { Words } from "./Words";

type Props = {
  words: string;
  size: number;
  busy?: boolean; // it spins, and says so to a screen reader
  onPress: () => void;
};

// A strong button for something that can take a while
export function BusyButton({ words, size, busy = false, onPress }: Props) {
  const { onAccent } = useColors();
  return (
    <Pill
      size={size}
      strong
      style={{ paddingHorizontal: 15, borderRadius: size / 2 }}
      aria-busy={busy}
      onPress={onPress}
    >
      {busy && <ActivityIndicator size="small" color={onAccent} />}
      <Words
        style={{
          color: onAccent,
          fontSize: size > 50 ? 17 : 14,
          fontWeight: "600",
        }}
      >
        {words}
      </Words>
    </Pill>
  );
}
