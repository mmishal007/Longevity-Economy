/** Positions select the visible portion from left/top (0) to right/bottom (1).
 * Zoom is relative to cover-fit, so the portrait never exposes empty space. */
export type PosterPhotoCrop = { x: number; y: number; zoom: number };
export const DEFAULT_PHOTO_CROP: Readonly<PosterPhotoCrop> = { x: .5, y: .5, zoom: 1 };

function bounded(value: number, min: number, max: number, fallback: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function normalizePhotoCrop(crop: PosterPhotoCrop): PosterPhotoCrop {
  return {
    x: bounded(crop.x, 0, 1, .5),
    y: bounded(crop.y, 0, 1, .5),
    zoom: bounded(crop.zoom, 1, 3, 1),
  };
}

export function photoCropRect(
  image: Pick<HTMLImageElement, "naturalWidth" | "naturalHeight">,
  box: { x: number; y: number; width: number; height: number },
  crop: PosterPhotoCrop = DEFAULT_PHOTO_CROP,
) {
  const selected = normalizePhotoCrop(crop);
  const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight) * selected.zoom;
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  return {
    x: box.x - (width - box.width) * selected.x,
    y: box.y - (height - box.height) * selected.y,
    width,
    height,
  };
}

export function drawCroppedPhoto(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  box: { x: number; y: number; width: number; height: number },
  crop?: PosterPhotoCrop,
) {
  const rect = photoCropRect(image, box, crop);
  ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height);
}
