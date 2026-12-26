import { useEffect, useRef } from 'react';

/** Give up if the clip hasn't started playing by then. */
const START_TIMEOUT_MS = 3000;
/** Extra time a started clip gets on top of its own length. */
const END_MARGIN_MS = 1000;

interface TransitionClipProps {
  src: string;
  top: number;
  height: number;
  /**
   * Called once: when the clip has ended, or when it can't play. Browsers may refuse
   * to play it (iPhones in Low Power Mode do), and the viewer must not wait forever.
   */
  onDone: () => void;
}

/** Plays a clip once, exactly on top of the viewer image. The last frame stays up until unmount. */
const TransitionClip = ({ src, top, height, onDone }: TransitionClipProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      onDoneRef.current();
    };

    let timer = window.setTimeout(finish, START_TIMEOUT_MS);
    const handlePlaying = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(finish, video.duration * 1000 + END_MARGIN_MS);
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    video.play().catch(finish);

    return () => {
      settled = true;
      window.clearTimeout(timer);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('ended', finish);
      video.removeEventListener('error', finish);
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      playsInline
      preload="auto"
      // The clip's sides are plain background, so trimming them hides any dark
      // edge a graphics chip adds without touching the object.
      className="fixed left-1/2 -translate-x-1/2 z-40 w-auto max-w-none pointer-events-none [clip-path:inset(0_2px)]"
      style={{ top, height }}
    />
  );
};

export default TransitionClip;
