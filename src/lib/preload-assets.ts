import { ARCHIVE_ITEMS } from '@/data/archive-items';
import { preloadImage } from '@/lib/preload-image';
import { preloadVideos } from '@/lib/video-cache';

// In priority order: forward clips first, each in both themes.
const VIDEOS = [
  ...new Set(
    ARCHIVE_ITEMS.flatMap((item) => [...(item.transitionVideos ?? []), ...(item.resetTransitionVideos ?? [])]).flatMap(
      ({ dark, light }) => [dark, light],
    ),
  ),
];

/** Loads images and clips up front, so nothing downloads or decodes mid-animation. */
export const preloadAssets = () => {
  new Set(ARCHIVE_ITEMS.flatMap((item) => item.variations)).forEach((src) => void preloadImage(src));

  const loadVideos = () => void preloadVideos(VIDEOS);
  // Safari has no requestIdleCallback.
  if ('requestIdleCallback' in window) window.requestIdleCallback(loadVideos);
  else setTimeout(loadVideos, 300);
};
