/** Resolves once the image is downloaded and decoded. Never rejects. */
export const preloadImage = async (src: string): Promise<void> => {
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
  } catch {
    // A missing image must not block the page from showing.
  }
};
