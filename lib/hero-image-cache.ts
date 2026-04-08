"use client";

const warmedImages = new Set<string>();
const warmingImages = new Map<string, Promise<void>>();

export function warmHeroImage(src: string) {
  if (warmedImages.has(src)) {
    return Promise.resolve();
  }

  const existing = warmingImages.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve, reject) => {
    const image = new window.Image();
    image.src = src;

    const finish = () => {
      warmedImages.add(src);
      warmingImages.delete(src);
      resolve();
    };

    if (image.complete) {
      finish();
      return;
    }

    image.onload = async () => {
      try {
        if ("decode" in image) {
          await image.decode();
        }
      } catch {
        // Ignore decode failures and continue with the loaded image.
      }
      finish();
    };

    image.onerror = () => {
      warmingImages.delete(src);
      reject(new Error(`Failed to warm image: ${src}`));
    };
  });

  warmingImages.set(src, promise);
  return promise;
}

export function isHeroImageWarm(src: string) {
  return warmedImages.has(src);
}
