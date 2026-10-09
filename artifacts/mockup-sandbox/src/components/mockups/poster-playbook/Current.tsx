import { PosterPreview } from "./_Preview";
import "./_group.css";

export function Current() {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", width: "100%", height: "100vh" }}>
    {(["orbit", "editorial", "ripple", "statement"] as const).map((design) => <PosterPreview key={design} design={design} />)}
  </div>;
}
