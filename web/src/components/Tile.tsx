import type { Category } from "../types";
import { Icon } from "./Icon";

const icons = {
  meetup: "calendar",
  deal: "tag",
  subscription: "card",
  other: "mail",
} as const;

// The small colored square that shows what kind of email it is. style.css picks the color by data-category
export function Tile({ category }: { category: Category }) {
  return (
    <span className="tile" data-category={category}>
      <Icon name={icons[category]} />
    </span>
  );
}
