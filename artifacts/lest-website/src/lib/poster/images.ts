export function loadCanvasImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const finish = () => {
      clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
    };
    const timeout = setTimeout(() => {
      finish();
      reject(new Error("The image took too long to load."));
    }, 10000);
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => {
      finish();
      if (image.naturalWidth > 0 && image.naturalHeight > 0) resolve(image);
      else reject(new Error("This image couldn't be decoded."));
    };
    image.onerror = () => {
      finish();
      reject(new Error("This image couldn't be loaded safely for a poster."));
    };
    image.src = source;
  });
}

export async function resolveProfilePhoto(
  source: string | null,
  load: (source: string) => Promise<HTMLImageElement> = loadCanvasImage,
): Promise<{ image: HTMLImageElement | null; message: string | null }> {
  if (!source) {
    return {
      image: null,
      message: "Your profile has no photo, so the poster uses your initials. You can choose a photo just for this poster.",
    };
  }
  try {
    return { image: await load(source), message: null };
  } catch {
    return {
      image: null,
      message: "Your profile photo couldn't be loaded, so the poster uses your initials. You can choose a local photo instead.",
    };
  }
}
