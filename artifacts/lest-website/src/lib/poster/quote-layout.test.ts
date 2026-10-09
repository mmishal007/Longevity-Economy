import { describe, expect, it, vi } from "vitest";
import { drawAdaptiveQuote, fitQuote } from "./quote-layout";
import { DEFAULT_POSTER_QUOTE } from "./types";

function context() {
  const ctx = {
    font: "500 16px Inter", textAlign: "left", textBaseline: "alphabetic",
    measureText(value: string) {
      const size = Number(ctx.font.match(/(\d+)px/)?.[1] || 16);
      return {
        width: Array.from(value).length * size * .5,
        actualBoundingBoxLeft: 0, actualBoundingBoxRight: Array.from(value).length * size * .5,
        actualBoundingBoxAscent: size * .8, actualBoundingBoxDescent: size * .2,
      } as TextMetrics;
    },
    save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), rect: vi.fn(), clip: vi.fn(), fillText: vi.fn(),
  };
  return ctx as unknown as CanvasRenderingContext2D;
}

const boxes = [
  ["Orbit", 809, 230],
  ["Editorial", 912, 490],
  ["Ripple", 828, 248],
  ["Statement", 908, 518],
] as const;

describe("adaptive quote typography", () => {
  it.each(boxes)("%s enlarges short quotes and shrinks long quotes", (_name, width, height) => {
    const ctx = context();
    const short = fitQuote(ctx, "Longer lives. Shared opportunity.", width, height);
    const medium = fitQuote(ctx, DEFAULT_POSTER_QUOTE, width, height);
    const long = fitQuote(ctx, `${DEFAULT_POSTER_QUOTE} `.repeat(4).slice(0, 280), width, height);
    expect(short.fontSize).toBeGreaterThan(medium.fontSize);
    expect(medium.fontSize).toBeGreaterThan(long.fontSize);
    for (const result of [short, medium, long]) {
      expect(result.width).toBeLessThanOrEqual(width);
      expect(result.height).toBeLessThanOrEqual(height);
    }
  });

  it.each(boxes)("%s keeps every character of long, multiline and unbroken quotes", (_name, width, height) => {
    for (const quote of ["W".repeat(280), "Live longer.\nConnect more.\nBuild a shared future.", `${DEFAULT_POSTER_QUOTE} `.repeat(4).slice(0, 280)]) {
      const result = fitQuote(context(), quote, width, height);
      expect(result.lines.join("").replace(/\s/g, "")).toBe(quote.replace(/\s/g, ""));
      expect(result.height).toBeLessThanOrEqual(height);
      expect(result.width).toBeLessThanOrEqual(width);
    }
  });

  it("fills Ripple more prominently than its previous 43px quote", () => {
    const result = fitQuote(context(), DEFAULT_POSTER_QUOTE, 828, 248);
    expect(result.fontSize).toBeGreaterThan(43);
    expect(result.height / 248).toBeGreaterThan(.8);
  });

  it("balances remaining vertical space instead of leaving it all under the quote", () => {
    const ctx = context();
    const box = { x: 128, y: 1012, width: 828, height: 248 };
    const layout = drawAdaptiveQuote(ctx, DEFAULT_POSTER_QUOTE, box, "#18263F")!;
    const calls = vi.mocked(ctx.fillText).mock.calls;
    const top = calls[0][2] - layout.ascent;
    const lastBaseline = calls[calls.length - 1][2];
    const bottom = lastBaseline + layout.fontSize * .2;
    expect(top).toBeGreaterThanOrEqual(box.y);
    expect(bottom).toBeLessThanOrEqual(box.y + box.height);
    expect(top - box.y).toBeCloseTo(box.y + box.height - bottom);
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it("does not reserve a descender below a final line that has none", () => {
    const ctx = context();
    const measure = ctx.measureText.bind(ctx);
    ctx.measureText = (value) => ({
      ...measure(value),
      actualBoundingBoxDescent: /[gypqj]/.test(value)
        ? Number(ctx.font.match(/(\d+)px/)?.[1]) * .2 : 0,
    });
    const result = fitQuote(ctx, "young lives\nTomorrow we build", 828, 248);
    expect(result.lines.at(-1)).toMatch(/build$/);
    expect(result.height).toBeCloseTo((result.lines.length - 1) * result.lineHeight + result.fontSize * .8);
  });
});
