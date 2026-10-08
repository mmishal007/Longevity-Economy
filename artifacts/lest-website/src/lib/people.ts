export function isCoreCollaborator(tag = ""): boolean {
  return /^\s*core[\s-]+collaborators?\s*$/i.test(tag);
}

export function peoplePhotoUrl(value: string): string {
  const source = value.trim();
  try {
    const url = new URL(source);
    return ["https:", "http:"].includes(url.protocol) ? source : "";
  } catch {
    return "";
  }
}

export function compareShapers(
  a: { name: string; tag?: string },
  b: { name: string; tag?: string },
): number {
  return Number(isCoreCollaborator(b.tag)) - Number(isCoreCollaborator(a.tag)) ||
    a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
    a.name.localeCompare(b.name, "en");
}
