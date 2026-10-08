import { describe, expect, it } from "vitest";
import { nextPlaybookQuote } from "./quotes";
import { POSTER_REPORT_QUOTES } from "./types";

describe("Inspire me", () => {
  it("fills an empty or custom quote with a verified playbook line", () => {
    expect(nextPlaybookQuote("")).toBe(POSTER_REPORT_QUOTES[0].text);
    expect(nextPlaybookQuote("My own perspective")).toBe(POSTER_REPORT_QUOTES[0].text);
  });

  it("offers another quote on each click and cycles through all choices", () => {
    POSTER_REPORT_QUOTES.forEach(({ text }, index) => {
      expect(nextPlaybookQuote(text)).toBe(POSTER_REPORT_QUOTES[(index + 1) % POSTER_REPORT_QUOTES.length].text);
      expect(nextPlaybookQuote(text)).not.toBe(text);
    });
  });

  it("recognises the current quote despite surrounding whitespace", () => {
    expect(nextPlaybookQuote(` ${POSTER_REPORT_QUOTES[0].text}\n`)).toBe(POSTER_REPORT_QUOTES[1].text);
  });
});
