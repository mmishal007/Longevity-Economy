import { PosterPreview } from "./_Preview";
import { renderPosterPng } from "./_statement-render";

export function Statement() {
  return <PosterPreview design="statement" renderer={renderPosterPng} />;
}
