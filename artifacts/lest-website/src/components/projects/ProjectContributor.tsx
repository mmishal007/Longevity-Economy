import { useState } from "react";

export default function ProjectContributor({ name, imageUrl, label = "Shared by" }: {
  name: string;
  imageUrl?: string | null;
  label?: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return (
    <div className="flex items-center gap-2.5 min-w-0" data-testid="project-contributor">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold"
        style={{ background: "var(--le-sky)", color: "var(--le-ink)" }}>
        {imageUrl && failedImage !== imageUrl
          ? <img src={imageUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" onError={() => setFailedImage(imageUrl)} />
          : <span aria-hidden="true">{initials || "?"}</span>}
      </span>
      <div className="min-w-0">
        <p className="text-xs" style={{ color: "var(--grey)" }}>{label}</p>
        <p className="text-sm font-bold break-words">{name}</p>
      </div>
    </div>
  );
}
