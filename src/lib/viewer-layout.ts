export const ROW_GAP = 26;
/** Distance from the image's bottom edge to the minus glyph. */
const MINUS_OFFSET = 21;
const BOTTOM_MARGIN = 26;
/** On mobile the image may move up to this far from the top before it shrinks. */
const MOBILE_TOP_LIMIT = 81;
const MOBILE_BREAKPOINT = 768;
const MIN_SCALE = 0.05;

export interface ViewerLayout {
  transform: string;
  /** Centre of the plus: halfway between the image and the bottom of the screen. */
  plusY: number;
  /** Centre of the minus: just below the image. The info rows hang from here. */
  minusY: number;
}

/** Works out how the image makes room for the info rows. `rect` is its natural position. */
export const getViewerLayout = (rect: DOMRect, rowCount: number, expanded: boolean): ViewerLayout => {
  const lowestBottom = window.innerHeight - BOTTOM_MARGIN - rowCount * ROW_GAP - MINUS_OFFSET;
  const overlap = rect.bottom - lowestBottom;

  let shift = 0;
  let scale = 1;
  if (expanded && overlap > 0) {
    // Mobile: move up first, then shrink if that isn't enough. Desktop: only shrink.
    if (window.innerWidth < MOBILE_BREAKPOINT) {
      shift = Math.min(overlap, Math.max(0, rect.top - MOBILE_TOP_LIMIT));
    }
    if (shift < overlap) {
      scale = Math.max(MIN_SCALE, (lowestBottom - (rect.top - shift)) / rect.height);
    }
  }

  const bottom = rect.top - shift + rect.height * scale;
  return {
    transform: `translate3d(0, ${-shift}px, 0) scale(${scale})`,
    plusY: (bottom + window.innerHeight) / 2,
    minusY: bottom + MINUS_OFFSET,
  };
};
