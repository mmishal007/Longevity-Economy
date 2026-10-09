import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest.json";
import PlaybookAssetsLibrary from "@/components/playbook-assets/PlaybookAssetsLibrary";

describe("playbook asset library", () => {
  const assets = manifest.groups.flatMap((group) => group.assets);

  it("includes every supplied asset once, with complete downloadable collections", () => {
    expect(manifest.groups).toHaveLength(9);
    expect(assets).toHaveLength(37);
    expect(new Set(assets.map((asset) => asset.id)).size).toBe(37);
    expect(statSync(resolve("public", manifest.bundle)).size).toBe(manifest.bundleBytes);
    for (const group of manifest.groups) {
      expect(statSync(resolve("public", group.bundle)).size).toBe(group.bundleBytes);
    }
    for (const asset of assets) {
      expect(statSync(resolve("public", asset.file)).size).toBe(asset.bytes);
      expect(existsSync(resolve("public", asset.preview))).toBe(true);
    }
  });

  it("renders original-file downloads and small previews without an account", () => {
    const html = renderToStaticMarkup(createElement(PlaybookAssetsLibrary));
    expect(html.match(/data-testid="asset-card-/g)).toHaveLength(37);
    expect(html.match(/data-testid="link-download-collection-/g)).toHaveLength(9);
    expect(html).toContain('data-testid="link-download-all-playbook-assets"');
    const imageSources = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((match) => match[1]);
    expect(imageSources).toHaveLength(37);
    expect(imageSources.every((src) => src.endsWith(".webp"))).toBe(true);
    for (const asset of assets) {
      expect(html).toContain(asset.file);
      expect(html).toContain(`download="${asset.filename}"`);
    }
  });
});
