import { PosterPreview } from "./_Preview";
import { renderPosterPng } from "./_editorial-render";

export function Editorial() {
  return <PosterPreview design="editorial" renderer={renderPosterPng} />;
}
