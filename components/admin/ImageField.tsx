"use client";

import { useRef, useState } from "react";
import { clientAuth } from "@/lib/firebaseClient";
import { uploadImage } from "@/lib/adminContentApi";
import { fitJpeg } from "@/lib/imageResize";
import { MAX_MEDIA_BYTES } from "@/lib/media";
import { toastError } from "@/lib/toast";
import { inputClass } from "@/components/admin/editorParts";

/** Image link with an "Upload photo" button; uploads are stored in Firebase (/api/media/…). */
export default function ImageField({
  value,
  onChange,
  required,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState<string | null>(null);

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // allow choosing the same file again
    if (!file) return;
    const user = clientAuth.currentUser;
    if (!user) {
      toastError("Your session has expired. Please sign in again.");
      return;
    }
    setUploading(true);
    try {
      onChange(await uploadImage(user, await fitJpeg(file, MAX_MEDIA_BYTES - 16 * 1024)));
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const showPreview = value && broken !== value && (value.startsWith("/") || value.startsWith("https://") || value.startsWith("http://"));

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          required={required}
          placeholder={placeholder ?? "Upload a photo, or paste https://… or /image/…"}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="shrink-0 rounded-xl border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Upload photo"}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void upload(e.target)} />
      </div>
      {showPreview && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of any link, incl. /api/media
        <img src={value} alt="" onError={() => setBroken(value)} className="h-24 w-auto max-w-full rounded-lg border border-neutral-200 object-cover" />
      )}
      {value && broken === value && <p className="text-xs text-amber-700">This image link doesn’t load.</p>}
    </div>
  );
}
