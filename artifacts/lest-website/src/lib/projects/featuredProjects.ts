const FEATURED_PROJECTS: Record<string, string> = {
  PR001: "intergen.png",
  PR002: "shred-the-debt.png",
  PR003: "golden-grit.png",
  PR004: "stem-up.png",
};

export function playbookProjectImage(id: string): string | null {
  const filename = FEATURED_PROJECTS[id.trim().toUpperCase()];
  return filename ? `${import.meta.env.BASE_URL}project-images/${filename}` : null;
}
