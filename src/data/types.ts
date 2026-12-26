export interface ThemedVideo {
  light: string;
  dark: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  /** Image shown in the gallery list. */
  main: string;
  /** Images cycled through in the viewer. The first one must be `main`. */
  variations: string[];
  /** One info row per line. */
  description: string;
  /** Shows the item smaller on tablet and desktop. */
  compactMd?: boolean;
  /** Clip at index i plays from variation i to the next one. */
  transitionVideos?: ThemedVideo[];
  /** Clip at index i plays from variation i back to variation 0. Index 0 is never used. */
  resetTransitionVideos?: ThemedVideo[];
}
