import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import InfoPanel, { GLYPH_SLIDE_MS, PANEL_FADE_MS } from '@/components/InfoPanel';
import TransitionClip from '@/components/TransitionClip';
import type { GalleryItem, ThemedVideo } from '@/data/types';
import { EASE_OUT } from '@/lib/motion';
import { createSignal } from '@/lib/signal';
import { preloadVideo } from '@/lib/video-cache';
import { getViewerLayout } from '@/lib/viewer-layout';

const SWIPE_MS = 270;
// Near-linear with the faintest hint of easing.
const SWIPE_EASE = 'cubic-bezier(0.45, 0.5, 0.55, 0.5)';
/** How long a finished clip keeps covering the image, so the swap underneath is never seen. */
const CLIP_HOLD_MS = 100;
const NO_TRANSFORM = 'translate3d(0, 0, 0)';

interface ImageViewerProps {
  item: GalleryItem;
  isDarkMode: boolean;
  /** The theme can't change while a clip plays, because clips are made for one background. */
  onLockTheme: (locked: boolean) => void;
}

export interface ImageViewerHandle {
  getImageEl: () => HTMLImageElement | null;
  /** Goes back to the first variation and hides the info. Resolves when the image is ready to fly back. */
  prepareForReturnToThumbnail: () => Promise<void>;
}

/** A clip playing exactly on top of the image, and the variation to show when it ends. */
interface Clip {
  src: string;
  top: number;
  height: number;
  nextVariation: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Shows one item. Clicking the image moves to the next variation, with a video clip
 * if the item has one for that step and a sideways swipe otherwise.
 */
const ImageViewer = forwardRef<ImageViewerHandle, ImageViewerProps>(({ item, isDarkMode, onLockTheme }, ref) => {
  const [variation, setVariation] = useState(0);
  /** The variation swiping in. */
  const [incoming, setIncoming] = useState<number | null>(null);
  const [clip, setClip] = useState<Clip | null>(null);
  const [glyphPosition, setGlyphPosition] = useState<{ plusY: number; minusY: number } | null>(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  const [swipeDone] = useState(createSignal);
  const [clipDone] = useState(createSignal);

  const imageRef = useRef<HTMLImageElement>(null);
  const incomingImageRef = useRef<HTMLImageElement>(null);
  const layoutTransformRef = useRef(NO_TRANSFORM);
  // Mirrors of state for async code, which would otherwise see stale values.
  const variationRef = useRef(variation);
  const incomingRef = useRef(incoming);
  const panelVisibleRef = useRef(panelVisible);
  const panelExitingRef = useRef(false);
  /** A clip is loading or playing. */
  const clipBusyRef = useRef(false);
  const clipPlayingRef = useRef(false);
  /** Set once the viewer starts closing. */
  const closingRef = useRef<Promise<void> | null>(null);

  const infoRows = useMemo(
    () =>
      item.description
        .split('\n')
        .map((row) => row.trim())
        .filter(Boolean),
    [item],
  );

  useEffect(() => {
    variationRef.current = variation;
    incomingRef.current = incoming;
    panelVisibleRef.current = panelVisible;
    if (incoming === null) swipeDone.fire();
  }, [variation, incoming, panelVisible, swipeDone]);

  // Moves and scales the image to make room for the info rows, and places the plus/minus.
  useLayoutEffect(() => {
    let cancelled = false;

    const measure = () => {
      const image = incomingImageRef.current ?? imageRef.current;
      if (!image || cancelled || panelExitingRef.current || incomingRef.current !== null) return;

      // Positions are only meaningful once the image has stopped moving.
      const animations = image.getAnimations();
      if (animations.length > 0) {
        void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
          if (!cancelled) requestAnimationFrame(measure);
        });
        return;
      }

      // Measure without the current layout transform, then put it back so the
      // next transition starts from what is on screen instead of jumping.
      const { transform, transition } = image.style;
      image.style.transition = 'none';
      image.style.transform = NO_TRANSFORM;
      const rect = image.getBoundingClientRect();
      if (rect.height === 0) {
        image.style.transform = transform;
        image.style.transition = transition;
        return;
      }
      image.style.transform = transform || NO_TRANSFORM;
      void image.offsetWidth;

      const layout = getViewerLayout(rect, infoRows.length, expanded);
      layoutTransformRef.current = layout.transform;
      image.style.transformOrigin = '50% 0%';
      setGlyphPosition({ plusY: layout.plusY, minusY: layout.minusY });

      requestAnimationFrame(() => {
        if (cancelled) return;
        image.style.transition = `transform ${GLYPH_SLIDE_MS}ms ${EASE_OUT}`;
        image.style.transform = layout.transform;
        if (!panelExitingRef.current) setPanelVisible(true);
      });
    };

    const frame = requestAnimationFrame(measure);
    const image = incomingImageRef.current ?? imageRef.current;
    window.addEventListener('resize', measure);
    image?.addEventListener('load', measure);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      image?.removeEventListener('load', measure);
    };
  }, [variation, infoRows, expanded]);

  // Swipe: the current image leaves to the right while the next one enters from the left.
  useLayoutEffect(() => {
    const current = imageRef.current;
    const next = incomingImageRef.current;
    if (incoming === null || !current || !next) return;

    const layout = layoutTransformRef.current;
    const place = (image: HTMLImageElement, x: number, transition: string) => {
      image.style.transition = transition;
      image.style.transform = `translateX(${x}px) ${layout}`;
    };

    next.style.transformOrigin = '50% 0%';
    next.style.transition = 'none';
    next.style.transform = layout;
    void next.offsetWidth;

    const exitX = window.innerWidth - current.getBoundingClientRect().left;
    const startX = -next.getBoundingClientRect().right;
    place(current, 0, 'none');
    place(next, startX, 'none');

    const frame = requestAnimationFrame(() => {
      const transition = `transform ${SWIPE_MS}ms ${SWIPE_EASE}`;
      place(current, exitX, transition);
      place(next, 0, transition);
    });

    const timer = window.setTimeout(() => {
      [current, next].forEach((image) => {
        image.style.transition = 'none';
        image.style.transform = layoutTransformRef.current;
      });
      setVariation(incoming);
      setIncoming(null);
    }, SWIPE_MS);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [incoming]);

  // Never leave the theme locked behind.
  useEffect(() => () => onLockTheme(false), [onLockTheme]);

  /**
   * Plays `video` over the image and resolves when the next variation is showing.
   * Does nothing if `isCancelled` says so once the video has loaded.
   */
  const playClip = async (
    video: ThemedVideo,
    image: HTMLImageElement,
    nextVariation: number,
    isCancelled: () => boolean,
  ) => {
    clipBusyRef.current = true;
    const { top, height } = image.getBoundingClientRect();
    const src = await preloadVideo(isDarkMode ? video.dark : video.light);
    if (!isCancelled()) {
      clipPlayingRef.current = true;
      onLockTheme(true);
      const done = clipDone.wait();
      setClip({ src, top, height, nextVariation });
      await done;
    }
    clipBusyRef.current = false;
  };

  const handleClipDone = async () => {
    if (!clip) return;
    // Swap the image while the clip's last frame still covers it. Safari keeps
    // painting the old image until the new one is decoded, which showed as a flicker.
    flushSync(() => setVariation(clip.nextVariation));
    await imageRef.current?.decode().catch(() => undefined);
    await wait(CLIP_HOLD_MS);

    setClip(null);
    onLockTheme(false);
    clipPlayingRef.current = false;
    clipDone.fire();
  };

  const showNextVariation = () => {
    if (incoming !== null || clipBusyRef.current || closingRef.current) return;
    const next = (variation + 1) % item.variations.length;
    const video = item.transitionVideos?.[variation];
    if (video && imageRef.current) {
      void playClip(video, imageRef.current, next, () => closingRef.current !== null || !imageRef.current);
    } else {
      setIncoming(next);
    }
  };

  const hidePanel = () => {
    if (expanded) {
      // Just fade everything out — no slide choreography on return.
      setFadingOut(true);
      return wait(PANEL_FADE_MS);
    }
    if (!panelVisibleRef.current) return Promise.resolve();
    panelExitingRef.current = true;
    setPanelVisible(false);
    return wait(GLYPH_SLIDE_MS);
  };

  const returnToFirstVariation = async () => {
    if (variationRef.current === 0) return;
    const video = item.resetTransitionVideos?.[variationRef.current];
    if (video && imageRef.current) {
      await playClip(video, imageRef.current, 0, () => !imageRef.current);
    } else {
      const done = swipeDone.wait();
      setIncoming(0);
      await done;
    }
  };

  useImperativeHandle(ref, () => ({
    getImageEl: () => incomingImageRef.current ?? imageRef.current,
    prepareForReturnToThumbnail: () => {
      const prepare = async () => {
        if (incomingRef.current !== null) await swipeDone.wait();
        // Let a running clip finish first: cutting it off would make the image jump.
        const clipFinished = clipPlayingRef.current ? clipDone.wait() : Promise.resolve();
        await Promise.all([hidePanel(), clipFinished.then(returnToFirstVariation)]);
      };
      closingRef.current ??= prepare();
      return closingRef.current;
    },
  }));

  const maxSize = item.compactMd
    ? 'md:max-w-[40vw] md:max-h-[32vh] lg:max-w-[24vw] lg:max-h-[24vh]'
    : 'md:max-w-[calc(100vw-120px)] lg:max-w-[80vw]';
  const imageClass = `max-w-[calc(100vw-96px)] max-h-[80vh] ${maxSize} object-contain cursor-pointer`;

  return (
    <div className="text-foreground font-mono min-h-screen flex items-center justify-center p-8">
      <div
        className={`relative flex items-center justify-center w-full max-w-[calc(100vw-96px)] ${maxSize} h-full max-h-[80vh]`}
      >
        <img
          ref={imageRef}
          src={item.variations[variation]}
          alt={`Variation ${variation + 1}`}
          decoding="sync"
          className={imageClass}
          style={{ transition: incoming === null ? 'none' : undefined }}
          onClick={showNextVariation}
        />
        {incoming !== null && (
          <img
            ref={incomingImageRef}
            src={item.variations[incoming]}
            alt={`Variation ${incoming + 1}`}
            decoding="sync"
            className={`absolute inset-0 m-auto ${imageClass}`}
          />
        )}
      </div>

      {clip && (
        <TransitionClip
          key={clip.nextVariation}
          src={clip.src}
          top={clip.top}
          height={clip.height}
          onDone={() => void handleClipDone()}
        />
      )}

      {/* Keep every variation loaded off-screen so swipes never wait on the network */}
      <div aria-hidden className="pointer-events-none absolute -left-[9999px] top-0 w-px h-px overflow-hidden opacity-0">
        {item.variations.map((src, i) => (
          <img key={i} src={src} alt="" decoding="async" />
        ))}
      </div>

      {glyphPosition && (
        <InfoPanel
          rows={infoRows}
          plusY={glyphPosition.plusY}
          minusY={glyphPosition.minusY}
          visible={panelVisible}
          expanded={expanded}
          fadingOut={fadingOut}
          onExpandedChange={setExpanded}
        />
      )}
    </div>
  );
});

ImageViewer.displayName = 'ImageViewer';

export default ImageViewer;
