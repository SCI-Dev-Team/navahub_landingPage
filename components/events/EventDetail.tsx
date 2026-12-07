"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  HiArrowLeft,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiCalendarDays,
  HiClock,
  HiComputerDesktop,
  HiGlobeAlt,
  HiLanguage,
  HiLockClosed,
  HiMapPin,
} from "react-icons/hi2";
import type { EventAnnouncement } from "@/lib/events";
import { toIsoDateInput } from "@/lib/datetime";
import {
  formatEventDateRange,
  formatGmtOffset,
  formatTimeRange,
  parseUtcOffset,
  toVisitorTime,
} from "@/lib/eventSchedule";
import EventAgenda, { Paragraphs } from "@/components/events/EventAgenda";
import EventDocuments from "@/components/events/EventDocuments";
import EventImage from "@/components/events/EventImage";
import EventMentors from "@/components/events/EventMentors";
import EventSectionNav from "@/components/events/EventSectionNav";
import { EventLivestream, EventVideos } from "@/components/events/EventVideos";
import { parseVideoUrl } from "@/lib/videoEmbed";

type T = (key: string) => string;

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DA291C]/[0.08] text-[#DA291C]">
        {icon}
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4F53]/80">{label}</dt>
        <dd className="mt-0.5 text-sm font-semibold leading-snug text-[#222221]">{children}</dd>
      </div>
    </div>
  );
}

export default function EventDetail({
  event,
  registerHref,
  t,
}: {
  event: EventAnnouncement;
  registerHref: string | null;
  t: T;
}) {
  const organisers = (event.organisers ?? []).filter(Boolean);
  const languages = (event.languages ?? []).filter(Boolean);
  const offset = parseUtcOffset(event.utcOffset);
  const timeRange = formatTimeRange(event.startTime, event.endTime);
  const visitor = toVisitorTime(toIsoDateInput(event.date), event.startTime, event.endTime, event.utcOffset);
  const iconClass = "h-[18px] w-[18px]";
  const mentors = event.mentors ?? [];
  const documentItems = event.documentItems ?? [];
  const downloads = event.downloads ?? [];
  const hasAgenda = (event.days?.length ?? 0) > 0 || Boolean(event.highlights?.trim());
  const hasLivestream = parseVideoUrl(event.livestreamUrl) !== null;
  const hasVideos = (event.videos ?? []).some((v) => parseVideoUrl(v.url) !== null);
  const sections = [
    { id: "overview", label: t("events.overview") },
    ...(hasLivestream ? [{ id: "livestream", label: t("events.livestream") }] : []),
    ...(hasAgenda ? [{ id: "agenda", label: t("events.agenda") }] : []),
    ...(hasVideos ? [{ id: "videos", label: t("events.videos") }] : []),
    ...(mentors.length > 0 ? [{ id: "mentors", label: t("events.mentors") }] : []),
    ...(documentItems.length + downloads.length > 0 ? [{ id: "documents", label: t("events.documents") }] : []),
  ];

  return (
    <article className="bg-white">
      <section id="overview" className="relative scroll-mt-28 overflow-hidden px-4 pb-16 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="pointer-events-none absolute -right-56 -top-56 h-[640px] w-[640px] rounded-full bg-[#DA291C]/[0.035]" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/#events-announcement"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A4F53] transition hover:text-[#DA291C]"
          >
            <HiArrowLeft className="h-4 w-4" />
            {t("events.backToEvents")}
          </Link>

          {/* Mobile order: title → details card → image & description.
              Desktop: title and description on the left, the card on the right. */}
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-0">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-start-1 lg:row-start-1"
            >
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#DA291C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DA291C]" />
                {t("events.label")}
              </span>
              <h1 className="mt-4 text-3xl font-black leading-[1.08] tracking-tight text-[#222221] sm:text-4xl lg:text-[46px]">
                {event.title}
              </h1>
              {organisers.length > 0 && (
                <p className="mt-4 text-base text-[#4A4F53]">
                  {t("events.organisedBy")}{" "}
                  <span className="font-semibold text-[#222221]">{organisers.join(", ")}</span>
                </p>
              )}
              <div className="mt-6 h-1 w-16 bg-[#DA291C]" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="order-last lg:order-none lg:col-start-1 lg:row-start-2"
            >
              <EventImage
                src={event.image}
                alt={event.title}
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="aspect-[16/9] lg:mt-8"
              />

              {event.description && (
                <>
                  <h2 className="mt-10 text-[11px] font-bold uppercase tracking-[0.24em] text-[#DA291C]">
                    {t("events.about")}
                  </h2>
                  <Paragraphs
                    text={event.description}
                    className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-[#4A4F53] sm:text-lg"
                  />
                </>
              )}
            </motion.div>

            {/* Details card */}
            <motion.aside
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
            >
              <div className="border border-gray-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.09)] lg:sticky lg:top-24">
                <div className="h-[3px] bg-[#DA291C]" />
                <div className="p-6 sm:p-7">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#DA291C]">
                    {t("events.details")}
                  </h2>
                  <dl className="mt-5 space-y-4">
                    <InfoRow icon={<HiCalendarDays className={iconClass} />} label={t("events.date")}>
                      {formatEventDateRange(event.date, event.endDate)}
                    </InfoRow>

                    {timeRange && (
                      <InfoRow icon={<HiClock className={iconClass} />} label={t("events.time")}>
                        <span className="tabular-nums">
                          {timeRange}
                          {offset !== null ? ` (${formatGmtOffset(offset)})` : ""}
                        </span>
                        {visitor && (
                          <span className="mt-1 block text-xs font-medium text-[#4A4F53]">
                            {t("events.yourTime")}:{" "}
                            <span className="tabular-nums">
                              {visitor.range} ({visitor.zone})
                              {visitor.dayShift
                                ? ` · ${t(visitor.dayShift > 0 ? "events.nextDay" : "events.previousDay")}`
                                : ""}
                            </span>
                          </span>
                        )}
                      </InfoRow>
                    )}

                    {event.location && (
                      <InfoRow icon={<HiMapPin className={iconClass} />} label={t("events.location")}>
                        {event.location}
                        {event.mapLink && /^https?:\/\//i.test(event.mapLink) && (
                          <a
                            href={event.mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 flex w-fit items-center gap-1 text-xs font-semibold text-[#DA291C] hover:text-[#A51414]"
                          >
                            {t("events.viewMap")}
                            <HiArrowTopRightOnSquare className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </InfoRow>
                    )}

                    {event.country && (
                      <InfoRow icon={<HiGlobeAlt className={iconClass} />} label={t("events.country")}>
                        {event.country}
                      </InfoRow>
                    )}

                    {languages.length > 0 && (
                      <InfoRow icon={<HiLanguage className={iconClass} />} label={t("events.languages")}>
                        {languages.join(", ")}
                      </InfoRow>
                    )}

                    {event.modality && (
                      <InfoRow icon={<HiComputerDesktop className={iconClass} />} label={t("events.modality")}>
                        {t(`events.modality.${event.modality}`)}
                      </InfoRow>
                    )}

                    {event.privacy && (
                      <InfoRow icon={<HiLockClosed className={iconClass} />} label={t("events.privacy")}>
                        {t(`events.privacy.${event.privacy}`)}
                      </InfoRow>
                    )}
                  </dl>

                  {registerHref && (
                    <a
                      href={registerHref}
                      className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#DA291C] px-5 py-3 text-sm font-bold text-white shadow-[0_4px_14px_rgba(218,41,28,0.28)] transition-all hover:bg-[#A51414] active:scale-[0.98]"
                    >
                      {t("events.register")}
                      <HiArrowRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      {sections.length > 1 && <EventSectionNav sections={sections} />}
      <EventLivestream event={event} t={t} />
      <EventAgenda event={event} t={t} />
      <EventVideos event={event} t={t} />
      <EventMentors mentors={mentors} t={t} />
      <EventDocuments items={documentItems} downloads={downloads} t={t} />
    </article>
  );
}
