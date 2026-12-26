import type { Kind } from "../types";
import { Icon } from "./Icon";

const icons = {
  meetup: "calendar",
  deal: "tag",
  subscription: "card",
  other: "mail",
  own: "pencil",
} as const;

// The small colored square that shows what kind of email it is. style.css picks the color by data-category
export function Tile({ category }: { category: Kind }) {
  return (
    <span className="tile" data-category={category}>
      <Icon name={icons[category]} />
    </span>
  );
}
