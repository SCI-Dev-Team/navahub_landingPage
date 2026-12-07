"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Remote event/session image inside its own sized box (pass the size via className,
 * e.g. "aspect-[16/9]"). Rendered unoptimized because many CDNs block server-side
 * image fetches. If the image fails to load, the whole box is removed so visitors
 * never see an empty frame or a broken-image icon.
 */
export default function EventImage({
  src,
  alt,
  sizes,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className="object-cover"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
