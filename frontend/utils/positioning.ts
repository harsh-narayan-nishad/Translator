import type { PopupPosition } from "@/types/translation";
import {
  POPUP_WIDTH,
  POPUP_EST_HEIGHT,
  VIEWPORT_MARGIN,
  SELECTION_OFFSET,
} from "@/utils/constants";

/**
 * Compute where the popup should render given the selection's bounding
 * rect, preferring "below and centered on the selection", but flipping
 * above / clamping horizontally whenever that would push the popup off
 * screen. All coordinates are viewport-relative (position: fixed).
 */
export function computePopupPosition(rect: DOMRect): PopupPosition {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  // Horizontal: center the popup on the selection, then clamp to viewport.
  let left = rect.left + rect.width / 2 - POPUP_WIDTH / 2;
  left = Math.max(
    VIEWPORT_MARGIN,
    Math.min(left, viewportWidth - POPUP_WIDTH - VIEWPORT_MARGIN)
  );

  // Vertical: prefer below the selection; flip above if it wouldn't fit.
  const spaceBelow = viewportHeight - rect.bottom;
  const spaceAbove = rect.top;

  let top: number;
  if (spaceBelow >= POPUP_EST_HEIGHT + SELECTION_OFFSET || spaceBelow >= spaceAbove) {
    top = rect.bottom + SELECTION_OFFSET;
    // Clamp so it never runs off the bottom edge.
    top = Math.min(top, viewportHeight - POPUP_EST_HEIGHT - VIEWPORT_MARGIN);
  } else {
    top = rect.top - POPUP_EST_HEIGHT - SELECTION_OFFSET;
  }
  top = Math.max(VIEWPORT_MARGIN, top);

  return { top, left };
}
