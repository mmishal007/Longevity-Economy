import { afterEach, describe, expect, it, vi } from "vitest";
import { getPosterIdentity, initialsForName, MAX_REPLACEMENT_PHOTO_BYTES, validateReplacementPhoto } from "./model";
import { resolveProfilePhoto } from "./images";
import { downloadPoster, isPosterReady, posterFilename, sharePoster } from "./actions";
import { POSTER_HEIGHT, POSTER_WIDTH, POSTER_HEADER_FONT_SIZES, POSTER_SAFE_ZONES, posterAffiliationLabel, posterAffiliationLines, posterSafeZonesAreSeparated, profileDetailsY, wrapPosterText } from "./render";
import { POSTER_FIELD_MAX_LENGTH, POSTER_REPORT_QUOTES } from "./types";

const pngSignature = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const png = new Blob([pngSignature], { type: "image/png" });
const ready = { status: "ready" as const, blob: png, url: "blob:preview" };

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("eligibility and account identity", () => {
  it("only makes an identity for signed-in accounts", () => {
    expect(getPosterIdentity(null)).toBeNull();
    expect(getPosterIdentity({ isSignedIn: false, fullName: "Test Person" })).toBeNull();
  });
  it("reuses the actual account name and photo", () => {
    expect(getPosterIdentity({ isSignedIn: true, fullName: "  Test Person  ", hasImage: true, imageUrl: "https://example.com/avatar.png" }))
      .toEqual({ fullName: "Test Person", initials: "TP", profileImageUrl: "https://example.com/avatar.png", nameUsesFallback: false });
  });
  it("uses account name parts and excludes generated default avatars", () => {
    expect(getPosterIdentity({ isSignedIn: true, firstName: "Test", lastName: "Person", hasImage: false, imageUrl: "https://example.com/default.png" }))
      .toMatchObject({ fullName: "Test Person", initials: "TP", profileImageUrl: null });
  });
  it("explicitly marks missing names rather than using email data", () => {
    expect(getPosterIdentity({ isSignedIn: true })).toMatchObject({ fullName: "Community member", nameUsesFallback: true });
    expect(initialsForName("Test Middle Person")).toBe("TP");
    expect(initialsForName("Ana")).toBe("AN");
    expect(initialsForName("")).toBe("LE");
  });
  it("uses initials when profile photos are missing or cannot load", async () => {
    const load = vi.fn().mockRejectedValue(new Error("CORS or decode failure"));
    expect(await resolveProfilePhoto(null, load)).toMatchObject({ image: null });
    expect(load).not.toHaveBeenCalled();
    expect(await resolveProfilePhoto("https://example.com/avatar.png", load)).toMatchObject({ image: null, message: expect.stringContaining("initials") });
  });
  it("uses a successfully decoded profile image", async () => {
    const image = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;
    expect(await resolveProfilePhoto("profile", async () => image)).toEqual({ image, message: null });
  });
});

describe("playbook quote suggestions", () => {
  it("offers three concise report excerpts with source pages, within the poster limit", () => {
    expect(POSTER_REPORT_QUOTES).toHaveLength(3);
    for (const { text, source } of POSTER_REPORT_QUOTES) {
      expect(text.length).toBeLessThanOrEqual(POSTER_FIELD_MAX_LENGTH.quote);
      expect(source).toMatch(/2026 Playbook · p\. [345]/);
    }
  });
});

describe("local photo validation", () => {
  it.each([
    ["image/png", pngSignature],
    ["image/jpeg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0])],
    ["image/webp", new Uint8Array([0x52, 0x49, 0x46, 0x46, 20, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])],
  ])("accepts %s signatures", async (type, bytes) => {
    expect(await validateReplacementPhoto(new File([bytes], "photo", { type }))).toEqual({ valid: true, mimeType: type });
  });
  it("rejects non-image and mismatched MIME files", async () => {
    expect(await validateReplacementPhoto(new File(["not an image"], "photo.png", { type: "image/png" }))).toMatchObject({ valid: false });
    expect(await validateReplacementPhoto(new File([pngSignature], "photo.jpg", { type: "image/jpeg" }))).toMatchObject({ valid: false });
  });
  it("rejects empty or oversized files and accepts the 10 MB boundary", async () => {
    expect(await validateReplacementPhoto(new File([], "photo.png", { type: "image/png" }))).toMatchObject({ valid: false });
    const oversized = new Uint8Array(MAX_REPLACEMENT_PHOTO_BYTES + 1);
    expect(await validateReplacementPhoto(new File([oversized], "photo.png", { type: "image/png" }))).toMatchObject({ valid: false });
    const boundary = new Uint8Array(MAX_REPLACEMENT_PHOTO_BYTES);
    boundary.set(pngSignature);
    expect(await validateReplacementPhoto(new File([boundary], "photo.png", { type: "image/png" }))).toMatchObject({ valid: true });
  });
});

describe("poster output and text fitting", () => {
  it("prints the selected membership title across poster designs", () => {
    expect(posterAffiliationLabel("taskforce")).toBe("LONGEVITY ECONOMY SHAPERS TASKFORCE");
    expect(posterAffiliationLabel("ambassador")).toBe("LONGEVITY ECONOMY AMBASSADOR");
    expect(posterAffiliationLines("taskforce")).toEqual(["LONGEVITY ECONOMY", "SHAPERS TASKFORCE"]);
    expect(posterAffiliationLines("ambassador")).toEqual(["LONGEVITY ECONOMY", "AMBASSADOR"]);
  });
  it("increases both poster header font sizes by exactly 50 percent", () => {
    expect(POSTER_HEADER_FONT_SIZES.heading).toBe(24 * 1.5);
    expect(POSTER_HEADER_FONT_SIZES.affiliation).toBe(34 * 1.5);
  });
  it.each(Object.entries(POSTER_SAFE_ZONES))("keeps %s portraits and every text region separated and within the PNG", (_design, zones) => {
    expect(posterSafeZonesAreSeparated(zones)).toBe(true);
  });
  it.each(Object.entries(POSTER_SAFE_ZONES))("puts %s title and country directly after the actual name height", (_design, zones) => {
    for (const nameHeight of [33.6, 62.4, zones.name.height]) {
      const detailsTop = profileDetailsY(zones.name.y, nameHeight);
      expect(detailsTop - (zones.name.y + nameHeight)).toBeCloseTo(12);
      expect(detailsTop + 118).toBeLessThanOrEqual(zones.details.y + zones.details.height);
    }
  });
  it("uses the requested PNG dimensions", () => {
    expect([POSTER_WIDTH, POSTER_HEIGHT]).toEqual([1080, 1350]);
  });
  it("does not export loading, stale, missing or non-PNG output", () => {
    expect(isPosterReady(ready)).toBe(true);
    expect(isPosterReady({ ...ready, status: "loading" })).toBe(false);
    expect(isPosterReady({ ...ready, status: "error" })).toBe(false);
    expect(isPosterReady({ ...ready, url: null })).toBe(false);
    expect(isPosterReady({ ...ready, blob: new Blob([], { type: "image/png" }) })).toBe(false);
    expect(isPosterReady({ ...ready, blob: new Blob(["wrong"], { type: "text/plain" }) })).toBe(false);
    expect(() => downloadPoster({ ...ready, status: "loading" }, "Test Person")).toThrow("ready");
  });
  it("wraps unbroken long labels without losing characters", () => {
    const ctx = { measureText: (value: string) => ({ width: value.length * 10 } as TextMetrics) };
    const value = "averylongnamewithoutspaces".repeat(5);
    const lines = wrapPosterText(ctx, value, 100);
    expect(lines.join("")).toBe(value);
    expect(lines.every((line) => ctx.measureText(line).width <= 100)).toBe(true);
    expect(wrapPosterText(ctx, "one two\nthree", 70)).toEqual(["one two", "three"]);
  });
});

describe("download and native file-share fallbacks", () => {
  it("downloads the actual PNG with an independent, cleaned-up URL", () => {
    vi.useFakeTimers();
    const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal("document", { createElement: vi.fn(() => link), body: { appendChild: vi.fn() } });
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:download");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    downloadPoster(ready, "Test Person");
    expect(create).toHaveBeenCalledWith(png);
    expect(link.href).toBe("blob:download");
    expect(link.download).toBe("longevity-test-person.png");
    expect(link.click).toHaveBeenCalledOnce();
    expect(link.remove).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(10000);
    expect(revoke).toHaveBeenCalledWith("blob:download");
    expect(posterFilename("  ")).toBe("longevity-poster.png");
  });
  it("uses native sharing only when PNG file sharing is supported", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const canShare = vi.fn().mockReturnValue(true);
    const download = vi.fn();
    expect(await sharePoster(ready, "Test Person", "My caption", { navigator: { share, canShare }, download })).toBe("shared");
    const data = share.mock.calls[0][0] as ShareData;
    expect(data.files?.[0]).toMatchObject({ type: "image/png", name: "longevity-test-person.png" });
    expect(data.text).toBe("My caption");
    expect(download).not.toHaveBeenCalled();
  });
  it("downloads when native file sharing is unsupported", async () => {
    const download = vi.fn();
    const share = vi.fn();
    expect(await sharePoster(ready, "Test Person", "Caption", { navigator: { share, canShare: () => false }, download })).toBe("downloaded");
    expect(share).not.toHaveBeenCalled();
    expect(download).toHaveBeenCalledOnce();
  });
  it("downloads when native file sharing throws", async () => {
    const download = vi.fn();
    const share = vi.fn().mockRejectedValue(new Error("Device share unavailable"));
    expect(await sharePoster(ready, "Test Person", "Caption", { navigator: { share, canShare: () => true }, download })).toBe("downloaded");
    expect(download).toHaveBeenCalledOnce();
  });
  it("respects share cancellation without downloading", async () => {
    const download = vi.fn();
    const share = vi.fn().mockRejectedValue({ name: "AbortError" });
    expect(await sharePoster(ready, "Test Person", "Caption", { navigator: { share, canShare: () => true }, download })).toBe("cancelled");
    expect(download).not.toHaveBeenCalled();
  });
  it("rejects sharing before the PNG is ready", async () => {
    const share = vi.fn();
    await expect(sharePoster({ ...ready, status: "loading" }, "Test Person", "", { navigator: { share, canShare: () => true } })).rejects.toThrow("ready");
    expect(share).not.toHaveBeenCalled();
  });
});
