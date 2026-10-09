import type { PosterFields, PosterIdentity } from "../types";
import { drawAdaptiveQuote } from "../quote-layout";

export const POSTER_WIDTH = 1080;

export const POSTER_HEIGHT = 1350;

type Context = CanvasRenderingContext2D;

type Content = {
  identity: PosterIdentity;
  fields: PosterFields;
  photo: HTMLImageElement | null;
  logo: HTMLImageElement | null;
};

export function wrapPosterText(ctx: Pick<Context, "measureText">, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    if (!paragraph.trim()) { lines.push(""); continue; }
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= width) { line = candidate; continue; }
      if (line) { lines.push(line); line = ""; }
      if (ctx.measureText(word).width <= width) { line = word; continue; }
      for (const char of Array.from(word)) {
        if (line && ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [""];
}

function text(ctx: Context, value: string, x: number, y: number, width: number, height: number,
  size: number, color: string, weight = 700, align: CanvasTextAlign = "left", minSize = 14, preferredLines = Infinity) {
  ctx.save();
  let currentSize = size;
  let lines: string[] = [];
  while (currentSize >= minSize) {
    ctx.font = `${weight} ${currentSize}px Inter, "Helvetica Neue", sans-serif`;
    lines = wrapPosterText(ctx, value, width);
    if (lines.length * currentSize * 1.2 <= height && lines.length <= preferredLines) break;
    currentSize -= 1;
  }
  ctx.font = `${weight} ${Math.max(currentSize, minSize)}px Inter, "Helvetica Neue", sans-serif`;
  const lineHeight = Math.max(currentSize, minSize) * 1.2;
  const maxLines = Math.max(1, Math.floor(height / lineHeight));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(`${last}…`).width > width) last = Array.from(last).slice(0, -1).join("");
    lines[maxLines - 1] = `${last}…`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  lines.forEach((line, index) => ctx.fillText(line,
    align === "center" ? x + width / 2 : align === "right" ? x + width : x,
    y + index * lineHeight));
  ctx.restore();
  return Math.min(height, lines.length * lineHeight);
}

function quoteMark(ctx: Context, x: number, y: number, size: number, color: string, anchor: "left" | "right" | "center" = "left") {
  ctx.save();
  ctx.font = `700 ${size}px Georgia, "Times New Roman", serif`;
  const m = ctx.measureText("\u201C");
  const left = m.actualBoundingBoxLeft || 0;
  const ink = (m.actualBoundingBoxRight || m.width) + left;
  const ascent = m.actualBoundingBoxAscent || size * .72;
  const height = ascent - (m.actualBoundingBoxDescent || size * .42);
  const bx = anchor === "right" ? x - ink : anchor === "center" ? x - ink / 2 : x;
  ctx.fillStyle = color; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("\u201C", bx + left, y + ascent);
  ctx.restore();
  return { width: ink, height };
}

function portrait(ctx: Context, data: Content, x: number, y: number, w: number, h: number,
  radius: number, background: string, ink: string) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  ctx.fillStyle = background;
  ctx.fillRect(x, y, w, h);
  if (data.photo) {
    const scale = Math.max(w / data.photo.naturalWidth, h / data.photo.naturalHeight);
    const width = data.photo.naturalWidth * scale;
    const height = data.photo.naturalHeight * scale;
    ctx.drawImage(data.photo, x + (w - width) / 2, y + (h - height) / 2, width, height);
  } else {
    text(ctx, data.identity.initials, x + 20, y + h / 2 - w * .21, w - 40, h * .6,
      Math.min(w * .34, 155), ink, 800, "center");
  }
  ctx.restore();
}

export function posterAffiliationLines(type: Content["fields"]["collaborationType"]): [string, string] {
  return ["LONGEVITY ECONOMY", type === "taskforce" ? "SHAPERS TASKFORCE" : "AMBASSADOR"];
}

export function drawEditorial(ctx: Context, data: Content) {
  const paper = "#F1F0F6";
  const ink = "#18263F";
  const blue = "#004A93";
  const signal = "#4A90FF";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // A restrained publication masthead: the supplied lockup is drawn untouched.
  if (data.logo) {
    const maxW = 250;
    const maxH = 92;
    const scale = Math.min(maxW / data.logo.naturalWidth, maxH / data.logo.naturalHeight);
    const logoW = data.logo.naturalWidth * scale;
    const logoH = data.logo.naturalHeight * scale;
    ctx.drawImage(data.logo, 64, 42 + (maxH - logoH) / 2, logoW, logoH);
  }
  const [heading, affiliation] = posterAffiliationLines(data.fields.collaborationType);
  text(ctx, heading, 355, 42, 661, 45, 34, blue, 500, "left", 24, 1);
  text(ctx, affiliation, 355, 90, 661, 62, 51, blue, 700, "left", 28, 1);
  ctx.fillStyle = "#BDBDC2";
  ctx.fillRect(64, 158, 952, 2);

  // The voice owns the first two-thirds of the page; a protected portrait zone
  // and one compact identity block introduce the speaker only after the idea.
  text(ctx, "A PERSONAL PERSPECTIVE", 64, 194, 600, 38, 24, blue, 700, "left", 20, 1);
  quoteMark(ctx, 58, 239, 116, signal);
  const quote = data.fields.quote.trim() || "Longer lives are a shared reality, but not yet a shared opportunity.";
  drawAdaptiveQuote(ctx, quote, { x: 84, y: 320, width: 912, height: 490 }, ink);
  ctx.save();
  ctx.font = `700 70px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = blue;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText("”", 996, 825);
  ctx.restore();

  ctx.fillStyle = signal;
  ctx.fillRect(64, 887, 952, 7);

  const photoX = 64;
  const photoY = 944;
  const photoW = 224;
  const photoH = 260;
  portrait(ctx, data, photoX, photoY, photoW, photoH, 8, "#B3D7EA", ink);

  const detailsX = 332;
  const detailsW = 684;
  const nameY = 960;
  const renderedNameHeight = text(ctx, data.identity.fullName, detailsX, nameY, detailsW, 125,
    60, ink, 700, "left", 18, 2);
  const detailY = nameY + renderedNameHeight + 15;
  const detail = [data.fields.title.trim(), data.fields.country.trim()].filter(Boolean).join("  ·  ");
  if (detail) text(ctx, detail, detailsX, detailY, detailsW, 116, 32, "#45464C", 400, "left", 22);

  // A quiet campaign signature closes the publication layout.
  ctx.fillStyle = blue;
  ctx.fillRect(0, 1240, POSTER_WIDTH, 110);
  text(ctx, "#LongevityEconomy", 64, 1271, 952, 54, 30, "#FFFFFF", 700, "left", 22, 1);
}
