import type { HostInstance, ScrollViewInstance } from "react-native";

const SPACE = 30; // between it and the edge of the list

// Scrolls down just far enough to show this part of the list. A browser has scrollIntoView for this
export function scrollToShow(
  part: HostInstance | null,
  list: ScrollViewInstance | null,
) {
  const content = list?.getInnerViewRef();
  if (!part || !list || !content) return;

  // Where they are on the screen right now
  const { top, bottom } = part.getBoundingClientRect();
  const view = list.getBoundingClientRect();
  const scrolled = view.top - content.getBoundingClientRect().top;

  const untilEndShows = bottom + SPACE - view.bottom;
  const untilStartIsGone = top - SPACE - view.top;
  const distance = Math.min(untilEndShows, untilStartIsGone);
  if (distance > 0) list.scrollTo({ y: scrolled + distance });
}
