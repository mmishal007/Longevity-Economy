import { useEffect, useRef, useState } from "react";
import { requestProjectImageUpload } from "@workspace/api-client-react";
import { ImagePlus, X } from "lucide-react";

export type ProjectImageState = "empty" | "uploading" | "ready" | "error";

export default function ProjectImagePicker({ onChange, onStatus, disabled = false }: {
  onChange: (path: string | null) => void;
  onStatus: (status: ProjectImageState) => void;
  disabled?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function upload(selected: File) {
    onChange(null);
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size === 0 || selected.size > 5242880) {
      setFile(null);
      setPreview(null);
      setError("Choose a JPEG, PNG, or WebP image up to 5 MB.");
      onStatus("error");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setBusy(true);
    onStatus("uploading");
    try {
      const { uploadURL, imagePath } = await requestProjectImageUpload({
        name: selected.name,
        size: selected.size,
        contentType: selected.type as "image/jpeg" | "image/png" | "image/webp",
      });
      const response = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": selected.type },
        body: selected,
      });
      if (!response.ok) throw new Error("Upload failed");
      onChange(imagePath);
      onStatus("ready");
    } catch {
      setError("We couldn't upload your image. Retry, or remove it to publish without a photo.");
      onStatus("error");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setFile(null);
    setPreview(null);
    setError("");
    onChange(null);
    onStatus("empty");
    if (input.current) input.current.value = "";
  }

  return (
    <div className="sm:col-span-2">
      <label htmlFor="project-image" className="block text-sm font-bold mb-2">
        Project photo <span className="font-normal">(optional)</span>
      </label>
      <div className="rounded-xl border p-4" style={{ borderColor: "var(--le-hairline)", background: "var(--le-white)" }}>
        {preview && <img src={preview} alt="Your selected project photo" className="w-full max-h-52 object-contain rounded-lg mb-3" />}
        <div className="flex flex-wrap items-center gap-3">
          <label className={`pb-btn pb-btn-ghost text-sm ${busy || disabled ? "opacity-50 pointer-events-none" : "cursor-pointer"}`} htmlFor="project-image">
            <ImagePlus className="w-4 h-4" />
            {file ? "Change photo" : "Choose a photo"}
          </label>
          {(file || error) && <button type="button" disabled={busy || disabled} onClick={clear} className="pb-link text-sm"><X className="w-4 h-4" />Remove</button>}
          {error && file && <button type="button" disabled={disabled} onClick={() => void upload(file)} className="pb-link text-sm">Retry upload</button>}
        </div>
        <input ref={input} id="project-image" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || disabled}
          className="sr-only" data-testid="input-project-image"
          onChange={event => { const selected = event.target.files?.[0]; if (selected) void upload(selected); }} />
        <p className="text-xs mt-3" style={{ color: "var(--grey)" }}>JPEG, PNG, or WebP · up to 5 MB. Your photo will be public with the project.</p>
        {busy && <p className="text-sm mt-2" role="status">Uploading your photo…</p>}
        {!busy && file && !error && <p className="text-sm mt-2" role="status">Photo ready to publish.</p>}
        {error && <p className="text-sm mt-2 text-red-700" role="alert">{error}</p>}
      </div>
    </div>
  );
}
