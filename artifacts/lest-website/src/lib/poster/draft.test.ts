import { afterEach, describe, expect, it, vi } from "vitest";
import { assertPosterDraftSaved, clearPendingDraft, createSaveQueue, emptyPosterDraft, enqueueAccountSave, keepPendingDraft, pendingDraft, POSTER_CAPTION_MAX_LENGTH, readPosterDraft, waitForAccountSaves } from "./draft";

afterEach(() => vi.unstubAllGlobals());

describe("account poster drafts", () => {
  it("marks a save successful only when the account confirms the submitted record", () => {
    const draft = { ...emptyPosterDraft(), caption: "Latest caption" };
    expect(() => assertPosterDraftSaved(draft, draft)).not.toThrow();
    expect(() => assertPosterDraftSaved(emptyPosterDraft(), draft)).toThrow();
  });

  it("does not treat missing metadata as a successful save, even for a default draft", () => {
    expect(() => assertPosterDraftSaved(undefined, emptyPosterDraft())).toThrow();
  });
  it("starts with defaults only when no saved draft exists", () => {
    expect(readPosterDraft(undefined)).toEqual(emptyPosterDraft());
    expect(() => readPosterDraft({ version: 2 })).toThrow();
  });

  it("restores all text and design settings, including an intentionally blank caption", () => {
    const draft = { ...emptyPosterDraft(), fields: { title: "Community builder", country: "Madrid, Spain", quote: "My own quote", collaborationType: "ambassador" as const }, design: "ripple" as const, caption: "" };
    expect(readPosterDraft(draft)).toEqual(draft);
  });

  it("restores existing drafts when the account metadata merge omits the automatic caption", () => {
    const draft = {
      ...emptyPosterDraft(),
      fields: { title: "Community builder", country: "Madrid, Spain", quote: "My own quote", collaborationType: "taskforce" as const },
      design: "editorial" as const,
    };
    const { caption: _caption, ...stored } = draft;
    expect(readPosterDraft(stored)).toEqual(draft);
    expect(() => assertPosterDraftSaved(stored, draft)).not.toThrow();
  });

  it("does not confirm a custom caption save if the account omits that caption", () => {
    const { caption: _caption, ...stored } = emptyPosterDraft();
    expect(() => assertPosterDraftSaved(stored, { ...emptyPosterDraft(), caption: "Custom caption" })).toThrow();
    expect(() => readPosterDraft({ ...stored, caption: 123 })).toThrow();
  });

  it("never includes account identity, photos or generated files", () => {
    const draft = { ...emptyPosterDraft(), name: "Example", photo: "blob:photo", png: "blob:poster" };
    expect(readPosterDraft(draft)).toEqual(emptyPosterDraft());
  });

  it("defaults unconfirmed and older missing membership choices to ambassador, and rejects unknown choices", () => {
    const fields = { title: "", country: "", quote: "A quote" };
    expect(emptyPosterDraft().fields.collaborationType).toBe("ambassador");
    expect(readPosterDraft({ ...emptyPosterDraft(), fields }).fields.collaborationType).toBe("ambassador");
    expect(readPosterDraft({ ...emptyPosterDraft(), fields: { ...fields, collaborationType: "taskforce" } }).fields.collaborationType).toBe("taskforce");
    expect(() => readPosterDraft({ ...emptyPosterDraft(), fields: { ...fields, collaborationType: "unknown" } })).toThrow();
  });

  it("rejects oversized or invalid saved data rather than overwriting it with defaults", () => {
    expect(() => readPosterDraft({ ...emptyPosterDraft(), caption: "x".repeat(POSTER_CAPTION_MAX_LENGTH + 1) })).toThrow();
    expect(() => readPosterDraft({ ...emptyPosterDraft(), fields: { title: 123, country: "", quote: "" } })).toThrow();
    expect(() => readPosterDraft({ ...emptyPosterDraft(), design: "unknown" })).toThrow();
  });

  it("serializes writes and recovers after a failed request", async () => {
    const enqueue = createSaveQueue();
    const calls: string[] = [];
    const first = enqueue(async () => { calls.push("first"); throw new Error("Offline"); });
    const second = enqueue(async () => { calls.push("second"); });
    await expect(first).rejects.toThrow("Offline");
    await second;
    expect(calls).toEqual(["first", "second"]);
  });

  it("waits for earlier saves before a remounted editor loads that account", async () => {
    let finish!: () => void;
    const gate = new Promise<void>(resolve => { finish = resolve; });
    const save = enqueueAccountSave("account-a", () => gate);
    let loaded = false;
    const load = waitForAccountSaves("account-a").then(() => { loaded = true; });
    await Promise.resolve();
    expect(loaded).toBe(false);
    finish();
    await Promise.all([save, load]);
    expect(loaded).toBe(true);
  });

  it("keeps pending recovery text isolated by account and clears it after syncing", () => {
    const values = new Map<string, string>();
    vi.stubGlobal("sessionStorage", {
      setItem: (key: string, value: string) => values.set(key, value),
      getItem: (key: string) => values.get(key) ?? null,
      removeItem: (key: string) => values.delete(key),
    });
    const draft = { ...emptyPosterDraft(), caption: "Custom caption" };
    keepPendingDraft("account-a", "previous-version", draft);
    expect(pendingDraft("account-a")).toEqual({ base: "previous-version", draft });
    expect(pendingDraft("account-b")).toBeNull();
    clearPendingDraft("account-a");
    expect(pendingDraft("account-a")).toBeNull();
  });
});
