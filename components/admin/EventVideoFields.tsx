"use client";

import type { EventVideo } from "@/lib/events";
import { parseVideoUrl, providerName } from "@/lib/videoEmbed";
import { AddButton, EmptyList, Field, RowActions, inputClass, move } from "@/components/admin/editorParts";

/** Small player preview, or a message saying why the link can't be embedded. */
function VideoPreview({ url }: { url: string }) {
  if (!url.trim()) return null;
  const video = parseVideoUrl(url);
  if (!video) {
    return (
      <p className="text-xs font-medium text-red-600">
        Not a YouTube or Facebook video link. Copy the link from the video&apos;s Share button.
      </p>
    );
  }
  return (
    <div className="max-w-md space-y-1">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
        <iframe
          src={video.embedUrl}
          title="Video preview"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <p className="text-xs text-green-700">
        ✓ {providerName(video.provider)} {video.channelLive ? "channel live stream" : "video"} recognised.
      </p>
    </div>
  );
}

/** Single video link (used for the livestream). */
export function VideoLinkInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <input
        type="url"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none ring-[#DA291C]/20 transition focus:border-[#DA291C] focus:ring-2"
      />
      <VideoPreview url={value} />
    </div>
  );
}

function newVideo(): EventVideo {
  return { id: crypto.randomUUID(), title: "", url: "" };
}

/** List of videos (title + YouTube/Facebook link), each with a preview. */
export function VideosEditor({ videos, onChange }: { videos: EventVideo[]; onChange: (videos: EventVideo[]) => void }) {
  function update(index: number, patch: Partial<EventVideo>) {
    onChange(videos.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          {videos.length} {videos.length === 1 ? "video" : "videos"}
        </p>
        <AddButton onClick={() => onChange([...videos, newVideo()])}>Add video</AddButton>
      </div>

      {videos.length === 0 && <EmptyList>No videos yet.</EmptyList>}

      {videos.map((video, index) => (
        <div key={video.id} className="space-y-2.5 rounded-lg border border-neutral-200 bg-white p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-5 min-w-5 items-center justify-center rounded bg-neutral-100 px-1 text-[10px] font-bold text-neutral-500">
              {index + 1}
            </span>
            <span className={`min-w-0 flex-1 truncate text-xs ${video.title ? "font-medium text-neutral-700" : "italic text-neutral-400"}`}>
              {video.title || "Untitled video"}
            </span>
            <RowActions
              noun="video"
              index={index}
              count={videos.length}
              onMove={(dir) => onChange(move(videos, index, dir))}
              onDelete={() => onChange(videos.filter((_, i) => i !== index))}
            />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field label="Title (optional)">
              <input
                type="text"
                value={video.title}
                placeholder="e.g. Opening ceremony"
                onChange={(e) => update(index, { title: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="YouTube or Facebook link *">
              <input
                type="url"
                value={video.url}
                placeholder="https://youtu.be/…"
                onChange={(e) => update(index, { url: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
          <VideoPreview url={video.url} />
        </div>
      ))}
    </div>
  );
}
