"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { HiArrowRight, HiClock, HiComputerDesktop } from "react-icons/hi2";
import type { EventAnnouncement } from "@/lib/events";
import { formatEventDateRange, formatGmtOffset, formatTimeRange, isEventLiveAt, parseUtcOffset } from "@/lib/eventSchedule";
import { parseVideoUrl } from "@/lib/videoEmbed";
import { LiveBadge } from "@/components/events/EventVideos";
import { useNow } from "@/components/events/useNow";

type Props = {
  event: EventAnnouncement | null;
  registerHref?: string | null;
  t: (key: string) => string;
};

function shouldDisableImageOptimization(src: string | undefined) {
  if (!src) return false;
  // For any remote URL, avoid server-side optimization fetches (many CDNs block them with 403).
  return /^https?:\/\//i.test(src);
}

export default function EventsAnnouncementCarousel({ event, registerHref, t }: Props) {
  const disableOptimization = shouldDisableImageOptimization(event?.image);
  const now = useNow();
  const watchLive = Boolean(event && now !== null && parseVideoUrl(event.livestreamUrl) && isEventLiveAt(event, now));
  const timeRange = formatTimeRange(event?.startTime, event?.endTime);
  const offset = parseUtcOffset(event?.utcOffset);
  const modalityLabel = event?.modality ? t(`events.modality.${event.modality}`) : "";
  // An online event's location is often just "Online"; don't show the same word twice.
  const showLocation =
    Boolean(event?.location) && event?.location.trim().toLowerCase() !== modalityLabel.toLowerCase();

  return (
    <div className="overflow-hidden border border-gray-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.09)]">
      {/* Red top accent */}
      <div className="h-[3px] bg-[#DA291C]" />

      <div className="grid lg:grid-cols-[1fr_1.15fr]">
        {/* Left: Event content */}
        <div className="flex flex-col p-6 sm:p-8 lg:p-10">
          {/* Label */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#DA291C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DA291C]" />
              {t("hero.eventsAnnouncement")}
            </span>
          </div>

          <motion.div
            key={event?.id ?? "empty-left"}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mt-6 flex flex-1 flex-col"
          >
            {watchLive && (
              <div className="mb-3">
                <LiveBadge t={t} />
              </div>
            )}
            <h3 className="line-clamp-3 text-2xl font-black leading-tight tracking-tight text-[#222221] sm:text-3xl lg:text-[34px]">
              {event?.title}
            </h3>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#4A4F53] sm:text-base">
              {event?.description}
            </p>

            {/* Date & location chips */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DA291C]/[0.08] px-3 py-1.5 text-xs font-bold text-[#DA291C]">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {event ? formatEventDateRange(event.date, event.endDate) : ""}
              </span>

              {timeRange && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold tabular-nums text-[#4A4F53]">
                  <HiClock className="h-3.5 w-3.5 flex-shrink-0 text-[#999999]" />
                  {timeRange}
                  {offset !== null ? ` ${formatGmtOffset(offset)}` : ""}
                </span>
              )}

              {modalityLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#4A4F53]">
                  <HiComputerDesktop className="h-3.5 w-3.5 flex-shrink-0 text-[#999999]" />
                  {modalityLabel}
                </span>
              )}

              {event && showLocation && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#4A4F53]">
                  <svg
                    className="h-3.5 w-3.5 flex-shrink-0 text-[#999999]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="line-clamp-1">{event.location}</span>
                </span>
              )}
            </div>

            {event && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {watchLive && (
                  <Link
                    href={`/events/${event.id}#livestream`}
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#222221] px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-black active:scale-[0.97]"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#DA291C]" />
                    {t("events.watchLive")}
                  </Link>
                )}
                {/* Register button — shown when the event is linked to a published form */}
                {registerHref && (
                  <a
                    href={registerHref}
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#DA291C] px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(218,41,28,0.28)] transition-all hover:bg-[#A51414] hover:shadow-[0_6px_20px_rgba(218,41,28,0.35)] active:scale-[0.97]"
                  >
                    {t("events.register")}
                    <HiArrowRight className="h-4 w-4" />
                  </a>
                )}
                <Link
                  href={`/events/${event.id}`}
                  className={
                    registerHref
                      ? "inline-flex w-fit items-center gap-2 rounded-xl border border-[#DA291C]/30 px-5 py-2.5 text-sm font-bold text-[#DA291C] transition-all hover:border-[#DA291C] hover:bg-[#DA291C]/[0.04]"
                      : "inline-flex w-fit items-center gap-2 rounded-xl bg-[#DA291C] px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(218,41,28,0.28)] transition-all hover:bg-[#A51414] hover:shadow-[0_6px_20px_rgba(218,41,28,0.35)] active:scale-[0.97]"
                  }
                >
                  {t("events.viewDetails")}
                  <HiArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right: Image */}
        <div className="relative min-h-[280px] sm:min-h-[340px] lg:min-h-[420px]">
          {event ? (
            <>
              <Image
                src={event.image}
                alt={event.title}
                fill
                loading="eager"
                priority={!disableOptimization}
                className="object-cover"
                sizes="(min-width: 1024px) 48vw, 100vw"
                unoptimized={disableOptimization}
                referrerPolicy="no-referrer"
              />
              {/* Subtle left-edge fade on desktop */}
              <div className="absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-white to-transparent lg:block" />
            </>
          ) : (
            <div className="h-full bg-slate-100" />
          )}
        </div>
      </div>
    </div>
  );
}
