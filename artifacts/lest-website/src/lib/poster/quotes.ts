import { POSTER_REPORT_QUOTES } from "./types";

/** Cycle through the verified playbook lines without repeating the current one. */
export function nextPlaybookQuote(currentQuote: string): string {
  const index = POSTER_REPORT_QUOTES.findIndex(({ text }) => text === currentQuote.trim());
  return POSTER_REPORT_QUOTES[(index + 1) % POSTER_REPORT_QUOTES.length].text;
}
