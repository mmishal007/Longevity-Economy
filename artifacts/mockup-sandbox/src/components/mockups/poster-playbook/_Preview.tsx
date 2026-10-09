import { useEffect, useState } from "react";
import { renderPosterPng } from "./_source/render";
import { loadCanvasImage } from "./_source/images";
import { DEFAULT_POSTER_QUOTE, type PosterDesignId, type PosterFields } from "./_source/types";
import "./_group.css";

export const SAMPLE_IDENTITY = {
  fullName: "Alex Morgan", initials: "AM",
  profileImageUrl: "/__mockup/images/poster-assets/sample-portrait.jpg",
  nameUsesFallback: false,
};
export const SAMPLE_FIELDS: PosterFields = {
  title: "Community builder", country: "Madrid, Spain",
  quote: DEFAULT_POSTER_QUOTE, collaborationType: "taskforce",
};
export type PosterRenderer = typeof renderPosterPng;

export function PosterPreview({ design, renderer = renderPosterPng, fields = SAMPLE_FIELDS }: {
  design: PosterDesignId; renderer?: PosterRenderer; fields?: PosterFields;
}) {
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    (async () => {
      await document.fonts.ready;
      const photo = await loadCanvasImage(SAMPLE_IDENTITY.profileImageUrl).catch(() => null);
      const result = await renderer({
        identity: SAMPLE_IDENTITY, fields, design, photo,
        logoUrl: "/__mockup/images/poster-assets/longevity-economy-lockup.png",
      });
      if (cancelled) return;
      objectUrl = URL.createObjectURL(result.blob);
      setUrl(objectUrl);
    })().catch((cause) => { if (!cancelled) setError(String(cause)); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [design, renderer, fields]);
  return <div data-poster-preview="true">
    {url ? <img src={url} alt={`${design} poster concept featuring Alex Morgan and a longevity quote`} /> : <p role="status">{error || "Preparing poster preview…"}</p>}
  </div>;
}
