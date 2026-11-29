import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { api, resolveUploadUrl } from "@/lib/api";

const ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

export default function ImageUploadField({ category = "properties", images = [], onChange, max = 20 }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files) => {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError("Choose JPG, PNG, or WebP images up to 10 MB each.");
      return;
    }
    if (images.length + selected.length > max) {
      setError(`You can add up to ${max} images.`);
      return;
    }
    setError("");
    setUploading(true);
    setProgress(0);
    const body = new FormData();
    selected.forEach((file) => body.append("files", file));
    try {
      const response = await api.post(`/uploads/${category}`, body, {
        timeout: 120000,
        onUploadProgress: (event) => setProgress(event.total ? Math.round((event.loaded * 100) / event.total) : 0),
      });
      onChange([...images, ...(response.data.images || [])]);
      setProgress(100);
    } catch (uploadError) {
      setError(uploadError.response?.data?.detail || "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <button type="button" disabled={uploading || images.length >= max} onClick={() => inputRef.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); upload(event.dataTransfer.files); }}
        className={`flex min-h-28 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${dragging ? "border-[#FF7A00] bg-orange-50" : "border-slate-300 bg-slate-50 hover:border-slate-400"}`}>
        {uploading ? <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#FF7A00]" /> : <ImagePlus className="mb-2 h-6 w-6 text-slate-500" />}
        <span className="text-sm font-semibold text-slate-700">{uploading ? `Uploading ${progress}%` : "Drop images here or click to browse"}</span>
        <span className="mt-1 text-xs text-slate-500">JPG, PNG, WebP · up to 10 MB each</span>
      </button>
      <input ref={inputRef} type="file" accept={ACCEPT} multiple className="hidden" onChange={(event) => upload(event.target.files)} />
      {uploading && <div className="h-1.5 overflow-hidden rounded bg-slate-200"><div className="h-full bg-[#FF7A00] transition-all" style={{ width: `${progress}%` }} /></div>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!!images.length && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((image, index) => {
          const item = typeof image === "string" ? { url: image } : image;
          return <div key={`${item.url}-${index}`} className="group relative overflow-hidden rounded-lg border bg-white">
            <img src={resolveUploadUrl(item.url)} alt={item.original_name || `Property image ${index + 1}`} className="h-28 w-full object-cover" />
            <button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => onChange(images.filter((_, i) => i !== index))}
              className="absolute right-1 top-1 rounded-full bg-white/95 p-1.5 text-red-600 shadow hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            <p className="truncate px-2 py-1 text-xs text-slate-600">{item.original_name || item.filename || item.url}</p>
          </div>;
        })}
      </div>}
    </div>
  );
}
