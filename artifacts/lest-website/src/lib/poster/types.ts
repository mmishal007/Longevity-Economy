import type { PosterPhotoCrop } from "./crop";

export const POSTER_DESIGNS = [
  { id: "orbit", name: "Orbit", description: "Portrait-led with a field of generation dots." },
  { id: "editorial", name: "Editorial", description: "A quote-first, publication-inspired layout." },
  { id: "ripple", name: "Ripple", description: "Your perspective along a shared lifeline." },
  { id: "statement", name: "Statement", description: "A bold blue statement with a personal signature." },
] as const;

export type PosterDesignId = (typeof POSTER_DESIGNS)[number]["id"];
export type PosterCollaborationType = "taskforce" | "ambassador";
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
  photoCrop: PosterPhotoCrop;
  onPhotoCropChange: (crop: PosterPhotoCrop) => void;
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
