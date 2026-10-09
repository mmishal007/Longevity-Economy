import { PosterPreview } from "./_Preview";
import { renderOrbitPosterPng } from "./_orbit-render";

export function Orbit() {
  return <PosterPreview design="orbit" renderer={renderOrbitPosterPng} />;
}
