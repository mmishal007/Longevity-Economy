export const POSTER_DESIGNS = [
  { id: "orbit", name: "Orbit", description: "Midnight blue with concentric rings." },
  { id: "editorial", name: "Editorial", description: "Warm linen with a portrait panel." },
  { id: "ripple", name: "Ripple", description: "Overlapping waves in blue and green." },
  { id: "statement", name: "Statement", description: "A bold green colour-blocked layout." },
] as const;

export type PosterDesignId = (typeof POSTER_DESIGNS)[number]["id"];
export const POSTER_COLLABORATION_TYPES = [
  { value: "taskforce", label: "Longevity Economy Shapers Taskforce" },
  { value: "ambassador", label: "Longevity Ambassador" },
] as const;
export type PosterCollaborationType = (typeof POSTER_COLLABORATION_TYPES)[number]["value"];
export type PosterFields = {
  title: string;
  country: string;
  quote: string;
  collaborationType: PosterCollaborationType;
};
export const POSTER_NAME_MAX_LENGTH = 80;
export const POSTER_FIELD_MAX_LENGTH = { title: 120, country: 100, quote: 280, collaborationType: 16 } as const;
export const DEFAULT_POSTER_QUOTE =
  "Longer lives are a shared reality, but not yet a shared opportunity.";
export const POSTER_REPORT_QUOTES = [
  {
    text: "Longer lives are becoming a shared reality but not yet a shared opportunity.",
    source: "2026 Playbook · p. 4",
  },
  {
    text: "Longevity is not simply about ageing. It is about what it means to live a longer life.",
    source: "2026 Playbook · p. 3",
  },
  {
    text: "The longevity economy is already taking shape in communities, often before it is named as such.",
    source: "2026 Playbook · p. 5",
  },
] as const;

export type PosterStatus = "loading" | "ready" | "error";
export type PosterAction = "share" | "copy" | null;

export interface PosterIdentity {
  fullName: string;
  initials: string;
  profileImageUrl: string | null;
  nameUsesFallback: boolean;
}

export interface PosterStudioViewProps {
  draftReady?: boolean;
  draftStatus?: "loading" | "ready" | "saving" | "saved" | "error";
  draftError?: string | null;
  onRetrySave?: () => void;
  draftConflict?: boolean;
  onUseSavedVersion?: () => void;
  manualName?: boolean;
  onManualNameChange?: (value: string) => void;
  draftPersistence?: "account" | "session";
  identity: PosterIdentity;
  fields: PosterFields;
  onFieldChange: (field: keyof PosterFields, value: string) => void;
  selectedDesign: PosterDesignId;
  onDesignChange: (design: PosterDesignId) => void;
  previewUrl: string | null;
  canExport: boolean;
  status: PosterStatus;
  statusMessage: string;
  photoMode: "profile" | "replacement" | "initials";
  photoPreviewUrl: string | null;
  photoBusy: boolean;
  photoMessage: string | null;
  onSelectPhoto: (file: File) => void;
  onRestorePhoto: () => void;
  caption: string;
  onCaptionChange: (value: string) => void;
  action: PosterAction;
  actionMessage: string | null;
  onDownload: () => void;
  onShare: () => void;
  onCopyCaption: () => void;
}
