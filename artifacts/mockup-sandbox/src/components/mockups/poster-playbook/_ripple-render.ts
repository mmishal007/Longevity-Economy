import type { PosterDesignId, PosterFields, PosterIdentity } from "./_source/types";
import { loadCanvasImage } from "./_source/images";

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;
type PosterRect = { x: number; y: number; width: number; height: number };
type PosterSafeZones = { portrait: PosterRect; name: PosterRect; details: PosterRect; quote: PosterRect };
export const POSTER_SAFE_ZONES: Record<PosterDesignId, PosterSafeZones> = {
  orbit: {
    portrait: { x: 350, y: 225, width: 380, height: 380 },
    name: { x: 70, y: 680, width: 940, height: 170 },
    details: { x: 90, y: 890, width: 900, height: 120 },
    quote: { x: 70, y: 1050, width: 940, height: 220 },
  },
  editorial: {
    portrait: { x: 630, y: 380, width: 380, height: 470 },
    name: { x: 60, y: 405, width: 500, height: 245 },
    details: { x: 60, y: 680, width: 500, height: 145 },
    quote: { x: 60, y: 950, width: 650, height: 320 },
  },
  ripple: {
    portrait: { x: 78, y: 330, width: 350, height: 390 },
    name: { x: 500, y: 395, width: 510, height: 140 },
    details: { x: 500, y: 548, width: 510, height: 170 },
    quote: { x: 70, y: 900, width: 940, height: 390 },
  },
  statement: {
    portrait: { x: 64, y: 978, width: 220, height: 220 },
    name: { x: 344, y: 995, width: 672, height: 132 },
    details: { x: 344, y: 1148, width: 672, height: 160 },
    quote: { x: 64, y: 230, width: 952, height: 570 },
  },
};

export function posterSafeZonesAreSeparated(zones: PosterSafeZones): boolean {
  const areas = Object.values(zones);
  return areas.every((a, index) =>
    a.x >= 0 && a.y >= 0 && a.x + a.width <= POSTER_WIDTH && a.y + a.height <= POSTER_HEIGHT &&
    areas.slice(index + 1).every((b) =>
      a.x + a.width <= b.x || b.x + b.width <= a.x ||
      a.y + a.height <= b.y || b.y + b.height <= a.y
    )
  );
}
const BRAND = {
  navy: "#18263F", blue: "#184093", green: "#4FC879",
  horizon: "#B3D7EA", linen: "#F9EFE8", forest: "#016A4E",
};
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

/** Draws an Archivo opening quotation mark by its measured ink bounds; returns its box. */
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

export function posterAffiliationLabel(type: Content["fields"]["collaborationType"]): string {
  return posterAffiliationLines(type).join(" ");
}

export const POSTER_HEADER_FONT_SIZES = { heading: 36, affiliation: 51 } as const;

function brand(ctx: Context, data: Content, x: number, y: number, ink: string, width = 720) {
  if (data.logo) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(x, y + 22, 96, 64, 12);
    ctx.fill();
    const scale = Math.min(72 / data.logo.naturalWidth, 40 / data.logo.naturalHeight);
    const logoWidth = data.logo.naturalWidth * scale;
    const logoHeight = data.logo.naturalHeight * scale;
    ctx.drawImage(data.logo, x + (96 - logoWidth) / 2, y + 22 + (64 - logoHeight) / 2, logoWidth, logoHeight);
  }
  const [heading, affiliation] = posterAffiliationLines(data.fields.collaborationType);
  const inset = data.logo ? 116 : 0;
  const textX = x + inset;
  text(ctx, heading, textX, y, width - inset, 44, POSTER_HEADER_FONT_SIZES.heading, ink, 600, "left", POSTER_HEADER_FONT_SIZES.heading, 1);
  text(ctx, affiliation, textX, y + 46, width - inset, 62, POSTER_HEADER_FONT_SIZES.affiliation, ink, 800, "left", POSTER_HEADER_FONT_SIZES.affiliation, 1);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.globalAlpha = .45;
  ctx.fillRect(textX, y + 117, 48, 3);
  ctx.restore();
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

function orbit(ctx: Context, data: Content) {
  const zones = POSTER_SAFE_ZONES.orbit;
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, "#0B1425"); gradient.addColorStop(.6, BRAND.blue); gradient.addColorStop(1, "#012B1B");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1080, 1350);
  for (const r of [280, 365, 450, 535]) {
    ctx.beginPath(); ctx.arc(540, 420, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(179,215,234,.18)"; ctx.lineWidth = 2; ctx.stroke();
  }
  brand(ctx, data, 64, 42, BRAND.horizon);
  portrait(ctx, data, zones.portrait.x, zones.portrait.y, zones.portrait.width, zones.portrait.height, 190, BRAND.green, BRAND.navy);
  identityBlock(ctx, data, zones, 66, "#FFFFFF", BRAND.horizon, "center");
  rounded(ctx, zones.quote.x, zones.quote.y, zones.quote.width, zones.quote.height, 30, "rgba(255,255,255,.10)");
  ctx.beginPath(); ctx.arc(540, zones.quote.y, 36, 0, Math.PI * 2); ctx.fillStyle = BRAND.green; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "#0F2A5E"; ctx.stroke();
  quoteMark(ctx, 540, zones.quote.y - 12, 86, BRAND.navy, "center");
  text(ctx, data.fields.quote.trim(), zones.quote.x + 42, zones.quote.y + 52, zones.quote.width - 84, zones.quote.height - 76, 39, "#FFFFFF", 500, "center");
}

function editorial(ctx: Context, data: Content) {
  const zones = POSTER_SAFE_ZONES.editorial;
  ctx.fillStyle = BRAND.linen; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = BRAND.blue; ctx.fillRect(730, 0, 350, 1350);
  brand(ctx, data, 60, 42, BRAND.navy, 670);
  text(ctx, "LONGER LIVES.\nSHARED OPPORTUNITY.", 60, 196, 530, 162, 55, BRAND.blue, 800);
  portrait(ctx, data, zones.portrait.x, zones.portrait.y, zones.portrait.width, zones.portrait.height, 34, BRAND.horizon, BRAND.navy);
  identityBlock(ctx, data, zones, 60, BRAND.navy, BRAND.forest);
  ctx.fillStyle = BRAND.green; ctx.fillRect(60, 895, 100, 9);
  quoteMark(ctx, zones.quote.x - 4, zones.quote.y + 2, 170, BRAND.green);
  text(ctx, data.fields.quote.trim(), zones.quote.x, zones.quote.y + 86, zones.quote.width, zones.quote.height - 86, 40, BRAND.navy, 500);
}

function ripple(ctx: Context, data: Content) {
  const zones = POSTER_SAFE_ZONES.ripple;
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
  text(ctx, data.fields.quote.trim(), zones.quote.x + 58, zones.quote.y + 112,
    zones.quote.width - 112, zones.quote.height - 142, 43, ink, 500, "left", 27);
}

function statement(ctx: Context, data: Content) {
  const zones = POSTER_SAFE_ZONES.statement;
  ctx.fillStyle = BRAND.green; ctx.fillRect(0, 0, 1080, 1350);
  brand(ctx, data, 64, 42, BRAND.navy);
  ctx.fillStyle = BRAND.navy; ctx.fillRect(0, 182, 1080, 730);
  quoteMark(ctx, zones.quote.x, 210, 190, BRAND.green);
  text(ctx, data.fields.quote.trim() || "Longer lives.\nShared opportunity.", zones.quote.x, zones.quote.y + 70,
    zones.quote.width, zones.quote.height - 70, 78, BRAND.linen, 800);
  portrait(ctx, data, zones.portrait.x, zones.portrait.y, zones.portrait.width, zones.portrait.height, 110, BRAND.horizon, BRAND.navy);
  identityBlock(ctx, data, zones, 52, BRAND.navy, BRAND.navy);
}

export async function renderPosterPng(options: {
  identity: PosterIdentity; fields: PosterFields; design: PosterDesignId;
  photo: HTMLImageElement | null; logoUrl: string;
}): Promise<{ blob: Blob; warning: string | null }> {
  await document.fonts.ready;
  const logo = await loadCanvasImage(options.logoUrl).catch(() => null);
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH; canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Your browser couldn't create the poster. Try another browser.");
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  const data: Content = { identity: options.identity, fields: options.fields, photo: options.photo, logo };
  ({ orbit, editorial, ripple, statement })[options.design](ctx, data);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result && result.type === "image/png" && result.size > 0) resolve(result);
      else reject(new Error("The PNG couldn't be generated. Please try again."));
    }, "image/png");
  });
  return {
    blob,
    warning: logo ? null : "The site icon couldn't load; this poster uses the taskforce's text wordmark.",
  };
}
