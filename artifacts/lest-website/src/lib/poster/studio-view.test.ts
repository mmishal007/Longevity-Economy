import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PosterStudioView from "@/components/poster/PosterStudioView";
import type { PosterStudioViewProps } from "./types";

const props: PosterStudioViewProps = {
  identity: { fullName: "Alex Example", initials: "AE", profileImageUrl: null, nameUsesFallback: false },
  fields: { title: "Community builder", country: "Madrid, Spain", quote: "My own draft." },
  onFieldChange: () => {},
  selectedDesign: "orbit",
  onDesignChange: () => {},
  previewUrl: null,
  canExport: false,
  status: "loading",
  statusMessage: "",
  photoMode: "initials",
  photoPreviewUrl: null,
  photoBusy: false,
  photoMessage: null,
  onSelectPhoto: () => {},
  onRestorePhoto: () => {},
  caption: "",
  onCaptionChange: () => {},
  action: null,
  actionMessage: null,
  onDownload: () => {},
  onShare: () => {},
  onCopyCaption: () => {},
};

describe("poster studio quote controls", () => {
  it("shows one editable quote field and the Inspire me action, not a preview of quote choices", () => {
    const markup = renderToStaticMarkup(createElement(PosterStudioView, props));
    const quoteField = markup.indexOf('<textarea id="poster-longevity-quote"');
    const inspireButton = markup.indexOf("Inspire me");

    expect(quoteField).toBeGreaterThanOrEqual(0);
    expect(inspireButton).toBeGreaterThan(quoteField);
    expect(markup).toContain('data-testid="button-inspire-quote"');
    expect(markup).toContain("My own draft.</textarea>");
    expect(markup).toContain("Get a quote from the playbook, then edit it—or write your own.");
    expect(markup).not.toContain("Choose a quote from the playbook");
  });

  it("labels the location field City & Country with the requested example", () => {
    const markup = renderToStaticMarkup(createElement(PosterStudioView, props));
    expect(markup).toContain("City &amp; Country");
    expect(markup).toContain('aria-label="City &amp; Country"');
    expect(markup).toContain('placeholder="Where you call home (eg. Madrid, Spain)"');
    expect(markup).toContain('value="Madrid, Spain"');
  });
});
