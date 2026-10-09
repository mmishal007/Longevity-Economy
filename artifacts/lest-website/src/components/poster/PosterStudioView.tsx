import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  Check,
  ChevronRight,
  Clipboard,
  ImagePlus,
  LoaderCircle,
  RotateCcw,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  POSTER_DESIGNS,
  POSTER_NAME_MAX_LENGTH,
  POSTER_FIELD_MAX_LENGTH,
  type PosterStudioViewProps,
} from "@/lib/poster/types";
import "./poster-studio.css";
import { nextPlaybookQuote } from "@/lib/poster/quotes";
import { POSTER_CAPTION_MAX_LENGTH } from "@/lib/poster/draft";
import { DEFAULT_PHOTO_CROP } from "@/lib/poster/crop";

function InitialAvatar({ initials }: { initials: string }) {
  return <span className="poster-avatar-fallback" aria-hidden="true">{initials || "LE"}</span>;
}

export default function PosterStudioView({
  draftReady = true,
  draftStatus = "ready",
  draftError,
  onRetrySave,
  draftConflict = false,
  onUseSavedVersion,
  manualName = false,
  onManualNameChange,
  draftPersistence = "account",
  identity,
  fields,
  onFieldChange,
  selectedDesign,
  onDesignChange,
  previewUrl,
  canExport,
  status,
  statusMessage,
  photoMode,
  photoPreviewUrl,
  photoBusy,
  photoMessage,
  photoCrop,
  onPhotoCropChange,
  onSelectPhoto,
  onRestorePhoto,
  caption,
  onCaptionChange,
  action,
  actionMessage,
  onDownload,
  onShare,
  onCopyCaption,
}: PosterStudioViewProps) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => { setImageFailed(false); }, [identity.profileImageUrl]);
  const exportBusy = action === "share";
  const actionsDisabled = !canExport || exportBusy;
  const photoLabel = photoMode === "replacement"
    ? "Using your replacement photo"
    : photoMode === "profile"
      ? "Using your profile picture"
      : "Using your initials";
  const showProfileImage = Boolean(identity.profileImageUrl) && !imageFailed;

  return (
    <section className="poster-studio" aria-labelledby="poster-studio-title" data-testid="poster-studio">
      <header className="poster-studio__intro">
        <div className="poster-studio__intro-copy">
          <p className="poster-kicker"><Sparkles size={14} aria-hidden="true" /> My Space / Community studio</p>
          <h2 id="poster-studio-title">Your personalized longevity badge</h2>
          <p className="poster-studio__lede">
            Put your perspective on longer lives into a poster worth sharing.
          </p>
        </div>
        <div className="poster-identity" aria-label={`Poster identity: ${identity.fullName}`}>
          <span className="poster-identity__avatar">
            {showProfileImage
              ? <img src={identity.profileImageUrl ?? undefined} alt="" onError={() => setImageFailed(true)} />
              : <InitialAvatar initials={identity.initials} />}
          </span>
          <span className="poster-identity__copy">
            <span className="poster-identity__eyebrow">Made by</span>
            <strong>{identity.fullName || identity.initials || "Community member"}</strong>
          </span>
        </div>
      </header>

      <div className="poster-account-save" role="status" aria-live="polite" data-testid="poster-autosave" data-state={draftStatus}>
        <span>
          {draftPersistence === "session" ? "Your details stay in this session. Download your badge before leaving."
            : draftStatus === "loading" ? "Loading your saved details…"
            : draftStatus === "saving" ? "Saving to your account…"
            : draftStatus === "saved" ? "Saved to your account"
            : draftStatus === "error" ? draftError
            : "Your text and chosen design save automatically to your account."}
        </span>
        {draftStatus === "error" && onRetrySave && <button type="button" className="poster-button poster-button--quiet" onClick={onRetrySave}>{draftConflict ? "Save this version" : "Retry"}</button>}
        {draftConflict && onUseSavedVersion && <button type="button" className="poster-button poster-button--quiet" onClick={onUseSavedVersion}>Use account version</button>}
      </div>

      <div className="poster-studio__layout">
        <div className="poster-studio__controls">
          <section className="poster-panel poster-photo-panel" aria-labelledby="photo-heading">
            <div className="poster-panel__heading">
              <span className="poster-step">01</span>
              <div>
                <h2 id="photo-heading">Your portrait</h2>
                <p>Choose how you want to show up.</p>
              </div>
            </div>
            {manualName && (
              <label className="poster-field" style={{ marginBottom: "1rem" }}>
                <span className="poster-field__label">Your name</span>
                <input type="text" value={identity.fullName} maxLength={POSTER_NAME_MAX_LENGTH}
                  data-testid="input-poster-name" autoComplete="name" required
                  placeholder="Name to appear on your badge"
                  onChange={event => onManualNameChange?.(event.currentTarget.value)} />
              </label>
            )}
            <div className="poster-photo-control">
              <div className="poster-photo-control__identity">
                <span className="poster-photo-control__avatar">
                  {photoPreviewUrl
                    ? <img src={photoPreviewUrl} alt="Selected poster portrait" />
                    : <InitialAvatar initials={identity.initials} />}
                </span>
                <span>
                  <strong>{photoLabel}</strong>
                  <small>{photoMode === "initials" ? "Your initials keep the layout personal." : "Only used in this poster preview."}</small>
                </span>
              </div>
              <div className="poster-photo-control__actions">
                <label className={`poster-button poster-button--quiet${photoBusy ? " is-busy" : ""}`}>
                  {photoBusy ? <LoaderCircle size={16} className="poster-spin" aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
                  <span>{photoBusy ? "Checking photo…" : "Replace photo"}</span>
                  <input
                    className="poster-file-input"
                    type="file"
                    data-testid="input-poster-photo"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Choose a replacement photo"
                    disabled={photoBusy}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) onSelectPhoto(file);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
                {!manualName && photoMode !== "profile" && (
                   <button className="poster-button poster-button--text" type="button" onClick={onRestorePhoto} disabled={photoBusy} data-testid="button-restore-profile-photo">
                    <RotateCcw size={14} aria-hidden="true" /> Restore profile
                  </button>
                )}
              </div>
            </div>
            <p className="poster-helper">JPEG, PNG or WebP · up to 10 MB. Your photo stays in this browser session.</p>
            <fieldset hidden style={{ display: "none" }} className="poster-crop-controls" disabled={photoBusy || !photoPreviewUrl}
              aria-describedby="poster-crop-help" data-testid="controls-poster-crop">
              <legend>Frame your face</legend>
              <p id="poster-crop-help" className="poster-helper">
                {photoPreviewUrl ? "Adjust the sliders and check your poster preview. Use touch or arrow keys. Zoom in if a position slider has no visible effect."
                  : "Choose a photo to adjust its framing. Your initials need no crop."}
                {" "}The same framing applies to all four designs and stays in this session.
              </p>
              {([
                { key: "x", label: "Horizontal position", min: 0, max: 1, step: .01, start: "Left", end: "Right" },
                { key: "y", label: "Vertical position", min: 0, max: 1, step: .01, start: "Top", end: "Bottom" },
                { key: "zoom", label: "Zoom", min: 1, max: 3, step: .05, start: "1×", end: "3×" },
              ] as const).map(control => (
                <label className="poster-crop-control" key={control.key}>
                  <span className="poster-field__label">{control.label}
                    <span data-testid={`text-poster-crop-${control.key}`}>
                      {control.key === "zoom" ? `${photoCrop.zoom.toFixed(2)}×` : `${Math.round(photoCrop[control.key] * 100)}%`}
                    </span>
                  </span>
                  <input type="range" min={control.min} max={control.max} step={control.step}
                    value={photoCrop[control.key]} aria-label={control.label}
                    aria-valuetext={control.key === "zoom" ? `${photoCrop.zoom.toFixed(2)} times`
                      : `${Math.round(photoCrop[control.key] * 100)} percent from ${control.start.toLowerCase()}`}
                    data-testid={`input-poster-crop-${control.key}`}
                    onChange={event => onPhotoCropChange({ ...photoCrop, [control.key]: Number(event.currentTarget.value) })} />
                  <span className="poster-crop-control__ends" aria-hidden="true"><span>{control.start}</span><span>{control.end}</span></span>
                </label>
              ))}
              <button type="button" className="poster-button poster-button--quiet" data-testid="button-reset-poster-crop"
                onClick={() => onPhotoCropChange({ ...DEFAULT_PHOTO_CROP })}>
                <RotateCcw size={14} aria-hidden="true" /> Reset framing
              </button>
            </fieldset>
            {photoMessage && <p className="poster-feedback" role="status" aria-live="polite">{photoMessage}</p>}
          </section>

          <section className="poster-panel poster-fields-panel" aria-labelledby="details-heading">
            <div className="poster-panel__heading">
              <span className="poster-step">02</span>
              <div>
                <h2 id="details-heading">Your words</h2>
                <p>Say what matters to you.</p>
              </div>
            </div>
            <div className="poster-fields">
              <div className="poster-field poster-field--membership">
                <label className="poster-membership-control">
                  <input
                    type="checkbox"
                    name="poster-taskforce-member"
                    checked={fields.collaborationType === "taskforce"}
                    disabled={!draftReady}
                    data-testid="input-poster-taskforce-member"
                    onChange={event => onFieldChange("collaborationType", event.currentTarget.checked ? "taskforce" : "ambassador")}
                  />
                  <span>I am an official Longevity Economy Task Force member.</span>
                </label>
              </div>
              <label className="poster-field">
                <span className="poster-field__label">Title</span>
                <input
                  type="text"
                  value={fields.title}
                  maxLength={POSTER_FIELD_MAX_LENGTH.title}
                  disabled={!draftReady}
                  onChange={(event) => onFieldChange("title", event.currentTarget.value)}
                  placeholder="Your role or title"
                  aria-label="Poster title"
                />
                <span className="poster-field__count">{fields.title.length}/{POSTER_FIELD_MAX_LENGTH.title}</span>
              </label>
              <label className="poster-field poster-field--country">
                <span className="poster-field__label">City &amp; Country</span>
                <input
                  type="text"
                  value={fields.country}
                  maxLength={POSTER_FIELD_MAX_LENGTH.country}
                  disabled={!draftReady}
                  onChange={(event) => onFieldChange("country", event.currentTarget.value)}
                  placeholder="Where you call home (eg. Madrid, Spain)"
                  aria-label="City &amp; Country"
                />
                <span className="poster-field__count">{fields.country.length}/{POSTER_FIELD_MAX_LENGTH.country}</span>
              </label>
              <div className="poster-field poster-field--quote">
                <label className="poster-field__label" htmlFor="poster-longevity-quote">What's your longevity quote?</label>
                <div className="poster-quote-input">
                  <textarea
                    id="poster-longevity-quote"
                    value={fields.quote}
                    maxLength={POSTER_FIELD_MAX_LENGTH.quote}
                    disabled={!draftReady}
                    onChange={(event) => onFieldChange("quote", event.currentTarget.value)}
                    placeholder="A thought you want others to carry with them"
                    rows={3}
                    aria-describedby="poster-quote-help"
                  />
                  <span className="poster-field__count">{fields.quote.length}/{POSTER_FIELD_MAX_LENGTH.quote}</span>
                </div>
                <button
                  type="button"
                  className="poster-button poster-button--quiet poster-inspire-button"
                  data-testid="button-inspire-quote"
                  disabled={!draftReady}
                  onClick={() => onFieldChange("quote", nextPlaybookQuote(fields.quote))}
                >
                  <Sparkles size={16} aria-hidden="true" /> Inspire me
                </button>
                <p className="poster-quote-help" id="poster-quote-help">Get a quote from the playbook, then edit it—or write your own.</p>
              </div>
            </div>
          </section>

          <section className="poster-panel poster-design-panel" aria-labelledby="design-heading">
            <div className="poster-panel__heading">
              <span className="poster-step">03</span>
              <div>
                <h2 id="design-heading">Choose a look</h2>
                <p>Four ways to frame your point of view.</p>
              </div>
            </div>
            <div className="poster-design-grid" role="group" aria-label="Poster design">
              {POSTER_DESIGNS.map((design, index) => (
                <button
                  key={design.id}
                  type="button"
                  className={`poster-design-choice poster-design-choice--${design.id}${selectedDesign === design.id ? " is-selected" : ""}`}
                  data-testid={`button-poster-design-${design.id}`}
                  aria-pressed={selectedDesign === design.id}
                  onClick={() => onDesignChange(design.id)}
                  disabled={!draftReady}
                >
                  <span className="poster-design-art" aria-hidden="true">
                    <span className="poster-design-art__portrait" />
                    <span className="poster-design-art__line poster-design-art__line--one" />
                    <span className="poster-design-art__line poster-design-art__line--two" />
                    <span className="poster-design-art__mark">{String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="poster-design-choice__text">
                    <strong>{design.name}</strong>
                    <small>{design.description}</small>
                  </span>
                  <span className="poster-design-choice__check" aria-hidden="true">{selectedDesign === design.id && <Check size={13} />}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="poster-studio__preview-column" aria-label="Poster preview and sharing">
          <section className="poster-preview-panel" aria-labelledby="preview-heading">
            <div className="poster-preview-panel__top">
              <div>
                <p className="poster-kicker">Your finished piece</p>
                <h2 id="preview-heading">Preview</h2>
              </div>
              <span className={`poster-status-pill poster-status-pill--${status}`} role="status" aria-live="polite">
                <span className="poster-status-pill__dot" />
                {status === "loading" ? "Preparing" : status === "error" ? "Needs attention" : "Ready"}
              </span>
            </div>
            <div className={`poster-canvas${status === "loading" ? " is-loading" : ""}`}>
              {previewUrl ? (
                <img src={previewUrl} alt={`Poster preview for ${identity.fullName || "your profile"}`} data-testid="poster-preview" />
              ) : (
                <div className="poster-canvas__placeholder" role={status === "loading" ? "status" : undefined} aria-live="polite">
                  {status === "loading" ? (
                    <>
                      <span className="poster-skeleton poster-skeleton--portrait" />
                      <span className="poster-skeleton poster-skeleton--title" />
                      <span className="poster-skeleton poster-skeleton--copy" />
                    </>
                  ) : (
                    <>
                      <span className="poster-canvas__placeholder-mark"><ImagePlus size={21} /></span>
                      <strong>{status === "error" ? "Preview unavailable" : "Your poster takes shape here"}</strong>
                      <span>{status === "error" ? "Check the message below and try adjusting your poster." : "Add a few details to see your design."}</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <p className="poster-preview-note">Share-ready PNG · 1080 × 1350 px</p>
            {statusMessage && (
              <p className={`poster-feedback${status === "error" ? " poster-feedback--error" : ""}`} role={status === "error" ? "alert" : "status"} aria-live={status === "error" ? "assertive" : "polite"}>
                {statusMessage}
              </p>
            )}
            <div className="poster-export-actions">
              <button className="poster-button poster-button--primary" type="button" onClick={onDownload} disabled={actionsDisabled} aria-label="Download poster as PNG" data-testid="button-poster-download">
                {exportBusy ? <LoaderCircle className="poster-spin" size={17} aria-hidden="true" /> : <ArrowDownToLine size={17} aria-hidden="true" />}
                <span>{exportBusy ? "Preparing…" : "Download PNG"}</span>
              </button>
              <button className="poster-button poster-button--share" type="button" onClick={onShare} disabled={actionsDisabled} data-testid="button-poster-share">
                <Share2 size={16} aria-hidden="true" /><span>Share</span><ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
            {actionMessage && (
              <p className="poster-feedback" role="status" aria-live="polite">
                {action === "share" && exportBusy && <LoaderCircle className="poster-inline-spin" size={14} aria-hidden="true" />}
                {actionMessage}
              </p>
            )}
          </section>

          <section className="poster-caption-panel" aria-labelledby="caption-heading">
            <div className="poster-caption-panel__heading">
              <span className="poster-caption-panel__icon"><Clipboard size={16} aria-hidden="true" /></span>
              <div>
                <h2 id="caption-heading">Your share caption</h2>
                <p>Ready when you are. Make it your own.</p>
              </div>
            </div>
            <label className="poster-sr-only" htmlFor="poster-caption">Share caption</label>
            <textarea
              id="poster-caption"
              aria-describedby="poster-caption-length"
              className="poster-caption-input"
              maxLength={POSTER_CAPTION_MAX_LENGTH}
              disabled={!draftReady}
              value={caption}
              onChange={(event) => onCaptionChange(event.currentTarget.value)}
              rows={4}
            />
            <p id="poster-caption-length" className="poster-quote-help">{caption.length}/{POSTER_CAPTION_MAX_LENGTH} characters</p>
            <button className="poster-button poster-button--copy" type="button" onClick={onCopyCaption} disabled={!draftReady || !!action || !caption.trim()}>
              {action === "copy" ? <LoaderCircle size={15} className="poster-spin" aria-hidden="true" /> : <Clipboard size={15} aria-hidden="true" />}
              <span>{action === "copy" ? "Copying…" : "Copy caption"}</span>
            </button>
            {action === "copy" && actionMessage && <span className="poster-sr-only" role="status" aria-live="polite">{actionMessage}</span>}
          </section>
        </aside>
      </div>
    </section>
  );
}
