import { useCallback, useEffect, useRef, useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { assertPosterDraftSaved, clearPendingDraft, emptyPosterDraft, enqueueAccountSave, keepPendingDraft, pendingDraft, POSTER_DRAFT_KEY, readPosterDraft, waitForAccountSaves, type PosterDraft } from "@/lib/poster/draft";

export type DraftSaveStatus = "loading" | "ready" | "saving" | "saved" | "error";

export function useAccountPosterDraft({ accountAutosave = true }: { accountAutosave?: boolean } = {}) {
  const clerk = useClerk();
  const { user } = useUser();
  const accountId = user?.id;
  const userRef = useRef(user);
  userRef.current = user;
  const [draft, setDraft] = useState(emptyPosterDraft);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<DraftSaveStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [reload, setReload] = useState(0);
  const mounted = useRef(true);
  const readyRef = useRef(false);
  const latest = useRef(draft);
  const saved = useRef("");
  const autosaveAllowed = useRef(true);
  const flushRef = useRef<(force?: boolean) => Promise<void>>(async () => {});

  const flush = useCallback(async (force = false) => {
    if (!readyRef.current || !autosaveAllowed.current || !accountId || clerk.user?.id !== accountId) return;
    const snapshot = readPosterDraft(latest.current);
    const serialized = JSON.stringify(snapshot);
    if (serialized === saved.current && !force) return;
    if (mounted.current) { setStatus("saving"); setError(null); }
    try {
      await enqueueAccountSave(accountId, async () => {
        if (clerk.user?.id !== accountId || JSON.stringify(latest.current) !== serialized || (saved.current === serialized && !force)) return;
        const account = userRef.current;
        if (!account || account.id !== accountId) return;
        const updated = await account.updateMetadata({
          unsafeMetadata: { ...account.unsafeMetadata, [POSTER_DRAFT_KEY]: snapshot },
        });
        assertPosterDraftSaved(updated.unsafeMetadata[POSTER_DRAFT_KEY], snapshot);
        saved.current = serialized;
        if (JSON.stringify(latest.current) === serialized) clearPendingDraft(accountId);
        else {
          keepPendingDraft(accountId, serialized, latest.current);
          // A user may undo back to the previous saved value while this write
          // is in flight. That still needs a new write once this one commits.
          void flushRef.current();
        }
        if (mounted.current && JSON.stringify(latest.current) === serialized) setStatus("saved");
      });
    } catch {
      if (mounted.current && (JSON.stringify(latest.current) === serialized || JSON.stringify(latest.current) === saved.current)) {
        setStatus("error");
        setError("Your latest changes haven't saved. Check your connection and retry.");
      }
    }
  }, [accountId, clerk]);
  flushRef.current = flush;

  useEffect(() => {
    if (!accountAutosave) {
      const sessionDraft = emptyPosterDraft();
      readyRef.current = true;
      autosaveAllowed.current = false;
      latest.current = sessionDraft;
      saved.current = JSON.stringify(sessionDraft);
      setDraft(sessionDraft);
      setReady(true);
      setStatus("ready");
      setError(null);
      setConflict(false);
      return () => { readyRef.current = false; };
    }
    let cancelled = false;
    readyRef.current = false;
    setReady(false);
    setStatus("loading");
    setError(null);
    const account = userRef.current;
    if (!accountId || !account) return;
    void waitForAccountSaves(accountId).then(() => account.reload()).then((freshAccount) => {
      if (cancelled || clerk.user?.id !== accountId) return;
      const value = freshAccount.unsafeMetadata[POSTER_DRAFT_KEY];
      const cloudDraft = readPosterDraft(value);
      const cloudVersion = JSON.stringify(cloudDraft);
      const recovery = pendingDraft(accountId);
      const restored = recovery?.draft ?? cloudDraft;
      const differs = JSON.stringify(restored) !== cloudVersion;
      const conflict = differs && recovery?.base !== cloudVersion;
      if (!differs) clearPendingDraft(accountId);
      autosaveAllowed.current = !conflict;
      setConflict(Boolean(conflict));
      latest.current = restored;
      saved.current = cloudVersion;
      readyRef.current = true;
      setDraft(restored);
      setReady(true);
      setStatus(conflict ? "error" : differs ? "saving" : value == null ? "ready" : "saved");
      if (conflict) setError("Details changed on another device. Your local draft is still here. Retry to save this version.");
    }).catch(() => {
      if (cancelled) return;
      setStatus("error");
      setError("We couldn't load your saved details. Retry before editing to keep them safe.");
    });
    return () => { cancelled = true; };
  }, [accountId, clerk, reload, accountAutosave]);

  const updateDraft = useCallback((update: (previous: PosterDraft) => PosterDraft) => {
    if (!readyRef.current) return;
    setDraft(previous => {
      const next = readPosterDraft(update(previous));
      latest.current = next;
      if (accountId && accountAutosave) keepPendingDraft(accountId, saved.current, next);
      return next;
    });
  }, [accountId, accountAutosave]);

  useEffect(() => {
    if (!accountAutosave || !ready || !autosaveAllowed.current || JSON.stringify(draft) === saved.current) return;
    setStatus("saving");
    const timer = window.setTimeout(() => { void flush(); }, 700);
    return () => clearTimeout(timer);
  }, [accountAutosave, draft, ready, flush]);

  useEffect(() => {
    mounted.current = true;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (accountAutosave && readyRef.current && JSON.stringify(latest.current) !== saved.current) {
        event.preventDefault();
        event.returnValue = "";
        void flush();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      mounted.current = false;
      window.removeEventListener("beforeunload", beforeUnload);
      // Navigating between app tabs also saves the latest draft, without waiting for the debounce.
      void flush();
    };
  }, [accountAutosave, flush]);

  return {
    draft, updateDraft, ready, status, error, conflict,
    retry: () => {
      if (readyRef.current) { autosaveAllowed.current = true; setConflict(false); void flush(true); }
      else setReload(value => value + 1);
    },
    useSavedVersion: () => {
      if (!accountId || !window.confirm("Discard this device's unsaved changes and load the version saved to your account?")) return;
      readyRef.current = false;
      autosaveAllowed.current = false;
      setReady(false);
      clearPendingDraft(accountId);
      setReload(value => value + 1);
    },
  };
}
