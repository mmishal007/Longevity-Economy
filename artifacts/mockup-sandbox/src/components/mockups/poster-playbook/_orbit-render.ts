import type { PosterDesignId, PosterFields, PosterIdentity } from "./_source/types";
import { loadCanvasImage } from "./_source/images";

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

type Rect = { x: number; y: number; width: number; height: number };
type SafeZones = { portrait: Rect; name: Rect; details: Rect; quote: Rect };

// A deliberately roomy portrait-led layout: the name and its details remain one
// block, with a separately reserved quote region below.
export const POSTER_SAFE_ZONES: Record<PosterDesignId, SafeZones> = {
  orbit: {
    portrait: { x: 340, y: 213, width: 400, height: 400 },
    name: { x: 78, y: 760, width: 924, height: 122 },
    details: { x: 78, y: 852, width: 924, height: 104 },
    quote: { x: 64, y: 1002, width: 952, height: 298 },
  },
  editorial: {
    portrait: { x: 630, y: 380, width: 380, height: 470 },
    name: { x: 60, y: 405, width: 500, height: 245 },
    details: { x: 60, y: 680, width: 500, height: 145 },
    quote: { x: 60, y: 950, width: 650, height: 320 },
  },
  ripple: {
    portrait: { x: 85, y: 215, width: 410, height: 430 },
    name: { x: 600, y: 245, width: 420, height: 320 },
    details: { x: 600, y: 590, width: 420, height: 135 },
    quote: { x: 70, y: 825, width: 940, height: 425 },
  },
  statement: {
    portrait: { x: 64, y: 978, width: 220, height: 220 },
    name: { x: 344, y: 995, width: 672, height: 132 },
    details: { x: 344, y: 1148, width: 672, height: 160 },
    quote: { x: 64, y: 230, width: 952, height: 570 },
  },
};

type Context = CanvasRenderingContext2D;
type Content = {
  identity: PosterIdentity;
  fields: PosterFields;
  photo: HTMLImageElement | null;
  logo: HTMLImageElement | null;
};

const C = {
  horizon: "#B3D7EA",
  navy: "#18263F",
  wefBlue: "#004A93",
  signal: "#4A90FF",
  mist: "#F1F0F6",
  sky: "#C2DCFD",
  white: "#FFFFFF",
  graphite: "#45464C",
  slate: "#5F6067",
};

function wrapText(ctx: Context, value: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      if (ctx.measureText(word).width <= width) {
        line = word;
      } else {
        for (const char of Array.from(word)) {
          if (line && ctx.measureText(line + char).width > width) {
            lines.push(line);
            line = "";
          }
          line += char;
        }
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [""];
}

function fittedText(
  ctx: Context,
  value: string,
  box: Rect,
  options: {
    size: number;
    minSize: number;
    color: string;
    weight?: number;
    align?: CanvasTextAlign;
    maxLines?: number;
    family?: string;
    lineScale?: number;
    verticalCenter?: boolean;
  },
): number {
  const weight = options.weight ?? 600;
  const align = options.align ?? "left";
  const family = options.family ?? "Inter, sans-serif";
  const lineScale = options.lineScale ?? 1.2;
  let size = options.size;
  let lines: string[] = [];
  while (size > options.minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    lines = wrapText(ctx, value, box.width);
    if (lines.length <= (options.maxLines ?? Infinity) && lines.length * size * lineScale <= box.height) break;
    size -= 1;
  }
  size = Math.max(size, options.minSize);
  ctx.font = `${weight} ${size}px ${family}`;
  lines = wrapText(ctx, value, box.width);
  const lineHeight = size * lineScale;
  const maxLines = Math.max(1, Math.floor(box.height / lineHeight));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(`${last}…`).width > box.width) {
      last = Array.from(last).slice(0, -1).join("");
    }
    lines[maxLines - 1] = `${last}…`;
  }
  ctx.save();
  ctx.fillStyle = options.color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();
  const x = align === "center" ? box.x + box.width / 2 : align === "right" ? box.x + box.width : box.x;
  const startY = options.verticalCenter
    ? box.y + Math.max(0, (box.height - lines.length * lineHeight) / 2)
    : box.y;
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * lineHeight));
  ctx.restore();
  return Math.min(box.height, lines.length * lineHeight);
}

function rounded(ctx: Context, x: number, y: number, width: number, height: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPopulationDots(ctx: Context) {
  const columns = 20;
  const rows = 13;
  const startX = 52;
  const startY = 163;
  const stepX = 51;
  const stepY = 42;
  const photoCenterX = 540;
  const photoCenterY = 413;
  const photoRadius = 224;

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = startX + column * stepX;
      const y = startY + row * stepY;
      const dist = Math.hypot(x - photoCenterX, y - photoCenterY);
      if (dist < photoRadius) continue;
      const progression = (row + column / columns) / rows;
      const radius = row > 9 && column > 11 ? 8.5 : 6.5;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      if (progression > 0.73 && column > 8) {
        ctx.fillStyle = C.wefBlue;
      } else if (progression > 0.46 && (column + row) % 4 === 0) {
        ctx.fillStyle = C.signal;
      } else {
        ctx.fillStyle = "rgba(255,255,255,.78)";
      }
      ctx.fill();
    }
  }
}

function drawPortrait(ctx: Context, data: Content, box: Rect) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const outerRadius = box.width / 2 + 11;
  ctx.beginPath();
  ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.wefBlue;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, box.width / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = C.sky;
  ctx.fillRect(box.x, box.y, box.width, box.height);
  if (data.photo) {
    const scale = Math.max(box.width / data.photo.naturalWidth, box.height / data.photo.naturalHeight);
    const width = data.photo.naturalWidth * scale;
    const height = data.photo.naturalHeight * scale;
    ctx.drawImage(data.photo, cx - width / 2, cy - height / 2, width, height);
  } else {
    ctx.font = "700 136px Inter, sans-serif";
    ctx.fillStyle = C.navy;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(data.identity.initials, cx, cy);
  }
  ctx.restore();
}

function drawAffiliation(ctx: Context, data: Content) {
  const logo = data.logo;
  if (logo) {
    const maxWidth = 292;
    const scale = Math.min(maxWidth / logo.naturalWidth, 100 / logo.naturalHeight);
    const width = logo.naturalWidth * scale;
    const height = logo.naturalHeight * scale;
    ctx.drawImage(logo, 58, 39 + (100 - height) / 2, width, height);
  }
  ctx.fillStyle = C.wefBlue;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(382, 42, 2, 94);
  ctx.globalAlpha = 1;
  const x = 418;
  fittedText(ctx, "Longevity Economy", { x, y: 37, width: 600, height: 40 }, {
    size: 30, minSize: 27, color: C.navy, weight: 500, maxLines: 1,
  });
  const affiliation = data.fields.collaborationType === "taskforce"
    ? "Shapers Taskforce"
    : "Ambassador";
  fittedText(ctx, affiliation, { x, y: 78, width: 600, height: 68 }, {
    size: 47, minSize: 35, color: C.wefBlue, weight: 700, maxLines: 1, lineScale: 1.08,
  });
}

function drawIdentity(ctx: Context, data: Content, zones: SafeZones) {
  fittedText(ctx, data.identity.fullName.trim(), zones.name, {
    size: 63, minSize: 28, color: C.navy, weight: 700, align: "center", maxLines: 2, lineScale: 1.05,
  });
  const title = data.fields.title.trim();
  const country = data.fields.country.trim();
  if (title) {
    fittedText(ctx, title, {
      x: zones.details.x, y: zones.details.y, width: zones.details.width, height: 48,
    }, {
      size: 28, minSize: 18, color: C.graphite, weight: 600, align: "center", maxLines: 2, lineScale: 1.12,
    });
  }
  if (country) {
    fittedText(ctx, country, {
      x: zones.details.x, y: zones.details.y + 48, width: zones.details.width, height: 48,
    }, {
      size: 25, minSize: 17, color: C.slate, weight: 400, align: "center", maxLines: 2, lineScale: 1.12,
    });
  }
}

function drawQuote(ctx: Context, quote: string, box: Rect) {
  rounded(ctx, box.x, box.y, box.width, box.height, 22, C.navy);
  ctx.save();
  ctx.strokeStyle = "rgba(74,144,255,.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(box.x + 1, box.y + 1, box.width - 2, box.height - 2, 21);
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(box.x + 47, box.y + 48, 25, 0, Math.PI * 2);
  ctx.fillStyle = C.signal;
  ctx.fill();
  ctx.save();
  ctx.fillStyle = C.navy;
  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (const offset of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(box.x + 47 + offset, box.y + 43, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(box.x + 47 + offset, box.y + 48);
    ctx.lineTo(box.x + 47 + offset - 4, box.y + 55);
    ctx.stroke();
  }
  ctx.restore();

  fittedText(ctx, quote.trim(), {
    x: box.x + 87, y: box.y + 37, width: box.width - 143, height: box.height - 68,
  }, {
    size: 42, minSize: 22, color: C.white, weight: 500, maxLines: 6, lineScale: 1.17, verticalCenter: true,
  });
}

function orbit(ctx: Context, data: Content) {
  const zones = POSTER_SAFE_ZONES.orbit;
  ctx.fillStyle = C.mist;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  ctx.fillStyle = C.horizon;
  ctx.fillRect(0, 0, POSTER_WIDTH, 735);

  drawPopulationDots(ctx);
  drawAffiliation(ctx, data);

  // A direct, horizontal lifeline links the portrait to the voices below;
  // small nodes make the transition feel like shared generations, not an orbit.
  ctx.save();
  ctx.strokeStyle = C.wefBlue;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 692);
  ctx.lineTo(1008, 692);
  ctx.stroke();
  ctx.restore();
  for (const x of [72, 225, 855, 1008]) {
    ctx.beginPath();
    ctx.arc(x, 692, x === 72 || x === 1008 ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = C.wefBlue;
    ctx.fill();
  }

  drawPortrait(ctx, data, zones.portrait);
  drawIdentity(ctx, data, zones);
  drawQuote(ctx, data.fields.quote, zones.quote);
}

export async function renderOrbitPosterPng(options: {
  identity: PosterIdentity;
  fields: PosterFields;
  design: PosterDesignId;
  photo: HTMLImageElement | null;
  logoUrl: string;
}): Promise<{ blob: Blob; warning: string | null }> {
  await document.fonts.ready;
  const logo = await loadCanvasImage(options.logoUrl).catch(() => null);
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Your browser couldn't create the poster. Try another browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const data: Content = { identity: options.identity, fields: options.fields, photo: options.photo, logo };
  orbit(ctx, data);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result && result.type === "image/png" && result.size > 0) resolve(result);
      else reject(new Error("The PNG couldn't be generated. Please try again."));
    }, "image/png");
  });
  return {
    blob,
    warning: logo ? null : "The Longevity Economy logo couldn't load for this poster.",
  };
}
