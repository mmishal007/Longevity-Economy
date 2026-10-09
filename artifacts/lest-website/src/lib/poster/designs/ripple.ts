import type { PosterFields, PosterIdentity } from "../types";
import { POSTER_SAFE_ZONES } from "../layout";
import { drawAdaptiveQuote } from "../quote-layout";

type PosterRect = { x: number; y: number; width: number; height: number };

type PosterSafeZones = { portrait: PosterRect; name: PosterRect; details: PosterRect; quote: PosterRect };

const SAFE_ZONES = POSTER_SAFE_ZONES.ripple;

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
    ctx.font = `${weight} ${currentSize}px Inter, "Helvetica Neue", Arial, sans-serif`;
    lines = wrapPosterText(ctx, value, width);
    if (lines.length * currentSize * 1.2 <= height && lines.length <= preferredLines) break;
    currentSize -= 1;
  }
  ctx.font = `${weight} ${Math.max(currentSize, minSize)}px Inter, "Helvetica Neue", Arial, sans-serif`;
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
  ctx.font = `800 ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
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

function rounded(ctx: Context, x: number, y: number, w: number, h: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = color;
  ctx.fill();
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

export function drawRipple(ctx: Context, data: Content) {
  const zones = SAFE_ZONES;
  const ink = "#18263F";
  const blue = "#004A93";
  const signal = "#4A90FF";
  const violet = "#9782FF";
  const mist = "#F1F0F6";
  const sky = "#C2DCFD";

  // A quiet, cool field keeps the portrait and the changing life-path in focus.
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, 1080, 1350);
  if (data.logo) {
    const scale = Math.min(240 / data.logo.naturalWidth, 92 / data.logo.naturalHeight);
    const logoW = data.logo.naturalWidth * scale;
    const logoH = data.logo.naturalHeight * scale;
    ctx.drawImage(data.logo, 64, 42 + (92 - logoH) / 2, logoW, logoH);
  }
  const [heading, affiliation] = posterAffiliationLines(data.fields.collaborationType);
  text(ctx, heading, 350, 42, 666, 45, 34, ink, 500, "left", 24, 1);
  text(ctx, affiliation, 350, 90, 666, 62, 51, ink, 700, "left", 28, 1);

  text(ctx, "A LIFE IN PROGRESS", 78, 215, 760, 62, 48, blue, 800, "left", 36, 1);
  text(ctx, "Longer lives open more ways to belong.", 78, 277, 850, 42, 29, ink, 500, "left", 24, 1);

  // Portrait and identity are deliberately side-by-side: one human, one story.
  portrait(ctx, data, zones.portrait.x, zones.portrait.y,
    zones.portrait.width, zones.portrait.height, 26, sky, blue);
  const nameHeight = text(ctx, data.identity.fullName, zones.name.x, zones.name.y,
    zones.name.width, zones.name.height, 64, ink, 800, "left", 22);
  let detailsY = profileDetailsY(zones.name.y, nameHeight);
  if (data.fields.title.trim()) {
    detailsY += text(ctx, data.fields.title.trim(), zones.name.x, detailsY,
      zones.name.width, 92, 34, blue, 500, "left", 16) + 8;
  }
  if (data.fields.country.trim()) {
    text(ctx, data.fields.country.trim(), zones.name.x, detailsY, zones.name.width,
      zones.portrait.y + zones.portrait.height - detailsY, 29, blue, 500, "left", 16);
  }

  // A continuous lifeline moves through several stages rather than ending at a
  // single age. The three open nodes echo the playbook's future-path diagrams.
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, 790);
  ctx.bezierCurveTo(135, 790, 165, 755, 285, 755);
  ctx.bezierCurveTo(385, 755, 410, 820, 540, 820);
  ctx.bezierCurveTo(675, 820, 690, 770, 805, 770);
  ctx.bezierCurveTo(930, 770, 966, 798, 1080, 798);
  ctx.strokeStyle = "rgba(74,144,255,.20)";
  ctx.lineWidth = 24;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 790);
  ctx.bezierCurveTo(135, 790, 165, 755, 285, 755);
  ctx.bezierCurveTo(385, 755, 410, 820, 540, 820);
  ctx.bezierCurveTo(675, 820, 690, 770, 805, 770);
  ctx.bezierCurveTo(930, 770, 966, 798, 1080, 798);
  ctx.strokeStyle = blue;
  ctx.lineWidth = 6;
  ctx.stroke();

  const stages = [
    { x: 285, y: 755, label: "LEARN" },
    { x: 540, y: 820, label: "CONTRIBUTE" },
    { x: 805, y: 770, label: "REIMAGINE" },
  ];
  stages.forEach(({ x, y, label }, index) => {
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = index === 1 ? violet : signal;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = mist;
    ctx.fill();
    ctx.fillStyle = blue;
    ctx.font = `700 18px Inter, "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(label, x, 840);
  });
  ctx.restore();

  // The voice is given its own grounded panel; quotation marks make the
  // member's perspective unmistakable even at a glance.
  rounded(ctx, zones.quote.x, zones.quote.y, zones.quote.width, zones.quote.height, 20, "#FFFFFF");
  ctx.fillStyle = signal;
  ctx.fillRect(zones.quote.x, zones.quote.y, 9, zones.quote.height);
  quoteMark(ctx, zones.quote.x + 44, zones.quote.y + 28, 104, violet);
  drawAdaptiveQuote(ctx, data.fields.quote, {
    x: zones.quote.x + 58, y: zones.quote.y + 112,
    width: zones.quote.width - 112, height: zones.quote.height - 142,
  }, ink);
}
