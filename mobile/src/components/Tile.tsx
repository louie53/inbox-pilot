import { View } from "react-native";
import type { Kind } from "@web/types";
import { useColors } from "../theme";
import { Icon } from "./Icon";
import { Words } from "./Words";

const icons = {
  meetup: "calendar",
  deal: "tag",
  subscription: "card",
  other: "mail",
  own: "pencil",
  ask: "chat",
} as const;

type Props = {
  category: Kind | "ask";
  size: number;
  letter?: string; // in place of the icon
};

// The small colored square that shows what kind of email it is
export function Tile({ category, size, letter }: Props) {
  const colors = useColors();
  const color = colors[`${category}Kind`];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors[`${category}Tile`],
      }}
    >
      {letter ? (
        <Words
          allowFontScaling={false} // the square does not get bigger either
          style={{ color, fontSize: size * 0.45, fontWeight: "600" }}
        >
          {letter}
        </Words>
      ) : (
        <Icon name={icons[category]} size={size * 0.54} color={color} />
      )}
    </View>
  );
}
