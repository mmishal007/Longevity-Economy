import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PosterStudioView from "@/components/poster/PosterStudioView";
import type { PosterStudioViewProps } from "./types";
import { DEFAULT_PHOTO_CROP } from "./crop";

const props: PosterStudioViewProps = {
  identity: { fullName: "Alex Example", initials: "AE", profileImageUrl: null, nameUsesFallback: false },
  fields: { title: "Community builder", country: "Madrid, Spain", quote: "My own draft.", collaborationType: "ambassador" },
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
  photoCrop: { ...DEFAULT_PHOTO_CROP },
  onPhotoCropChange: () => {},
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
  it("provides labeled native touch and keyboard crop sliders, disabled for initials", () => {
    const markup = renderToStaticMarkup(createElement(PosterStudioView, props));
    expect(markup).toMatch(/<fieldset[^>]*disabled=""/);
    expect(markup).toContain("Your initials need no crop");
    const withPhoto = renderToStaticMarkup(createElement(PosterStudioView, {
      ...props, photoPreviewUrl: "blob:local-photo", photoMode: "replacement",
      photoCrop: { x: .2, y: .8, zoom: 2 },
    }));
    expect(withPhoto).not.toMatch(/<fieldset[^>]*disabled/);
    for (const label of ["Horizontal position", "Vertical position", "Zoom"]) {
      expect(withPhoto).toContain(`aria-label="${label}"`);
    }
    expect(withPhoto.match(/type="range"/g)).toHaveLength(3);
    expect(withPhoto).toContain('value="0.2"');
    expect(withPhoto).toContain('value="0.8"');
    expect(withPhoto).toContain('value="2"');
    expect(withPhoto).toContain('data-testid="button-reset-poster-crop"');
    const busy = renderToStaticMarkup(createElement(PosterStudioView, { ...props, photoPreviewUrl: "blob:photo", photoBusy: true }));
    expect(busy).toMatch(/<fieldset[^>]*disabled=""/);
  });
  it("uses a single membership checkbox to set the poster affiliation", () => {
    const markup = renderToStaticMarkup(createElement(PosterStudioView, props));
    expect(markup).toContain('data-testid="input-poster-taskforce-member"');
    expect(markup).toContain('type="checkbox"');
    expect(markup).toContain("I am an official Longevity Economy Task Force member.");
    expect(markup).not.toContain("When unchecked, your poster says");
    expect(markup).not.toContain('type="radio"');
    expect(markup).not.toContain("Type of collaboration");
    const memberMarkup = renderToStaticMarkup(createElement(PosterStudioView, {
      ...props,
      fields: { ...props.fields, collaborationType: "taskforce" },
    }));
    expect(memberMarkup).toContain('name="poster-taskforce-member"');
    expect(memberMarkup).toMatch(/<input\b[^>]*type="checkbox"[^>]*checked=""/);
  });

  it("prevents editing until the account draft is loaded", () => {
    const markup = renderToStaticMarkup(createElement(PosterStudioView, { ...props, draftReady: false, draftStatus: "loading" }));
    expect(markup).toContain("Loading your saved details…");
    expect(markup).toMatch(/<textarea[^>]*id="poster-longevity-quote"[^>]*disabled=""/);
  });

  it("shows save confirmation and a retry action when saving fails", () => {
    expect(renderToStaticMarkup(createElement(PosterStudioView, { ...props, draftStatus: "saved" }))).toContain("Saved to your account");
    const failed = renderToStaticMarkup(createElement(PosterStudioView, { ...props, draftStatus: "error", draftError: "Try again", onRetrySave: () => {} }));
    expect(failed).toContain("Try again");
    expect(failed).toContain(">Retry</button>");
  });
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
