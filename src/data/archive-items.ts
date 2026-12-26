import grills1 from '@/assets/archive-grills-1.png';
import grills2 from '@/assets/archive-grills-2.png';
import darkTransition1 from '@/assets/transitions/darktrans1.mp4';
import darkTransition2 from '@/assets/transitions/darktrans2.mp4';
import lightTransition1 from '@/assets/transitions/lighttrans1.mp4';
import lightTransition2 from '@/assets/transitions/lighttrans2.mp4';
import type { GalleryItem, ThemedVideo } from './types';

const TRANSITION_1: ThemedVideo = { light: lightTransition1, dark: darkTransition1 };
const TRANSITION_2: ThemedVideo = { light: lightTransition2, dark: darkTransition2 };

export const ARCHIVE_ITEMS: GalleryItem[] = [
  {
    id: 101,
    title: 'YE TEETH REPLICA',
    main: grills1,
    variations: [grills1, grills2],
    description:
      'YE TEETH REPLICA\nSLS 3D PRINTED\n316L STAINLESS STEEL\nMADE TO EXPERIMENT WITH SLS\n1:1 CUSTOM FIT',
    compactMd: true,
    transitionVideos: [TRANSITION_1, TRANSITION_2],
    resetTransitionVideos: [TRANSITION_2, TRANSITION_2],
  },
];
