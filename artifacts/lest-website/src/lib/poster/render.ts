import type { PosterDesignId, PosterFields, PosterIdentity } from "./types";
import { loadCanvasImage } from "./images";
import { POSTER_WIDTH, POSTER_HEIGHT } from "./layout";
import { drawOrbit } from "./designs/orbit";
import { drawEditorial } from "./designs/editorial";
import { drawRipple } from "./designs/ripple";
import { drawStatement } from "./designs/statement";
import type { PosterPhotoCrop } from "./crop";
export { POSTER_WIDTH, POSTER_HEIGHT, POSTER_HEADER_FONT_SIZES, POSTER_SAFE_ZONES, wrapPosterText, posterAffiliationLines, posterAffiliationLabel, profileDetailsY, posterSafeZonesAreSeparated } from "./layout";
type Content = { identity: PosterIdentity; fields: PosterFields; photo: HTMLImageElement | null; logo: HTMLImageElement | null; photoCrop?: PosterPhotoCrop };
const DRAWERS: Record<PosterDesignId, (ctx: CanvasRenderingContext2D, data: Content) => void> = { orbit: drawOrbit, editorial: drawEditorial, ripple: drawRipple, statement: drawStatement };

export async function renderPosterPng(options: {
  identity: PosterIdentity; fields: PosterFields; design: PosterDesignId;
  photo: HTMLImageElement | null; logoUrl: string;
  photoCrop?: PosterPhotoCrop;
}): Promise<{ blob: Blob; warning: string | null }> {
  await document.fonts.ready;
  let fontWarning: string | null = null;
  try {
    await Promise.all([400, 500, 600, 700, 800].map(weight => document.fonts.load(`${weight} 48px Inter`)));
  } catch {
    fontWarning = "The Inter font could not load; this poster uses a system-font fallback.";
  }
  const logo = await loadCanvasImage(options.logoUrl).catch(() => null);
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH; canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Your browser couldn't create the poster. Try another browser.");
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  const data: Content = { identity: options.identity, fields: options.fields, photo: options.photo, photoCrop: options.photoCrop, logo };
  DRAWERS[options.design](ctx, data);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result && result.type === "image/png" && result.size > 0) resolve(result);
      else reject(new Error("The PNG couldn't be generated. Please try again."));
    }, "image/png");
  });
  return {
    blob,
    warning: [fontWarning, logo ? null : "The site logo could not load; this poster uses the taskforce’s text wordmark."].filter(Boolean).join(" ") || null,
  };
}
