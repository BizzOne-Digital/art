"use client";

import { useEffect, useRef, useState } from "react";
import { ImageIcon, Trash2, Upload } from "lucide-react";

export type UploadFolder = "products" | "gallery" | "pages" | "misc";

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif";
const MAX_BYTES = 8 * 1024 * 1024;

type Toast = { kind: "success" | "error"; text: string } | null;

/**
 * Image picker for the admin. Uploads go to /api/upload (stored in MongoDB, not on
 * disk) and onChange receives the saved public URL string. Removing or replacing an
 * image only changes the form; the old stored file is cleaned up when the record is saved.
 */
export function ImageField({
  label,
  value,
  onChange,
  folder = "misc",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: UploadFolder;
}) {
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  async function onFile(file: File | null) {
    if (!file) return;
    if (!ACCEPT.split(",").includes(file.type)) {
      setToast({ kind: "error", text: "Use a PNG, JPEG, WebP or GIF image." });
      return;
    }
    if (file.size > MAX_BYTES) {
      setToast({ kind: "error", text: "Image is too large (max 8 MB)." });
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.success || !data.url) {
        setToast({ kind: "error", text: data.error || "Upload failed. Please try again." });
        return;
      }
      onChange(data.url);
      setToast({ kind: "success", text: "Image uploaded. Remember to save." });
    } catch {
      setToast({ kind: "error", text: "Network error while uploading." });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="admin-label">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex h-28 w-44 shrink-0 items-center justify-center overflow-hidden border border-[var(--line)] bg-[#05070c]">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={28} className="text-[var(--muted)]" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <label
              className={`ghost-btn cursor-pointer !px-4 !py-2 text-xs ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <Upload size={14} />
              {uploading ? "Uploading..." : value ? "Replace" : "Upload"}
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="hidden"
                disabled={uploading}
                onChange={(e) => onFile(e.target.files?.[0] || null)}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={uploading}
                className="ghost-btn !px-4 !py-2 text-xs"
              >
                <Trash2 size={14} /> Remove
              </button>
            )}
          </div>
          <input
            className="admin-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…or paste an image URL"
          />
          <p className="text-[11px] text-[var(--muted)]">
            PNG, JPEG, WebP or GIF, up to 8 MB.
          </p>
        </div>
      </div>
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-[200] max-w-xs border px-4 py-3 text-sm shadow-lg ${
            toast.kind === "success"
              ? "border-[var(--neon)] bg-[#06202b] text-[var(--neon)]"
              : "border-red-500/60 bg-[#2b0b0b] text-red-200"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
