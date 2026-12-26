import { useEffect, useRef } from 'react';
import introDark from '@/assets/intro-dark.mp4';
import introLight from '@/assets/intro-light.mp4';

/** How long the intro shows once the video is ready. The fade is part of the video. */
const INTRO_MS = 1720;
/** Start the countdown anyway if the video hasn't loaded by then. */
const LOAD_TIMEOUT_MS = 3000;
const START_EVENTS = ['loadeddata', 'canplay', 'playing', 'error'] as const;

interface IntroVideoProps {
  isDarkMode: boolean;
  onComplete: () => void;
}

const IntroVideo = ({ isDarkMode, onComplete }: IntroVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let unmounted = false;
    let countdown: number | undefined;
    const startCountdown = () => {
      if (unmounted) return;
      countdown ??= window.setTimeout(onComplete, INTRO_MS);
    };

    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) startCountdown();
    START_EVENTS.forEach((event) => video.addEventListener(event, startCountdown));
    video.play().catch(startCountdown);
    const loadTimeout = window.setTimeout(startCountdown, LOAD_TIMEOUT_MS);

    return () => {
      unmounted = true;
      START_EVENTS.forEach((event) => video.removeEventListener(event, startCountdown));
      window.clearTimeout(loadTimeout);
      window.clearTimeout(countdown);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="relative w-[80vmin] h-[80vmin] flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          src={isDarkMode ? introDark : introLight}
          autoPlay
          muted
          playsInline
          preload="auto"
        />
        {/* Hide the rendering artifacts along the video's edges */}
        <div className="absolute top-0 left-0 right-0 h-[5px] bg-background" />
        <div className="absolute bottom-0 left-0 right-0 h-[5px] bg-background" />
        <div className="absolute top-0 left-0 bottom-0 w-[5px] bg-background" />
        <div className="absolute top-0 right-0 bottom-0 w-[5px] bg-background" />
      </div>
    </div>
  );
};

export default IntroVideo;
