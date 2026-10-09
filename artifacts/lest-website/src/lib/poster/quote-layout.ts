import { wrapPosterText } from "./layout";

type MeasuringContext = Pick<CanvasRenderingContext2D, "font" | "textAlign" | "textBaseline" | "measureText">;
type QuoteBox = { x: number; y: number; width: number; height: number };
export type QuoteLayout = {
  fontSize: number;
  lines: string[];
  lineHeight: number;
  height: number;
  width: number;
  ascent: number;
  leftInset: number;
};

const font = (size: number, weight: number) =>
  `${weight} ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;

/** Find the largest complete, wrapped quote that fits, using actual ink bounds.
 * Unlike identity labels, quotes are never truncated or limited to a fixed line count.
 */
export function fitQuote(
  ctx: MeasuringContext, value: string, width: number, height: number,
  weight = 500, lineScale = 1.16,
): QuoteLayout {
  if (![width, height].every(dimension => Number.isFinite(dimension) && dimension > 0)) {
    throw new Error("The quote needs a positive, finite drawing area.");
  }
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const content = value.trim();
  if (!content) {
    return { fontSize: 0, lines: [], lineHeight: 0, height: 0, width: 0, ascent: 0, leftInset: 0 };
  }
  const measure = (size: number): QuoteLayout => {
    ctx.font = font(size, weight);
    const lines = wrapPosterText(ctx, content, width);
    const metrics = lines.map(line => ctx.measureText(line));
    const ascents = metrics.map(metric =>
      Number.isFinite(metric.actualBoundingBoxAscent) ? metric.actualBoundingBoxAscent : size * .8);
    const descents = metrics.map(metric =>
      Number.isFinite(metric.actualBoundingBoxDescent) ? metric.actualBoundingBoxDescent : size * .2);
    const leftInset = Math.max(0, ...metrics.map(metric => metric.actualBoundingBoxLeft || 0));
    const occupiedWidth = leftInset + Math.max(...metrics.map(metric =>
      Math.max(metric.width, metric.actualBoundingBoxRight || 0)));
    const lineHeight = Math.max(size * lineScale, Math.max(...ascents) + Math.max(...descents));
    const inkTop = Math.min(...ascents.map((ascent, index) => index * lineHeight - ascent));
    const inkBottom = Math.max(...descents.map((descent, index) => index * lineHeight + descent));
    return {
      fontSize: size, lines, lineHeight, ascent: -inkTop, leftInset,
      width: occupiedWidth, height: inkBottom - inkTop || size,
    };
  };

  let low = 1;
  let high = Math.ceil(Math.max(width, height) * 2);
  let best = measure(low);
  if (best.height > height || best.width > width) {
    throw new Error("This quote cannot fit inside the available drawing area.");
  }
  while (low <= high) {
    const size = Math.floor((low + high) / 2);
    const candidate = measure(size);
    if (candidate.height <= height && candidate.width <= width) {
      best = candidate;
      low = size + 1;
    } else {
      high = size - 1;
    }
  }
  return best;
}

export function drawAdaptiveQuote(
  ctx: CanvasRenderingContext2D, value: string, box: QuoteBox,
  color: string, weight = 500, lineScale = 1.16,
) {
  ctx.save();
  try {
    const layout = fitQuote(ctx, value, box.width, box.height, weight, lineScale);
    if (!layout.lines.length) return;
    ctx.font = font(layout.fontSize, weight);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.width, box.height);
    ctx.clip();
    const firstBaseline = box.y + (box.height - layout.height) / 2 + layout.ascent;
    layout.lines.forEach((line, index) =>
      ctx.fillText(line, box.x + layout.leftInset, firstBaseline + index * layout.lineHeight));
    return layout;
  } finally {
    ctx.restore();
  }
}
