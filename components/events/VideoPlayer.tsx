"use client";

import type { ParsedVideo } from "@/lib/videoEmbed";

/** Responsive 16:9 player for a recognised YouTube or Facebook video. */
export default function VideoPlayer({ video, title, eager = false }: { video: ParsedVideo; title: string; eager?: boolean }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      <iframe
        src={video.embedUrl}
        title={title}
        loading={eager ? "eager" : "lazy"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
