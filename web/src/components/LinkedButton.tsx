import type { ComponentProps } from "react";

// Buttons about the same email light up together, wherever they are on the page.
// App keeps the list of lit emails. Each button tells App when it is pointed at.
export type Linked = {
  lit: string[]; // ids of the emails that are lit up
  onPoint: (ids: string[]) => void;
};

type Props = Linked & ComponentProps<"button"> & { ids: string[] }; // ids: the emails this button is about

export function LinkedButton({ ids, lit, onPoint, className, ...rest }: Props) {
  const isLit = ids.some((id) => lit.includes(id));
  return (
    <button
      type="button"
      className={isLit ? `${className} lit` : className}
      onPointerEnter={(event) => {
        // A finger does not hover. Without this check a tapped button would stay lit
        if (event.pointerType === "mouse") onPoint(ids);
      }}
      onPointerLeave={() => onPoint([])}
      onFocus={(event) => {
        // Only for the Tab key. After a click the mouse is already here
        if (event.currentTarget.matches(":focus-visible")) onPoint(ids);
      }}
      onBlur={() => onPoint([])}
      {...rest}
    />
  );
}
