"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useI18n } from "@/components/I18nProvider";
import type { EventAnnouncement } from "@/lib/events";
import { fetchContent } from "@/lib/contentApi";
import { eventDateMs } from "@/lib/datetime";
import EventsAnnouncementCarousel from "@/components/EventsAnnouncementCarousel";
import UpcomingEventsTimeline from "@/components/UpcomingEventsTimeline";

export default function Hero() {
  const { locale, t } = useI18n();
  const [announcementEvents, setAnnouncementEvents] = useState<EventAnnouncement[]>([]);
  // Map of event title → published form id, so a linked event can offer registration.
  const [formByEvent, setFormByEvent] = useState<Record<string, string>>({});

  useEffect(() => {
    let isMounted = true;

    fetchContent(locale)
      .then((data) => {
        if (!isMounted) return;
        setAnnouncementEvents(data.events);
      })
      .catch(() => {
        if (!isMounted) return;
        setAnnouncementEvents([]);
      });

    fetch("/api/register/forms")
      .then((res) => (res.ok ? res.json() : { forms: [] }))
      .then((data: { forms: { id: string; eventRef: string }[] }) => {
        if (!isMounted) return;
        const map: Record<string, string> = {};
        for (const form of data.forms ?? []) {
          if (form.eventRef) map[form.eventRef.trim()] = form.id;
        }
        setFormByEvent(map);
      })
      .catch(() => {
        if (!isMounted) return;
        setFormByEvent({});
      });

    return () => {
      isMounted = false;
    };
  }, [locale]);

  // Order events soonest-first, preferring those still to come. The first item
  // is the closest event to happen, featured in the announcement card.
  const upcomingEvents = useMemo(() => {
    const byDate = [...announcementEvents].sort(
      (a, b) => eventDateMs(a.date) - eventDateMs(b.date),
    );
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    // A multi-day event stays "upcoming" until its last day has passed.
    const future = byDate.filter((e) => eventDateMs(e.endDate ?? e.date) >= startOfToday.getTime());
    return future.length ? future : byDate;
  }, [announcementEvents]);

  const soonestEvent = upcomingEvents[0] ?? null;
  // The soonest event is featured in the carousel, so omit it from the list below.
  const remainingEvents = upcomingEvents.slice(1);

  // If the featured event is linked to a published form, build its register link.
  const soonestFormId = soonestEvent?.title ? formByEvent[soonestEvent.title.trim()] : undefined;
  const registerHref = soonestFormId ? `/register/${soonestFormId}` : null;

  return (
    <section
      id="events-announcement"
      className="relative overflow-hidden bg-white px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8 lg:pt-24"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-56 -top-56 h-[700px] w-[700px] rounded-full bg-[#DA291C]/[0.035]" />
        <div className="absolute -left-32 bottom-0 h-[500px] w-[500px] rounded-full bg-[#DA291C]/[0.025]" />
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:
              "linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Header: text left, GIF right */}
        <div className="mb-10 flex items-center justify-between gap-8 lg:mb-14">
          {/* Left: text content */}
          <div className="min-w-0 flex-1">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-6 inline-flex items-center gap-4"
            >
              <span className="rounded-full bg-[#DA291C] px-5 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm sm:text-base">
                {t("hero.badge")}
              </span>
              <Image
                src="/image/saveLogo.png"
                alt="Save the Children Cambodia"
                width={56}
                height={56}
                className="h-12 w-12 object-contain sm:h-14 sm:w-14"
                priority
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.07 }}
              className="text-4xl font-black leading-[1.06] tracking-tight text-[#222221] sm:text-5xl lg:text-[62px] uppercase"
            >
              {t("hero.title.line1")}
            </motion.h1>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.32, ease: "easeOut" }}
              className="mt-5 h-0.75 w-20 origin-left rounded-full bg-[#DA291C]"
            />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 flex items-start gap-4"
            >
              <div className="mt-1 w-0.75 shrink-0 self-stretch rounded-full bg-[#DA291C]/25" />
              <div>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#DA291C]">
                  {t("hero.whatIs")}
                </p>
                <p className="max-w-2xl text-base leading-relaxed text-[#4A4F53] sm:text-lg">
                  {t("hero.subtitle")}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right: large GIF */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="hidden shrink-0 lg:block"
          >
            <Image
              src="/image/giphy.gif"
              alt=""
              width={340}
              height={340}
              className="h-auto w-auto max-h-[340px] max-w-[340px] object-contain"
              unoptimized
            />
          </motion.div>
        </div>

        {/* Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
        >
          <EventsAnnouncementCarousel key={locale} event={soonestEvent} registerHref={registerHref} t={t} />
          <UpcomingEventsTimeline events={remainingEvents} />
        </motion.div>
      </div>
    </section>
  );
}
