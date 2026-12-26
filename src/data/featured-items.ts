// Not shown on the site yet: the FEATURED page displays the clock for now.
// Nothing imports this file, so visitors don't download any of it. To show the
// items, render <Gallery items={FEATURED_ITEMS} /> and include them in
// src/lib/preload-assets.ts.
import gallery1 from '@/assets/gallery-1.jpg';
import gallery2 from '@/assets/gallery-2.jpg';
import gallery3 from '@/assets/gallery-3.jpg';
import gallery4 from '@/assets/gallery-4.jpg';
import gallery5 from '@/assets/gallery-5.jpg';
import type { GalleryItem, ThemedVideo } from './types';

/** Placeholder clips look the same in both themes. */
const sameInBothThemes = (src: string): ThemedVideo => ({ light: src, dark: src });

const TRANSITIONS = [
  '/transitions/placeholder1.mp4',
  '/transitions/placeholder2.mp4',
  '/transitions/placeholder3.mp4',
  '/transitions/placeholder4.mp4',
].map(sameInBothThemes);

const RESET_TRANSITIONS = [
  '/transitions/reset1.mp4',
  '/transitions/reset1.mp4',
  '/transitions/reset2.mp4',
  '/transitions/reset3.mp4',
].map(sameInBothThemes);

export const FEATURED_ITEMS: GalleryItem[] = [
  {
    id: 1,
    title: 'ZIP H∞DIE',
    main: gallery2,
    variations: [gallery2, gallery3, gallery4, gallery5],
    description: 'ZIP H∞DIE\nCOTTON FRENCH TERRY\nSEAMLESS',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
  {
    id: 2,
    title: 'SHIRT',
    main: gallery3,
    variations: [gallery3, gallery4, gallery5, gallery1],
    description: 'SHIRT\nCOTTON KNIT\nSEAMLESS\n“WET GRAVEL”',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
  {
    id: 3,
    title: 'DENIM PANT',
    main: gallery4,
    variations: [gallery4, gallery5, gallery1, gallery2],
    description: 'DENIM PANT\nSEAMLESS WRAP AROUND\nELASTIC WAIST\nYES, BACK ZIP',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
  {
    id: 4,
    title: 'SHIRT',
    main: gallery5,
    variations: [gallery5, gallery1, gallery2, gallery3],
    description: 'SHIRT\nCOTTON\nSEAMLESS\n“STEEL WOOL”',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
  {
    id: 5,
    title: 'PANT',
    main: gallery1,
    variations: [gallery1, gallery2, gallery3, gallery4],
    description: 'PANT\nCOTTON CANVAS\nSEAMLESS WRAP AROUND\nDRAWSTRING WAIST\n“STEEL WOOL”',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
  {
    id: 6,
    title: 'BOOT',
    main: gallery2,
    variations: [gallery2, gallery3, gallery4, gallery5],
    description: 'BOOT\nTO BE CRAFTED\n(NOT CONCRETE YET)',
    transitionVideos: TRANSITIONS,
    resetTransitionVideos: RESET_TRANSITIONS,
  },
];
