import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ImageViewer, { type ImageViewerHandle } from '@/components/ImageViewer';
import type { GalleryItem } from '@/data/types';
import { EASE_OUT } from '@/lib/motion';
import { preloadImage } from '@/lib/preload-image';

const FADE_MS = 133;
const FLIP_MS = 300;
/** Show the first image after this long even if it hasn't finished loading. */
const FIRST_IMAGE_TIMEOUT_MS = 1500;

interface GalleryProps {
  items: GalleryItem[];
  isDarkMode: boolean;
  /** This copy is sliding out during a page change. */
  isExiting: boolean;
  onInspectChange: (inspecting: boolean) => void;
  /** Receives a function that closes the open item, or null when none is open. */
  onCloseHandlerChange: (close: (() => void) | null) => void;
  onLockTheme: (locked: boolean) => void;
}

const clearImageAnimation = (el: HTMLElement) => {
  el.getAnimations().forEach((animation) => animation.cancel());
  el.style.transform = '';
  el.style.transformOrigin = '';
  el.style.opacity = '';
};

/** Moves `el` from `from` to where it sits now (`to`), scaling along the way. */
const flip = (el: HTMLElement, from: DOMRect, to: DOMRect) =>
  el.animate(
    [
      {
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        transformOrigin: 'top left',
      },
      { transform: 'translate(0, 0) scale(1, 1)', transformOrigin: 'top left' },
    ],
    { duration: FLIP_MS, easing: EASE_OUT, fill: 'both' },
  );

/**
 * A vertical list of images. Clicking one fades the others out and flies it into
 * the viewer; closing the viewer flies it back to its place in the list.
 */
const Gallery = ({
  items,
  isDarkMode,
  isExiting,
  onInspectChange,
  onCloseHandlerChange,
  onLockTheme,
}: GalleryProps) => {
  /** The item in the viewer. */
  const [openItem, setOpenItem] = useState<GalleryItem | null>(null);
  /** The item being opened, shown or closed. Outlives `openItem` until it has flown back. */
  const [activeId, setActiveId] = useState<number | null>(null);
  const [animating, setAnimating] = useState(false);
  const [othersFaded, setOthersFaded] = useState(false);
  const [firstReady, setFirstReady] = useState(false);

  const viewerRef = useRef<ImageViewerHandle>(null);
  const listImagesRef = useRef(new Map<number, HTMLImageElement>());
  const scrollYRef = useRef(0);
  const openFromRectRef = useRef<DOMRect | null>(null);
  const closeFromRectRef = useRef<DOMRect | null>(null);
  const flipRef = useRef<Animation | null>(null);
  const openTimerRef = useRef<number>();

  const stopAnimations = useCallback(() => {
    window.clearTimeout(openTimerRef.current);
    flipRef.current?.cancel();
    flipRef.current = null;
  }, []);

  useEffect(() => stopAnimations, [stopAnimations]);

  useEffect(() => {
    let cancelled = false;
    const showFirst = () => {
      if (!cancelled) setFirstReady(true);
    };
    const timeout = window.setTimeout(showFirst, FIRST_IMAGE_TIMEOUT_MS);
    void preloadImage(items[0].main).then(showFirst);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [items]);

  /** Runs the FLIP as soon as `el` has a size. Returns a function that abandons it. */
  const runFlip = useCallback((el: HTMLElement, from: DOMRect, onStart: () => void, onDone: () => void) => {
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      const to = el.getBoundingClientRect();
      if (to.width === 0 || to.height === 0) {
        requestAnimationFrame(run);
        return;
      }
      clearImageAnimation(el);
      flipRef.current?.cancel();
      const animation = flip(el, from, to);
      flipRef.current = animation;
      onStart();
      animation.finished
        .then(() => {
          if (cancelled) return;
          clearImageAnimation(el);
          flipRef.current = null;
          onDone();
        })
        .catch(() => undefined); // Rejects when the animation is cancelled.
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpen = (item: GalleryItem, image: HTMLImageElement) => {
    if (animating) return;

    scrollYRef.current = window.scrollY;
    setActiveId(item.id);
    setAnimating(true);
    setOthersFaded(true);
    onInspectChange(true);

    // Swap to the viewer once the other images have faded out.
    window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => {
      openFromRectRef.current = image.getBoundingClientRect();
      setOpenItem(item);
    }, FADE_MS);
  };

  // Opening: once the viewer is mounted, fly the image from the list into it.
  useLayoutEffect(() => {
    const image = viewerRef.current?.getImageEl();
    const from = openFromRectRef.current;
    if (!openItem || !animating || !image || !from) return;

    return runFlip(
      image,
      from,
      () => undefined,
      () => setAnimating(false),
    );
  }, [openItem, animating, runFlip]);

  const handleClose = useCallback(async () => {
    await viewerRef.current?.prepareForReturnToThumbnail();
    const image = viewerRef.current?.getImageEl();
    if (!image) return;

    closeFromRectRef.current = image.getBoundingClientRect();
    setAnimating(true);
    setOpenItem(null);
    onInspectChange(false);
  }, [onInspectChange]);

  // Closing: once the list is back, fly the image from the viewer to its place.
  useLayoutEffect(() => {
    const from = closeFromRectRef.current;
    if (openItem || !animating || activeId === null || !from) return;

    const finish = () => {
      setAnimating(false);
      setActiveId(null);
      closeFromRectRef.current = null;
    };

    window.scrollTo(0, scrollYRef.current);
    const image = listImagesRef.current.get(activeId);
    if (!image) {
      setOthersFaded(false);
      finish();
      return;
    }
    return runFlip(image, from, () => setOthersFaded(false), finish);
  }, [openItem, animating, activeId, runFlip]);

  // A resize invalidates every measured position, so jump to the end state.
  useEffect(() => {
    const handleResize = () => {
      stopAnimations();
      openFromRectRef.current = null;
      closeFromRectRef.current = null;
      setOthersFaded(false);
      setAnimating(false);
      if (!openItem) {
        setActiveId(null);
        onInspectChange(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [openItem, stopAnimations, onInspectChange]);

  useEffect(() => {
    onCloseHandlerChange(openItem ? handleClose : null);
  }, [openItem, handleClose, onCloseHandlerChange]);

  if (openItem) {
    return <ImageViewer ref={viewerRef} item={openItem} isDarkMode={isDarkMode} onLockTheme={onLockTheme} />;
  }

  return (
    <div className="text-foreground font-mono min-h-screen">
      {items.map((item, i) => {
        const isActive = item.id === activeId;
        const isFaded = othersFaded && !isActive;
        const isWaiting = i === 0 && !firstReady && !isExiting;
        const maxSize = item.compactMd
          ? 'md:max-w-[40vw] md:max-h-[32vh] lg:max-w-[24vw] lg:max-h-[24vh]'
          : 'md:max-w-[calc(100vw-120px)] lg:max-w-[80vw]';
        const hover =
          !animating || isActive ? 'transition-transform duration-300 ease-out hover:scale-105' : '';

        return (
          <div key={item.id} className="flex h-screen w-full items-center justify-center">
            <img
              ref={(el) => {
                if (el) listImagesRef.current.set(item.id, el);
                else listImagesRef.current.delete(item.id);
              }}
              src={item.main}
              alt={item.title}
              // Coming back from the viewer, the image has to be there in the very first frame.
              decoding={activeId === null ? 'async' : 'sync'}
              className={`max-w-[calc(100vw-96px)] max-h-[80vh] ${maxSize} object-contain cursor-pointer ${hover} ${isWaiting ? 'opacity-0' : ''}`}
              style={{
                opacity: isFaded ? 0 : undefined,
                transition: isFaded || animating ? `opacity ${FADE_MS}ms ease-out` : undefined,
              }}
              onClick={(event) => handleOpen(item, event.currentTarget)}
            />
          </div>
        );
      })}
    </div>
  );
};

export default Gallery;
