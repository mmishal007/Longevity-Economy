import type { PosterDesignId, PosterFields, PosterIdentity } from "./types";
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;
export const POSTER_HEADER_FONT_SIZES = { heading: 36, affiliation: 51 } as const;
type Context = CanvasRenderingContext2D;
type Content = {identity: PosterIdentity; fields: PosterFields; photo: HTMLImageElement | null; logo: HTMLImageElement | null};
type PosterRect = {x: number; y: number; width: number; height: number};
type PosterSafeZones = {portrait: PosterRect; name: PosterRect; details: PosterRect; quote: PosterRect};
export const POSTER_SAFE_ZONES: Record<PosterDesignId, PosterSafeZones> = {
 orbit: {portrait:{x:340,y:213,width:400,height:400},name:{x:78,y:760,width:924,height:80},details:{x:78,y:852,width:924,height:104},quote:{x:64,y:1002,width:952,height:298}},
 editorial:{portrait:{x:64,y:944,width:224,height:260},name:{x:332,y:960,width:684,height:125},details:{x:332,y:1100,width:684,height:116},quote:{x:84,y:320,width:912,height:490}},
 ripple:{portrait:{x:78,y:330,width:350,height:390},name:{x:500,y:395,width:510,height:140},details:{x:500,y:548,width:510,height:170},quote:{x:70,y:900,width:940,height:390}},
 statement:{portrait:{x:64,y:1052,width:184,height:184},name:{x:282,y:1028,width:734,height:142},details:{x:282,y:1182,width:734,height:140},quote:{x:64,y:292,width:952,height:650}},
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

export function posterAffiliationLines(type: Content["fields"]["collaborationType"]): [string, string] {
  return ["LONGEVITY ECONOMY", type === "taskforce" ? "SHAPERS TASKFORCE" : "AMBASSADOR"];
}

export function posterAffiliationLabel(type: Content["fields"]["collaborationType"]): string {
  return posterAffiliationLines(type).join(" ");
}

export function profileDetailsY(nameY: number, renderedNameHeight: number): number {
  return nameY + renderedNameHeight + 12;
}
