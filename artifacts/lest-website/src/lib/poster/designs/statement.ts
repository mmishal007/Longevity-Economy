import type { PosterFields, PosterIdentity } from "../types";
import { POSTER_SAFE_ZONES } from "../layout";
import { drawAdaptiveQuote } from "../quote-layout";

type PosterRect = { x: number; y: number; width: number; height: number };

type PosterSafeZones = { portrait: PosterRect; name: PosterRect; details: PosterRect; quote: PosterRect };

const SAFE_ZONES = POSTER_SAFE_ZONES.statement;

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
    ctx.font = `${weight} ${currentSize}px Inter, sans-serif`;
    lines = wrapPosterText(ctx, value, width);
    if (lines.length * currentSize * 1.2 <= height && lines.length <= preferredLines) break;
    currentSize -= 1;
  }
  ctx.font = `${weight} ${Math.max(currentSize, minSize)}px Inter, sans-serif`;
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
  ctx.font = `800 ${size}px Inter, sans-serif`;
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

export function profileDetailsY(nameY: number, renderedNameHeight: number): number {
  return nameY + renderedNameHeight + 12;
}

function identityBlock(
  ctx: Context, data: Content, zones: PosterSafeZones,
  size: number, nameColor: string, detailColor: string, align: CanvasTextAlign = "left",
) {
  const inset = align === "center" ? 20 : 0;
  const x = zones.name.x + inset;
  const width = zones.name.width - inset * 2;
  const nameHeight = text(ctx, data.identity.fullName, x, zones.name.y, width, zones.name.height,
    size, nameColor, 800, align, 28, 1);
  const detailY = profileDetailsY(zones.name.y, nameHeight);
  const detailHeight = Math.min(118, zones.details.y + zones.details.height - detailY);
  const detail = [data.fields.title.trim(), data.fields.country.trim()].filter(Boolean).join("  ·  ");
  if (detail && detailHeight > 0) text(ctx, detail, x, detailY, width, detailHeight, 35, detailColor, 500, align);
}

export function drawStatement(ctx: Context, data: Content) {
  const zones = SAFE_ZONES;
  const palette = {
    blue: "#004A93",
    midnight: "#18263F",
    mist: "#F1F0F6",
    sky: "#C2DCFD",
    horizon: "#B3D7EA",
    signal: "#4A90FF",
    violet: "#9782FF",
    ink: "#111111",
    graphite: "#45464C",
  };
  ctx.fillStyle = palette.mist;
  ctx.fillRect(0, 0, 1080, 1350);

  // A small campaign-progress rhythm, sampled from the playbook's shareable quote graphics.
  const barY = 34;
  const barX = 64;
  const barW = 120;
  const barGap = 18;
  [palette.horizon, palette.horizon, palette.horizon, palette.horizon, palette.signal, palette.violet]
    .forEach((color, index) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(barX + index * (barW + barGap), barY, barW, 12, 6);
      ctx.fill();
    });

  // Preserve the supplied lockup exactly; only scale and place its original image.
  if (data.logo) {
    const scale = Math.min(310 / data.logo.naturalWidth, 100 / data.logo.naturalHeight);
    const logoWidth = data.logo.naturalWidth * scale;
    const logoHeight = data.logo.naturalHeight * scale;
    ctx.drawImage(data.logo, 64, 83 + (100 - logoHeight) / 2, logoWidth, logoHeight);
  }
  const [heading, affiliation] = posterAffiliationLines(data.fields.collaborationType);
  text(ctx, heading, 430, 61, 585, 42, 27, palette.blue, 700, "left", 24, 1);
  text(ctx, affiliation, 430, 108, 585, 58, 45, palette.midnight, 800, "left", 30, 1);
  ctx.fillStyle = palette.signal;
  ctx.fillRect(430, 184, 64, 6);

  // One uninterrupted, campaign-blue quote field makes the member's voice the poster.
  ctx.fillStyle = palette.blue;
  ctx.fillRect(0, 236, 1080, 744);
  ctx.fillStyle = palette.violet;
  ctx.fillRect(0, 236, 12, 744);
  quoteMark(ctx, 68, 284, 112, palette.sky);
  const quote = data.fields.quote.trim() || "Longer lives.\nShared opportunity.";
  drawAdaptiveQuote(ctx, quote, {
    x: zones.quote.x + 20, y: zones.quote.y + 118,
    width: zones.quote.width - 44, height: zones.quote.height - 132,
  }, "#FFFFFF", 700);

  // Identity is a compact signature: a personal portrait, then a tightly grouped byline.
  ctx.fillStyle = palette.sky;
  ctx.fillRect(0, 980, 1080, 370);
  ctx.fillStyle = palette.signal;
  ctx.fillRect(64, 1008, 56, 5);
  portrait(ctx, data, zones.portrait.x, zones.portrait.y, zones.portrait.width,
    zones.portrait.height, 92, palette.horizon, palette.blue);
  identityBlock(ctx, data, zones, 64, palette.midnight, palette.graphite);
}
