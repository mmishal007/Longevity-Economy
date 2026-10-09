import { DEFAULT_POSTER_QUOTE, POSTER_DESIGNS, POSTER_FIELD_MAX_LENGTH, type PosterDesignId, type PosterFields } from "./types";

export const POSTER_DRAFT_KEY = "longevityPoster";
export const POSTER_CAPTION_MAX_LENGTH = 1500;

export interface PosterDraft {
  version: 1;
  fields: PosterFields;
  design: PosterDesignId;
  /** null keeps the automatically generated caption; an empty string is a custom caption. */
  caption: string | null;
}

export function emptyPosterDraft(): PosterDraft {
  return {
    version: 1,
    fields: { title: "", country: "", quote: DEFAULT_POSTER_QUOTE, collaborationType: "ambassador" },
    design: "orbit",
    caption: null,
  };
}

export function readPosterDraft(value: unknown): PosterDraft {
  if (value === undefined || value === null) return emptyPosterDraft();
  if (typeof value !== "object") throw new Error("Saved poster details could not be read.");
  const draft = value as Partial<PosterDraft>;
  if (draft.version !== 1 || !POSTER_DESIGNS.some(({ id }) => id === draft.design) || !draft.fields) {
    throw new Error("Saved poster details could not be read.");
  }
  for (const field of ["title", "country", "quote"] as const) {
    if (typeof draft.fields[field] !== "string" || draft.fields[field].length > POSTER_FIELD_MAX_LENGTH[field]) {
      throw new Error("Saved poster details could not be read.");
    }
  }
  const collaborationType = draft.fields.collaborationType ?? "ambassador";
  if (collaborationType !== "taskforce" && collaborationType !== "ambassador") {
    throw new Error("Saved poster details could not be read.");
  }
  // Clerk metadata merges remove keys set to null. A missing caption therefore
  // means the automatic caption, just like null; it is not a damaged draft.
  const caption = draft.caption ?? null;
  if (caption !== null && (typeof caption !== "string" || caption.length > POSTER_CAPTION_MAX_LENGTH)) {
    throw new Error("Saved poster details could not be read.");
  }
  // Deliberately select text settings only: never persist identity, photos or PNGs.
  return {
    version: 1,
    fields: { title: draft.fields.title, country: draft.fields.country, quote: draft.fields.quote, collaborationType },
    design: draft.design as PosterDesignId,
    caption,
  };
}

export function createSaveQueue() {
  let tail = Promise.resolve();
  return (write: () => Promise<void>) => {
    const next = tail.catch(() => {}).then(write);
    tail = next;
    return next;
  };
}

export function assertPosterDraftSaved(value: unknown, expected: PosterDraft) {
  if (value == null || JSON.stringify(readPosterDraft(value)) !== JSON.stringify(readPosterDraft(expected))) {
    throw new Error("The account did not confirm the latest poster details.");
  }
}

const accountWrites = new Map<string, Promise<void>>();

export function enqueueAccountSave(accountId: string, write: () => Promise<void>) {
  const next = (accountWrites.get(accountId) ?? Promise.resolve()).catch(() => {}).then(write);
  accountWrites.set(accountId, next);
  const clear = () => { if (accountWrites.get(accountId) === next) accountWrites.delete(accountId); };
  void next.then(clear, clear);
  return next;
}

export async function waitForAccountSaves(accountId: string) {
  await accountWrites.get(accountId)?.catch(() => {});
}

function recoveryKey(accountId: string) { return `lest:poster-pending:${accountId}`; }

export function keepPendingDraft(accountId: string, base: string, draft: PosterDraft) {
  try {
    sessionStorage.setItem(recoveryKey(accountId), JSON.stringify({ base, draft: readPosterDraft(draft) }));
  } catch {
    // Storage may be unavailable in private browsers. Cloud saving still works;
    // the beforeunload warning protects unsaved changes while the editor is open.
  }
}

export function pendingDraft(accountId: string): { base: string; draft: PosterDraft } | null {
  try {
    const raw = sessionStorage.getItem(recoveryKey(accountId));
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value.base !== "string") return null;
    return { base: value.base, draft: readPosterDraft(value.draft) };
  } catch { return null; }
}

export function clearPendingDraft(accountId: string) {
  try { sessionStorage.removeItem(recoveryKey(accountId)); } catch { /* Cloud data remains authoritative. */ }
}
