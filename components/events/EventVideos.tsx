"use client";

import { HiArrowTopRightOnSquare } from "react-icons/hi2";
import type { EventAnnouncement } from "@/lib/events";
import { isEventLiveAt } from "@/lib/eventSchedule";
import { parseVideoUrl, providerName } from "@/lib/videoEmbed";
import VideoPlayer from "@/components/events/VideoPlayer";
import { useNow } from "@/components/events/useNow";

type T = (key: string) => string;

/** Pulsing red "Live now" pill. */
export function LiveBadge({ t }: { t: T }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#DA291C] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
      </span>
      {t("events.liveNow")}
    </span>
  );
}

function OpenOn({ href, provider, t, light }: { href: string; provider: string; t: T; light?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
        light ? "text-white/80 hover:text-white" : "text-[#DA291C] hover:text-[#A51414]"
      }`}
    >
      {t("events.openOn").replace("{provider}", provider)}
      <HiArrowTopRightOnSquare className="h-4 w-4" />
    </a>
  );
}

export function EventLivestream({ event, t }: { event: EventAnnouncement; t: T }) {
  const now = useNow();
  const video = parseVideoUrl(event.livestreamUrl);
  if (!video) return null;
  const live = now !== null && isEventLiveAt(event, now);

  return (
    <section id="livestream" className="scroll-mt-28 bg-[#222221] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">{t("events.livestream")}</h2>
          {live && <LiveBadge t={t} />}
        </div>
        <div className="mt-6 overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <VideoPlayer video={video} title={`${t("events.livestream")}: ${event.title}`} eager={live} />
        </div>
        <div className="mt-3">
          <OpenOn href={video.watchUrl} provider={providerName(video.provider)} t={t} light />
        </div>
      </div>
    </section>
  );
}

export function EventVideos({ event, t }: { event: EventAnnouncement; t: T }) {
  const videos = (event.videos ?? [])
    .map((v) => ({ ...v, parsed: parseVideoUrl(v.url) }))
    .filter((v): v is typeof v & { parsed: NonNullable<typeof v.parsed> } => v.parsed !== null);
  if (videos.length === 0) return null;

  return (
    <section id="videos" className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 h-1 w-10 bg-[#DA291C]" />
        <h2 className="text-2xl font-bold uppercase tracking-wide text-[#222221] sm:text-3xl">{t("events.videos")}</h2>
        <ul className={`mt-8 grid gap-8 ${videos.length > 1 ? "md:grid-cols-2" : "max-w-4xl"}`}>
          {videos.map((v) => (
            <li key={v.id}>
              <VideoPlayer video={v.parsed} title={v.title || event.title} />
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                {v.title && <h3 className="text-base font-bold text-[#222221]">{v.title}</h3>}
                <OpenOn href={v.parsed.watchUrl} provider={providerName(v.parsed.provider)} t={t} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
