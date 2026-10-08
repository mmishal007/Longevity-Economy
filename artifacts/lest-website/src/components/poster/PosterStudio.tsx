import { useCallback, useEffect, useRef, useState } from "react";
import PosterStudioView from "./PosterStudioView";
import { DEFAULT_POSTER_QUOTE, POSTER_FIELD_MAX_LENGTH, type PosterAction, type PosterDesignId, type PosterFields, type PosterIdentity, type PosterStatus } from "@/lib/poster/types";
import { validateReplacementPhoto } from "@/lib/poster/model";
import { loadCanvasImage, resolveProfilePhoto } from "@/lib/poster/images";
import { renderPosterPng } from "@/lib/poster/render";
import { downloadPoster, isPosterReady, sharePoster } from "@/lib/poster/actions";

function suggestedCaption(identity: PosterIdentity, fields: PosterFields) {
  const context = [fields.title.trim(), fields.country.trim()].filter(Boolean).join(" · ");
  return [identity.fullName, context, "", fields.quote.trim() || DEFAULT_POSTER_QUOTE,
    "", "#LongevityEconomy"].join("\n");
}

export default function PosterStudio({ identity }: { identity: PosterIdentity }) {
  const [fields, setFields] = useState<PosterFields>({ title: "", country: "", quote: DEFAULT_POSTER_QUOTE });
  const [selectedDesign, setSelectedDesign] = useState<PosterDesignId>("orbit");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoMode, setPhotoMode] = useState<"profile" | "replacement" | "initials">("initials");
  const [photoBusy, setPhotoBusy] = useState(true);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<PosterStatus>("loading");
  const [statusMessage, setStatusMessage] = useState("Preparing your personal poster…");
  const [output, setOutput] = useState<{ blob: Blob; url: string } | null>(null);
  const [caption, setCaption] = useState(() => suggestedCaption(identity, fields));
  const [action, setAction] = useState<PosterAction>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const generation = useRef(0);
  const photoRequest = useRef(0);
  const replacementUrl = useRef<string | null>(null);
  const previewUrl = useRef<string | null>(null);
  const captionEdited = useRef(false);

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
    setPhotoMode(result.image ? "profile" : "initials");
    setPhotoMessage(result.message);
    setPhotoBusy(false);
  }, [identity.profileImageUrl, invalidate]);

  useEffect(() => {
    void restoreProfilePhoto();
    return () => { photoRequest.current += 1; };
  }, [restoreProfilePhoto]);

  useEffect(() => {
    if (!captionEdited.current) setCaption(suggestedCaption(identity, fields));
  }, [identity.fullName, fields]);

  useEffect(() => {
    if (photoBusy) return;
    const request = ++generation.current;
    setStatus("loading");
    setStatusMessage("Rendering your 1080 × 1350 PNG…");
    const timer = setTimeout(async () => {
      try {
        const result = await renderPosterPng({
          identity, fields, design: selectedDesign, photo,
          logoUrl: `${import.meta.env.BASE_URL}logo.svg`,
        });
        if (request !== generation.current) return;
        const url = URL.createObjectURL(result.blob);
        if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = url;
        setOutput({ blob: result.blob, url });
        setStatus("ready");
        const warnings = [
          identity.nameUsesFallback ? "Your account has no name yet. Add it in your account settings to personalise this poster." : null,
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
  }, [identity.fullName, identity.initials, identity.nameUsesFallback, fields, selectedDesign, photo, photoBusy]);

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
  const canExport = isPosterReady(currentOutput) && !photoBusy && !action;

  function handleDownload() {
    if (!canExport) return;
    try {
      downloadPoster(currentOutput, identity.fullName);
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
      const result = await sharePoster(currentOutput, identity.fullName, caption);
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
      identity={identity} fields={fields} selectedDesign={selectedDesign}
      onFieldChange={(field, value) => {
        invalidate();
        setFields((previous) => ({ ...previous, [field]: value.slice(0, POSTER_FIELD_MAX_LENGTH[field]) }));
      }}
      onDesignChange={(design) => {
        if (design === selectedDesign) return;
        invalidate();
        setSelectedDesign(design);
      }}
      previewUrl={output?.url ?? null} canExport={canExport} status={status} statusMessage={statusMessage}
      photoMode={photoMode} photoPreviewUrl={photo?.src ?? null} photoBusy={photoBusy} photoMessage={photoMessage}
      onSelectPhoto={(file) => { void selectPhoto(file); }}
      onRestorePhoto={() => { void restoreProfilePhoto(); }}
      caption={caption} onCaptionChange={(value) => {
        captionEdited.current = true;
        setCaption(value);
        setActionMessage(null);
      }}
      action={action} actionMessage={actionMessage}
      onDownload={handleDownload} onShare={() => { void handleShare(); }} onCopyCaption={() => { void copyCaption(); }}
    />
  );
}
