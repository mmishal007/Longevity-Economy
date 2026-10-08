import type { PosterIdentity } from "./types";

export const MAX_REPLACEMENT_PHOTO_BYTES = 10 * 1024 * 1024;
const MIME_BY_SIGNATURE = new Map<string, "image/jpeg" | "image/png" | "image/webp">([
  ["jpeg", "image/jpeg"],
  ["png", "image/png"],
  ["webp", "image/webp"],
]);

export interface SignedInPosterAccount {
  isSignedIn: boolean;
  fullName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  hasImage?: boolean;
  imageUrl?: string | null;
}

export function initialsForName(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "LE";
  const letters = words.length === 1
    ? Array.from(words[0]).slice(0, 2)
    : [Array.from(words[0])[0], Array.from(words.at(-1) ?? "")[0]];
  return letters.filter(Boolean).join("").toLocaleUpperCase();
}

export function getPosterIdentity(
  account: SignedInPosterAccount | null | undefined,
): PosterIdentity | null {
  if (!account?.isSignedIn) return null;
  const fullName = account.fullName?.trim();
  const firstName = account.firstName?.trim();
  const lastName = account.lastName?.trim();
  const profileName = [firstName, lastName].filter(Boolean).join(" ");
  const nameUsesFallback = !fullName && !profileName;
  const displayName = fullName || profileName || "Community member";
  const imageUrl = account.hasImage === false ? null : account.imageUrl?.trim() || null;

  return {
    fullName: displayName,
    initials: initialsForName(displayName),
    profileImageUrl: imageUrl,
    nameUsesFallback,
  };
}

function detectImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e &&
    bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a &&
    bytes[6] === 0x1a && bytes[7] === 0x0a) return MIME_BY_SIGNATURE.get("png") ?? null;
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return MIME_BY_SIGNATURE.get("jpeg") ?? null;
  }
  if (bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return MIME_BY_SIGNATURE.get("webp") ?? null;
  }
  return null;
}

export async function validateReplacementPhoto(
  file: Pick<File, "type" | "size" | "slice">,
): Promise<{ valid: true; mimeType: "image/jpeg" | "image/png" | "image/webp" } | { valid: false; message: string }> {
  if (file.size <= 0) {
    return { valid: false, message: "This image is empty. Choose a JPEG, PNG, or WebP photo." };
  }
  if (file.size > MAX_REPLACEMENT_PHOTO_BYTES) {
    return { valid: false, message: "Choose an image that is 10 MB or smaller." };
  }

  try {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const mimeType = detectImageMime(bytes);
    if (!mimeType) {
      return { valid: false, message: "Choose a valid JPEG, PNG, or WebP image." };
    }
    const declared = file.type.trim().toLowerCase();
    const declaredMime = declared === "image/jpg" ? "image/jpeg" : declared;
    if (declaredMime && declaredMime !== mimeType) {
      return { valid: false, message: "The image file doesn't match its image type. Choose a valid JPEG, PNG, or WebP photo." };
    }
    return { valid: true, mimeType };
  } catch {
    return { valid: false, message: "This image couldn't be read. Choose another JPEG, PNG, or WebP photo." };
  }
}
