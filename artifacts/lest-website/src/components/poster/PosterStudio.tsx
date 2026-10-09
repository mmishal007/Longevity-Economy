import { useCallback, useEffect, useRef, useState } from "react";
import PosterStudioView from "./PosterStudioView";
import { DEFAULT_POSTER_QUOTE, POSTER_FIELD_MAX_LENGTH, POSTER_NAME_MAX_LENGTH, type PosterAction, type PosterFields, type PosterIdentity, type PosterStatus } from "@/lib/poster/types";
import { initialsForName, validateReplacementPhoto } from "@/lib/poster/model";
import { loadCanvasImage, resolveProfilePhoto } from "@/lib/poster/images";
import { renderPosterPng } from "@/lib/poster/render";
import { downloadPoster, isPosterReady, sharePoster } from "@/lib/poster/actions";
import { useAccountPosterDraft } from "@/hooks/useAccountPosterDraft";
import { POSTER_CAPTION_MAX_LENGTH } from "@/lib/poster/draft";
import { DEFAULT_PHOTO_CROP, normalizePhotoCrop, type PosterPhotoCrop } from "@/lib/poster/crop";

function suggestedCaption(identity: PosterIdentity, fields: PosterFields) {
  const context = [fields.title.trim(), fields.country.trim()].filter(Boolean).join(" · ");
  return [identity.fullName, context, "", fields.quote.trim() || DEFAULT_POSTER_QUOTE,
    "", "#LongevityEconomy"].join("\n");
}

export default function PosterStudio({ identity, mode = "account" }: { identity: PosterIdentity; mode?: "account" | "manual" }) {
  const isManual = mode === "manual";
  const { draft, updateDraft, ready: draftReady, status: draftStatus, error: draftError, retry: retrySave, conflict: draftConflict, useSavedVersion } = useAccountPosterDraft({ accountAutosave: !isManual });
  const fields = draft.fields;
  const selectedDesign = draft.design;
  const [manualName, setManualName] = useState("");
  const posterIdentity = isManual
    ? { ...identity, fullName: manualName, initials: initialsForName(manualName), nameUsesFallback: !manualName.trim() }
    : identity;
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  // Deliberately excluded from account drafts and browser recovery storage.
  const [photoCrop, setPhotoCrop] = useState<PosterPhotoCrop>({ ...DEFAULT_PHOTO_CROP });
  const [photoMode, setPhotoMode] = useState<"profile" | "replacement" | "initials">("initials");
  const [photoBusy, setPhotoBusy] = useState(!isManual);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<PosterStatus>("loading");
  const [statusMessage, setStatusMessage] = useState("Preparing your personal poster…");
  const [output, setOutput] = useState<{ blob: Blob; url: string } | null>(null);
  const caption = draft.caption ?? suggestedCaption(posterIdentity, fields);
  const [action, setAction] = useState<PosterAction>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const generation = useRef(0);
  const photoRequest = useRef(0);
  const replacementUrl = useRef<string | null>(null);
  const previewUrl = useRef<string | null>(null);

  const invalidate = useCallback(() => {
    generation.current += 1;
    setStatus("loading");
    setStatusMessage("Updating your poster…");
    setActionMessage(null);
  }, []);

  const restoreProfilePhoto = useCallback(async () => {
    const request = ++photoRequest.current;
    invalidate();
    setPhotoBusy(true);
    setPhotoMessage("Loading your profile photo…");
    const result = await resolveProfilePhoto(identity.profileImageUrl);
    if (request !== photoRequest.current) return;
    if (replacementUrl.current) URL.revokeObjectURL(replacementUrl.current);
    replacementUrl.current = null;
    setPhoto(result.image);
    setPhotoCrop({ ...DEFAULT_PHOTO_CROP });
    setPhotoMode(result.image ? "profile" : "initials");
    setPhotoMessage(result.message);
    setPhotoBusy(false);
  }, [identity.profileImageUrl, invalidate]);

  useEffect(() => {
    if (isManual) return;
    void restoreProfilePhoto();
    return () => { photoRequest.current += 1; };
  }, [restoreProfilePhoto, isManual]);

  useEffect(() => {
    if (photoBusy || !draftReady) return;
    const request = ++generation.current;
    setStatus("loading");
    setStatusMessage("Rendering your 1080 × 1350 PNG…");
    const timer = setTimeout(async () => {
      try {
        const result = await renderPosterPng({
          identity: posterIdentity, fields, design: selectedDesign, photo, photoCrop,
          logoUrl: `${import.meta.env.BASE_URL}longevity-economy-lockup.png`,
        });
        if (request !== generation.current) return;
        const url = URL.createObjectURL(result.blob);
        if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = url;
        setOutput({ blob: result.blob, url });
        setStatus("ready");
        const warnings = [
          posterIdentity.nameUsesFallback ? (isManual ? "Enter your name to download your badge." : "Your account has no name yet. Add it in your account settings to personalise this poster.") : null,
          result.warning,
        ].filter(Boolean).join(" ");
        setStatusMessage(warnings || "Your poster is ready to download or share.");
      } catch (error) {
        if (request !== generation.current) return;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "The poster couldn't be created. Try choosing another design.");
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      generation.current += 1;
    };
  }, [posterIdentity.fullName, posterIdentity.initials, posterIdentity.nameUsesFallback, isManual, fields, selectedDesign, photo, photoCrop, photoBusy, draftReady]);

  useEffect(() => () => {
    photoRequest.current += 1;
    generation.current += 1;
    if (replacementUrl.current) URL.revokeObjectURL(replacementUrl.current);
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
  }, []);

  async function selectPhoto(file: File) {
    const request = ++photoRequest.current;
    invalidate();
    setPhotoBusy(true);
    setPhotoMessage("Checking your replacement photo…");
    let url: string | null = null;
    try {
      const validation = await validateReplacementPhoto(file);
      if (request !== photoRequest.current) return;
      if (!validation.valid) {
        setPhotoMessage(validation.message);
        return;
      }
      url = URL.createObjectURL(file);
      const decodedPhoto = await loadCanvasImage(url);
      if (request !== photoRequest.current) {
        URL.revokeObjectURL(url);
        return;
      }
      if (replacementUrl.current) URL.revokeObjectURL(replacementUrl.current);
      replacementUrl.current = url;
      setPhoto(decodedPhoto);
      setPhotoCrop({ ...DEFAULT_PHOTO_CROP });
      setPhotoMode("replacement");
      setPhotoMessage("This photo is used only for your poster. Your account photo has not changed.");
    } catch {
      if (url) URL.revokeObjectURL(url);
      if (request === photoRequest.current) setPhotoMessage("This photo couldn't be decoded. Your previous photo is unchanged; try another image.");
    } finally {
      if (request === photoRequest.current) setPhotoBusy(false);
    }
  }

  const currentOutput = { status, blob: output?.blob ?? null, url: output?.url ?? null };
  const canExport = draftReady && isPosterReady(currentOutput) && !photoBusy && !action && (!isManual || Boolean(posterIdentity.fullName.trim()));

  function handleDownload() {
    if (!canExport) return;
    try {
      downloadPoster(currentOutput, posterIdentity.fullName);
      setActionMessage("Your PNG download has started. You can share it from your device.");
    } catch {
      setActionMessage("The download couldn't start. Please try again.");
    }
  }

  async function handleShare() {
    if (!canExport) return;
    setAction("share");
    setActionMessage("Opening your device's sharing options…");
    try {
      const result = await sharePoster(currentOutput, posterIdentity.fullName, caption);
      setActionMessage(result === "shared" ? "Your poster was shared." : result === "cancelled"
        ? "Sharing was cancelled. Your poster is still ready."
        : "Your poster was downloaded. You can share the PNG from your device.");
    } catch {
      setActionMessage("Sharing and downloading couldn't start. Please try the Download PNG button.");
    } finally {
      setAction(null);
    }
  }

  async function copyCaption() {
    if (action || !caption.trim()) return;
    setAction("copy");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(caption);
      setActionMessage("Caption copied to clipboard.");
    } catch {
      setActionMessage("The caption couldn't be copied automatically. Select the caption above and copy it manually.");
    } finally {
      setAction(null);
    }
  }

  return (
    <PosterStudioView
      identity={posterIdentity} fields={fields} selectedDesign={selectedDesign}
      manualName={isManual} draftPersistence={isManual ? "session" : "account"}
      onManualNameChange={(value) => { invalidate(); setManualName(value.slice(0, POSTER_NAME_MAX_LENGTH)); }}
      draftReady={draftReady} draftStatus={draftStatus} draftError={draftError} onRetrySave={retrySave}
      draftConflict={draftConflict} onUseSavedVersion={useSavedVersion}
      onFieldChange={(field, value) => {
        invalidate();
        updateDraft(previous => ({ ...previous, fields: { ...previous.fields, [field]: field === "collaborationType" ? (value === "ambassador" ? "ambassador" : "taskforce") : value.slice(0, POSTER_FIELD_MAX_LENGTH[field]) } }));
      }}
      onDesignChange={(design) => {
        if (design === selectedDesign) return;
        invalidate();
        updateDraft(previous => ({ ...previous, design }));
      }}
      previewUrl={output?.url ?? null} canExport={canExport} status={status} statusMessage={statusMessage}
      photoMode={photoMode} photoPreviewUrl={photo?.src ?? null} photoBusy={photoBusy} photoMessage={photoMessage}
      photoCrop={photoCrop} onPhotoCropChange={(crop) => {
        if (!photo || photoBusy) return;
        invalidate();
        setPhotoCrop(normalizePhotoCrop(crop));
      }}
      onSelectPhoto={(file) => { void selectPhoto(file); }}
      onRestorePhoto={() => { void restoreProfilePhoto(); }}
      caption={caption} onCaptionChange={(value) => {
        updateDraft(previous => ({ ...previous, caption: value.slice(0, POSTER_CAPTION_MAX_LENGTH) }));
        setActionMessage(null);
      }}
      action={action} actionMessage={actionMessage}
      onDownload={handleDownload} onShare={() => { void handleShare(); }} onCopyCaption={() => { void copyCaption(); }}
    />
  );
}
