import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, FileArchive, Image as ImageIcon, X } from "lucide-react";
import manifest from "@/lib/playbook-assets/manifest.json";
import "./PlaybookAssets.css";

type Asset = {
  id: string;
  title: string;
  file: string;
  preview: string;
  filename: string;
  bytes: number;
  width: number;
  height: number;
};
type AssetGroup = {
  id: string;
  title: string;
  description: string;
  bundle: string;
  bundleBytes: number;
  assets: Asset[];
};
type AssetManifest = { bundle: string; bundleBytes: number; groups: AssetGroup[] };

const data = manifest as AssetManifest;
const PUBLIC_BASE = import.meta.env.BASE_URL;

const descriptions: Record<string, string> = {
  covers: "Two opening-page designs for presenting the playbook: a centred title treatment or a version with the title set to one side.",
  questions: "A cover and a write-on conversation prompt to help a group start talking about longer lives.",
  futures: "Six visual prompts for the Futures Triangle: the weight of the past, the push of the present and the pull of possible futures.",
  building: "A cover, five stages of the project-building model and a graphic for the Life in 2050 game.",
  stats: "Four ready-to-share graphics that make longevity data easier to bring into a presentation or conversation.",
  scenarios: "Two what-if prompts for exploring how different choices could shape longer lives.",
  quotes: "Two shareable statements on shared opportunity and the systems that can support longer lives.",
  lifeline: "Ten graphics arranged in two five-part sets. Download individual visuals or the collection ZIP to keep each set together.",
  email: "Two wide-format headers for adding the playbook to an email or newsletter.",
};

function publicAsset(path: string) {
  return `${PUBLIC_BASE}${path}`;
}

function formatBytes(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1_000)} KB`;
}

export default function PlaybookAssetsLibrary() {
  const [selected, setSelected] = useState<Asset | null>(null);
  const [failedPreviews, setFailedPreviews] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) dialog.showModal();
  }, [selected]);

  const closePreview = () => {
    dialogRef.current?.close();
    setSelected(null);
  };

  return (
    <section className="pa-library" id="playbook-library" aria-labelledby="pa-library-title" data-testid="section-playbook-asset-library">
      <div className="pa-library-head">
        <div>
          <p className="pb-eyebrow pa-kicker">Open resource library</p>
          <h2 id="pa-library-title" className="pa-title">Playbook assets</h2>
          <p className="pa-intro">Use these visuals when talking about the Longevity Economy Taskforce or the playbook. Preview a design, download its original PNG, or choose a complete collection.</p>
        </div>
        <a className="pa-download-all" href={publicAsset(data.bundle)} download data-testid="link-download-all-playbook-assets" aria-label={`Download all 37 playbook assets as a ZIP file, ${formatBytes(data.bundleBytes)}`}>
          <FileArchive size={18} aria-hidden="true" />
          <span><strong>Download all</strong><small>37 assets · ZIP · {formatBytes(data.bundleBytes)}</small></span>
          <ArrowDownToLine size={17} aria-hidden="true" />
        </a>
      </div>

      <nav className="pa-collection-nav" aria-label="Playbook asset collections">
        <span className="pa-nav-label">Collections</span>
        {data.groups.map((group, index) => (
          <a key={group.id} href={`#pa-group-${group.id}`} data-testid={`link-asset-collection-${group.id}`}>
            <span className="pa-index">{String(index + 1).padStart(2, "0")}</span>{group.title}
          </a>
        ))}
      </nav>

      <div className="pa-groups">
        {data.groups.map((group, index) => (
          <section className="pa-group" id={`pa-group-${group.id}`} key={group.id} aria-labelledby={`pa-heading-${group.id}`} data-testid={`collection-${group.id}`}>
            <div className="pa-group-heading">
              <div className="pa-heading-title">
                <span className="pa-group-number">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 id={`pa-heading-${group.id}`}>{group.title}</h3>
                  <p>{descriptions[group.id] || group.description}</p>
                </div>
              </div>
              <div className="pa-group-actions">
                <span className="pa-count">{group.assets.length} {group.assets.length === 1 ? "asset" : "assets"}</span>
                <a href={publicAsset(group.bundle)} download data-testid={`link-download-collection-${group.id}`} aria-label={`Download the ${group.title} collection ZIP, ${formatBytes(group.bundleBytes)}`}>
                  <FileArchive size={16} aria-hidden="true" /> Collection ZIP <ArrowDownToLine size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className={`pa-assets ${group.id === "email" ? "pa-assets-wide" : ""}`}>
              {group.assets.map((asset) => (
                <article key={asset.id} className="pa-asset" data-testid={`asset-card-${asset.id}`}>
                  <button type="button" className="pa-preview" onClick={() => setSelected(asset)} aria-label={`Preview ${asset.title}`} data-testid={`button-preview-${asset.id}`}>
                    {!failedPreviews.includes(asset.id) ? (
                      <img
                        src={publicAsset(asset.preview)}
                        alt={`Preview of ${asset.title}`}
                        loading="lazy"
                        width={asset.width}
                        height={asset.height}
                        onError={() => setFailedPreviews((current) => [...current, asset.id])}
                      />
                    ) : (
                      <span className="pa-preview-fallback"><ImageIcon size={24} aria-hidden="true" /> Preview unavailable</span>
                    )}
                    <span className="pa-view-label">View preview <ArrowUpRight size={14} aria-hidden="true" /></span>
                  </button>
                  <div className="pa-asset-meta">
                    <div>
                      <h4>{asset.title}</h4>
                      <p>PNG · {formatBytes(asset.bytes)} · {asset.width} × {asset.height}</p>
                    </div>
                    <a href={publicAsset(asset.file)} download={asset.filename} aria-label={`Download original PNG: ${asset.title}, ${formatBytes(asset.bytes)}`} data-testid={`link-download-asset-${asset.id}`}>
                      <ArrowDownToLine size={17} aria-hidden="true" /> Download PNG
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="pa-dialog"
        aria-label={selected ? `Preview: ${selected.title}` : "Asset preview"}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) closePreview();
        }}
        data-testid="dialog-asset-preview"
      >
        {selected && (
          <>
            <header className="pa-dialog-head">
              <div><span>Playbook asset preview</span><h3>{selected.title}</h3></div>
              <button type="button" onClick={closePreview} aria-label="Close preview" data-testid="button-close-asset-preview"><X size={21} /></button>
            </header>
            <div className="pa-dialog-image">
              <img src={publicAsset(selected.preview)} alt={`Large preview of ${selected.title}`} />
            </div>
            <footer className="pa-dialog-foot">
              <span>Original PNG · {formatBytes(selected.bytes)} · {selected.width} × {selected.height}</span>
              <a href={publicAsset(selected.file)} download={selected.filename} className="pa-download-all" data-testid={`link-download-preview-${selected.id}`}>
                <ArrowDownToLine size={17} aria-hidden="true" /> Download original
              </a>
            </footer>
          </>
        )}
      </dialog>
    </section>
  );
}
