import { useCallback, useEffect, useRef, useState } from 'react';

export type Page = 'featured' | 'archive' | 'about';

export const PAGE_SLIDE_MS = 600;

interface OutgoingPage {
  page: Page;
  /** Scroll position the page had when it was left. */
  scrollY: number;
  /** How far both pages travel: the screen height, or further if an image hangs below it. */
  distance: number;
}

/** Bottom edge of the lowest image crossing the bottom of the screen, so it is never cut off mid-slide. */
const getSlideDistance = () => {
  const screenHeight = window.innerHeight;
  let distance = screenHeight;
  document.querySelectorAll('img').forEach((img) => {
    const { top, bottom } = img.getBoundingClientRect();
    if (top < screenHeight) distance = Math.max(distance, bottom);
  });
  return distance;
};

/** Slides the current page up and out while the next one follows from below. */
export const usePageTransition = (initialPage: Page) => {
  const [page, setPage] = useState(initialPage);
  const [outgoing, setOutgoing] = useState<OutgoingPage | null>(null);
  /** False for the first frame, while the new page waits below the screen. */
  const [sliding, setSliding] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const goToPage = useCallback(
    (next: Page) => {
      if (next === page || outgoing) return;

      setOutgoing({ page, scrollY: window.scrollY, distance: getSlideDistance() });
      window.scrollTo(0, 0);
      setPage(next);
      setSliding(false);

      // Two frames: the start position has to be painted before the slide begins.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSliding(true));
      });
      timerRef.current = window.setTimeout(() => setOutgoing(null), PAGE_SLIDE_MS);
    },
    [page, outgoing],
  );

  return { page, outgoing, sliding, goToPage };
};
