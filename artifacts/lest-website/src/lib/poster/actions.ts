import type { PosterStatus } from "./types";

export interface PosterOutput {
  status: PosterStatus;
  blob: Blob | null;
  url: string | null;
}

export function isPosterReady(output: PosterOutput): boolean {
  return output.status === "ready" && !!output.url && !!output.blob &&
    output.blob.type === "image/png" && output.blob.size > 0;
}

export function posterFilename(fullName: string): string {
  const slug = fullName.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 80);
  return `longevity-${slug || "poster"}.png`;
}

function readyBlob(output: PosterOutput): Blob {
  if (!isPosterReady(output) || !output.blob) throw new Error("Wait until your poster is ready.");
  return output.blob;
}

export function downloadPoster(output: PosterOutput, fullName: string): void {
  const blob = readyBlob(output);
  // A separate URL prevents a new preview render from cancelling an in-progress download.
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = posterFilename(fullName);
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 10000);
  }
}

type FileShareNavigator = Partial<Pick<Navigator, "canShare" | "share">>;

export async function sharePoster(
  output: PosterOutput,
  fullName: string,
  caption: string,
  options: { navigator?: FileShareNavigator; download?: () => void } = {},
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = readyBlob(output);
  const file = new File([blob], posterFilename(fullName), { type: "image/png" });
  const device = options.navigator ?? navigator;
  const fallback = options.download ?? (() => downloadPoster(output, fullName));
  let supported = false;
  try {
    supported = typeof device.share === "function" && typeof device.canShare === "function" &&
      device.canShare({ files: [file] });
  } catch {
    supported = false;
  }
  if (!supported) {
    fallback();
    return "downloaded";
  }
  try {
    await device.share!({ files: [file], title: "My Longevity Economy poster", text: caption });
    return "shared";
  } catch (error) {
    if (error && typeof error === "object" && "name" in error && error.name === "AbortError") return "cancelled";
    fallback();
    return "downloaded";
  }
}
