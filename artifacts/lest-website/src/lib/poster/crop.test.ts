import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_CROP, normalizePhotoCrop, photoCropRect } from "./crop";
import { POSTER_SAFE_ZONES } from "./layout";

describe("on-device portrait crop geometry", () => {
  it("bounds controls and rejects non-finite values", () => {
    expect(normalizePhotoCrop({ x: -3, y: 5, zoom: 7 })).toEqual({ x: 0, y: 1, zoom: 3 });
    expect(normalizePhotoCrop({ x: NaN, y: Infinity, zoom: -Infinity })).toEqual(DEFAULT_PHOTO_CROP);
    expect(normalizePhotoCrop({ x: .2, y: .7, zoom: .5 }).zoom).toBe(1);
  });

  for (const [design, { portrait: box }] of Object.entries(POSTER_SAFE_ZONES)) {
    for (const [kind, naturalWidth, naturalHeight] of [
      ["portrait", 600, 1200], ["landscape", 1200, 600], ["square", 800, 800],
    ] as const) {
      it(`${design}: ${kind} defaults to the existing centered cover-fit`, () => {
        const image = { naturalWidth, naturalHeight };
        const rect = photoCropRect(image, box);
        const scale = Math.max(box.width / naturalWidth, box.height / naturalHeight);
        expect(rect.width).toBe(naturalWidth * scale);
        expect(rect.height).toBe(naturalHeight * scale);
        expect(rect.x).toBeCloseTo(box.x + (box.width - rect.width) / 2);
        expect(rect.y).toBeCloseTo(box.y + (box.height - rect.height) / 2);
      });

      it(`${design}: ${kind} fills its mask at every extreme position and zoom`, () => {
        for (const x of [0, .2, .5, .8, 1]) {
          for (const y of [0, .2, .5, .8, 1]) {
            for (const zoom of [1, 1.5, 3]) {
              const rect = photoCropRect({ naturalWidth, naturalHeight }, box, { x, y, zoom });
              expect(rect.x).toBeLessThanOrEqual(box.x + 1e-8);
              expect(rect.y).toBeLessThanOrEqual(box.y + 1e-8);
              expect(rect.x + rect.width).toBeGreaterThanOrEqual(box.x + box.width - 1e-8);
              expect(rect.y + rect.height).toBeGreaterThanOrEqual(box.y + box.height - 1e-8);
            }
          }
        }
      });

      it(`${design}: ${kind} can keep an off-centre subject inside the portrait`, () => {
        // A face marker at 20% / 25% of the source, initially lost at high zoom.
        const image = { naturalWidth, naturalHeight };
        const initial = photoCropRect(image, box, { x: .5, y: .5, zoom: 3 });
        const adjusted = photoCropRect(image, box, { x: .2, y: .25, zoom: 3 });
        const initialX = (initial.x + initial.width * .2 - box.x) / box.width;
        expect(initialX < 0 || initialX > 1).toBe(true);
        const visibleX = (adjusted.x + adjusted.width * .2 - box.x) / box.width;
        const visibleY = (adjusted.y + adjusted.height * .25 - box.y) / box.height;
        expect(visibleX).toBeCloseTo(.2);
        expect(visibleY).toBeCloseTo(.25);
        // Within the circle too, not only its bounding rectangle.
        expect(Math.hypot(visibleX - .5, visibleY - .5)).toBeLessThan(.5);
      });
    }
  }
});
