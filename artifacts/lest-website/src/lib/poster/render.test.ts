import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderPosterPng } from "./render";
import { loadCanvasImage } from "./images";
import { DEFAULT_POSTER_QUOTE, POSTER_DESIGNS } from "./types";
import { POSTER_SAFE_ZONES } from "./layout";
import { photoCropRect } from "./crop";

vi.mock("./images", () => ({ loadCanvasImage: vi.fn() }));

const pngSignature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
let painted: string[];
let drawImage: ReturnType<typeof vi.fn>;
let canvas: { width: number; height: number; getContext: ReturnType<typeof vi.fn>; toBlob: ReturnType<typeof vi.fn> };

beforeEach(() => {
  painted = [];
  drawImage = vi.fn();
  const context = new Proxy<Record<string, unknown>>({ font: "16px Inter" }, {
    get(target, key: string) {
      if (key === "drawImage") return drawImage;
      if (key === "measureText") return (value: string) => {
        const size = Number(String(target.font).match(/(\d+(?:\.\d+)?)px/)?.[1] || 16);
        return {
          width: Array.from(value).length * size * .5,
          actualBoundingBoxLeft: 0, actualBoundingBoxRight: Array.from(value).length * size * .5,
          actualBoundingBoxAscent: size * .75, actualBoundingBoxDescent: size * .2,
        };
      };
      if (key === "fillText") return (value: string, x: number, y: number) => {
        expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
        painted.push(value);
      };
      return target[key] ?? (() => {});
    },
  });
  canvas = {
    width: 0, height: 0,
    getContext: vi.fn(() => context),
    toBlob: vi.fn((callback: BlobCallback, type: string) => callback(new Blob([pngSignature], { type }))),
  };
  vi.stubGlobal("document", {
    fonts: { ready: Promise.resolve(), load: vi.fn().mockResolvedValue([]) },
    createElement: vi.fn(() => canvas),
  });
  vi.mocked(loadCanvasImage).mockResolvedValue({ naturalWidth: 600, naturalHeight: 190 } as HTMLImageElement);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("approved production poster renderers", () => {
  for (const { id } of POSTER_DESIGNS) {
    it.each([
      ["portrait", 600, 1200], ["landscape", 1200, 600], ["square", 800, 800],
    ])(`${id} passes the selected crop to its actual %s portrait drawing`, async (_kind, width, height) => {
      const photo = { naturalWidth: width, naturalHeight: height } as HTMLImageElement;
      const crop = { x: .2, y: .25, zoom: 2 };
      await renderPosterPng({
        design: id,
        identity: { fullName: "Harper Ellis", initials: "HE", profileImageUrl: null, nameUsesFallback: false },
        fields: { title: "", country: "", quote: DEFAULT_POSTER_QUOTE, collaborationType: "ambassador" },
        photo, photoCrop: crop, logoUrl: "/longevity-economy-lockup.png",
      });
      const rect = photoCropRect(photo, POSTER_SAFE_ZONES[id].portrait, crop);
      expect(drawImage).toHaveBeenCalledWith(photo, rect.x, rect.y, rect.width, rect.height);
      expect(drawImage.mock.calls.filter(args => args[0] === photo)).toHaveLength(1);
      expect(painted).not.toContain("HE");
    });
    it.each(["taskforce", "ambassador"] as const)(`${id} exports the real fields and %s affiliation`, async (collaborationType) => {
      const result = await renderPosterPng({
        design: id,
        identity: { fullName: "Harper Ellis", initials: "HE", profileImageUrl: null, nameUsesFallback: false },
        fields: { title: "Community builder", country: "Madrid, Spain", quote: DEFAULT_POSTER_QUOTE, collaborationType },
        photo: null, logoUrl: "/longevity-economy-lockup.png",
      });
      const content = painted.join(" ").toUpperCase();
      expect(content).toContain("HARPER ELLIS");
      expect(painted).toContain("HE");
      expect(content).toContain("COMMUNITY BUILDER");
      expect(content).toContain("MADRID, SPAIN");
      expect(content).toContain(DEFAULT_POSTER_QUOTE.toUpperCase());
      expect(content).toContain(collaborationType === "taskforce" ? "SHAPERS TASKFORCE" : "AMBASSADOR");
      expect(content).not.toContain("ALEX MORGAN");
      expect([canvas.width, canvas.height]).toEqual([1080, 1350]);
      expect(result.blob.type).toBe("image/png");
      expect(result.blob.size).toBeGreaterThan(0);
      expect(result.warning).toBeNull();
      expect(loadCanvasImage).toHaveBeenCalledWith("/longevity-economy-lockup.png");
    });
  }

  it("warns when a logo cannot load but still produces an identifiable poster", async () => {
    vi.mocked(loadCanvasImage).mockRejectedValue(new Error("Offline"));
    const result = await renderPosterPng({
      design: "statement",
      identity: { fullName: "Harper Ellis", initials: "HE", profileImageUrl: null, nameUsesFallback: false },
      fields: { title: "", country: "", quote: DEFAULT_POSTER_QUOTE, collaborationType: "ambassador" },
      photo: null, logoUrl: "/longevity-economy-lockup.png",
    });
    expect(result.warning).toContain("logo could not load");
    expect(result.blob.type).toBe("image/png");
    expect(painted.join(" ").toUpperCase()).toContain("LONGEVITY ECONOMY AMBASSADOR");
  });
});
