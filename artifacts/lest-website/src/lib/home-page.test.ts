import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "@/pages/HomePage";

describe("home population reveal", () => {
  it("keeps the caption, quote and actions hidden until the population animation completes", () => {
    const markup = renderToStaticMarkup(createElement(HomePage, { onNavigate: () => {} }));

    expect(markup).toContain('data-testid="population-counter"');
    expect(markup).toContain(">0 billion</span>");
    expect(markup).not.toContain('data-testid="home-hero-followup"');
    expect(markup).not.toContain('data-testid="button-hero-meet-shapers"');
    expect(markup).not.toContain('data-testid="button-hero-explore-projects"');
  });
});
