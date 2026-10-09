import { PosterPreview } from "./_Preview";
import { renderPosterPng } from "./_ripple-render";
import "./_group.css";

export function Ripple() {
  return <PosterPreview design="ripple" renderer={renderPosterPng} />;
}
