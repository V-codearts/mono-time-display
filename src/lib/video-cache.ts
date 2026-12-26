// Fully downloads transition clips into memory (blob URLs) so the first play
// never waits on the network.

const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();
// Keeps the warmed-up elements referenced so the browser holds on to them.
const warmedVideos: HTMLVideoElement[] = [];

/** Decodes the first frame so playback starts instantly. */
const warmUp = (url: string) => {
  const video = document.createElement('video');
  video.preload = 'auto';
  video.muted = true;
  video.playsInline = true;
  video.src = url;
  video.load();
  warmedVideos.push(video);
};

const download = async (src: string): Promise<string> => {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(String(res.status));
    const url = URL.createObjectURL(await res.blob());
    cache.set(src, url);
    warmUp(url);
    return url;
  } catch {
    return src;
  } finally {
    inflight.delete(src);
  }
};

/** Resolves to a playable URL: the in-memory copy, or the original path if the download fails. */
export const preloadVideo = (src: string): Promise<string> => {
  const cached = cache.get(src);
  if (cached) return Promise.resolve(cached);

  let task = inflight.get(src);
  if (!task) {
    task = download(src);
    inflight.set(src, task);
  }
  return task;
};

/** Sequential, so the first (most likely used) clips land first. */
export const preloadVideos = async (sources: string[]) => {
  for (const src of sources) await preloadVideo(src);
};
