"use client";

import { useEffect, useRef, useState } from "react";
import {
  HiChevronDown,
  HiPlayCircle,
  HiPresentationChartBar,
  HiSparkles,
  HiUserGroup,
} from "react-icons/hi2";
import type { EventAnnouncement, EventDay, EventSession, EventSessionKind } from "@/lib/events";
import {
  formatDayHeading,
  formatDayTab,
  formatGmtOffset,
  formatTimeRange,
  groupSessionsBySlot,
  parseUtcOffset,
  sortedDays,
  toVisitorTime,
} from "@/lib/eventSchedule";
import EventImage from "@/components/events/EventImage";

type T = (key: string) => string;

const HIGHLIGHTS_TAB = "highlights";

const KIND_STYLES: Record<EventSessionKind, { border: string; chip: string; dot: string }> = {
  plenary: { border: "border-t-blue-600", chip: "bg-blue-50 text-blue-700", dot: "bg-blue-600" },
  parallel: { border: "border-t-orange-500", chip: "bg-orange-50 text-orange-700", dot: "bg-orange-500" },
};

function kindStyle(kind: EventSessionKind) {
  return KIND_STYLES[kind] ?? KIND_STYLES.plenary;
}

function dayTitle(t: T, index: number) {
  return t("events.day").replace("{n}", String(index + 1));
}

export function Paragraphs({ text, className }: { text: string; className: string }) {
  return (
    <div className={className}>
      {text
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph, i) => (
          <p key={i} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
    </div>
  );
}

/** `wide`: the only session in its time slot, so the image sits beside the text on larger screens. */
function SessionCard({ session, wide, t }: { session: EventSession; wide: boolean; t: T }) {
  const [expanded, setExpanded] = useState(false);
  const [showSpeakers, setShowSpeakers] = useState(false);
  const style = kindStyle(session.kind);
  // "Read more" only when the clamped description is actually cut off at this width.
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isClamped, setIsClamped] = useState(false);
  useEffect(() => {
    const el = descriptionRef.current;
    if (!el) return;
    // ResizeObserver also reports once on observe, so this covers the first render.
    const observer = new ResizeObserver(() => setIsClamped(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, [session.description]);
  const speakers = session.speakers.filter(Boolean);
  const hasActions = speakers.length > 0 || session.recordingUrl || session.slidesUrl;
  const actionClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-[#222221] transition hover:border-[#DA291C] hover:text-[#DA291C]";

  return (
    <article
      className={`flex flex-col overflow-hidden border border-t-4 border-gray-200 bg-white shadow-sm ${style.border} ${
        wide ? "md:flex-row" : ""
      }`}
    >
      <EventImage
        src={session.image}
        alt={session.title}
        sizes={wide ? "(min-width: 768px) 320px, 100vw" : "(min-width: 1024px) 40vw, 100vw"}
        className={wide ? "aspect-[16/9] md:aspect-auto md:min-h-[200px] md:w-72 md:shrink-0 lg:w-80" : "aspect-[2/1]"}
      />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <span className={`inline-flex w-fit rounded px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${style.chip}`}>
          {session.label || t(`events.kind.${session.kind}`)}
        </span>
        <h4 className="mt-3 text-lg font-bold leading-snug text-[#222221]">{session.title}</h4>

        {session.description && (
          <>
            <p
              ref={descriptionRef}
              className={`mt-3 whitespace-pre-line text-sm leading-relaxed text-[#4A4F53] ${
                expanded ? "" : "line-clamp-4"
              }`}
            >
              {session.description}
            </p>
            {(isClamped || expanded) && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="mt-2 w-fit text-sm font-semibold text-[#DA291C] hover:text-[#A51414]"
              >
                {expanded ? t("events.readLess") : t("events.readMore")}
              </button>
            )}
          </>
        )}

        {hasActions && (
          <div className="mt-auto pt-5">
            <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
              {speakers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSpeakers((v) => !v)}
                  aria-expanded={showSpeakers}
                  className={actionClass}
                >
                  <HiUserGroup className="h-4 w-4" />
                  {t("events.speakers")} ({speakers.length})
                  <HiChevronDown className={`h-3.5 w-3.5 transition-transform ${showSpeakers ? "rotate-180" : ""}`} />
                </button>
              )}
              {session.recordingUrl && (
                <a href={session.recordingUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
                  <HiPlayCircle className="h-4 w-4" />
                  {t("events.watchRecording")}
                </a>
              )}
              {session.slidesUrl && (
                <a href={session.slidesUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
                  <HiPresentationChartBar className="h-4 w-4" />
                  {t("events.slides")}
                </a>
              )}
            </div>
            {showSpeakers && (
              <ul className="mt-3 space-y-1.5 text-sm text-[#4A4F53]">
                {speakers.map((speaker, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#DA291C]" aria-hidden />
                    {speaker}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function DayPanel({ day, index, event, t }: { day: EventDay; index: number; event: EventAnnouncement; t: T }) {
  const slots = groupSessionsBySlot(day.sessions);
  const offset = parseUtcOffset(event.utcOffset);
  const kinds = (["plenary", "parallel"] as const).filter((kind) => day.sessions.some((s) => s.kind === kind));

  return (
    <div>
      <h3 className="text-xl font-bold text-[#222221] sm:text-2xl">
        {dayTitle(t, index)} — {formatDayHeading(day.date)}
      </h3>
      {day.summary && <p className="mt-2 max-w-3xl text-base text-[#4A4F53]">{day.summary}</p>}

      {(kinds.length > 0 || offset !== null) && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#4A4F53]">
          {kinds.map((kind) => (
            <span key={kind} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${kindStyle(kind).dot}`} aria-hidden />
              {t(`events.kind.${kind}`)}
            </span>
          ))}
          {offset !== null && (
            <span className="text-[#4A4F53]/80">
              {t("events.timesIn").replace("{zone}", formatGmtOffset(offset))}
            </span>
          )}
        </div>
      )}

      {slots.length === 0 && (
        <p className="mt-8 border border-dashed border-gray-300 bg-white px-6 py-10 text-center text-sm text-[#4A4F53]">
          {t("events.noSessions")}
        </p>
      )}

      {slots.length > 0 && (
        <ol className="mt-8 space-y-8">
          {slots.map((slot) => {
            const visitor = toVisitorTime(day.date, slot.startTime, slot.endTime, event.utcOffset);
            return (
              <li key={slot.key} className="grid gap-3 md:grid-cols-[150px_minmax(0,1fr)] md:gap-6">
                <div className="md:pt-2">
                  <p className="text-lg font-bold tabular-nums text-[#222221]">
                    {formatTimeRange(slot.startTime, slot.endTime)}
                  </p>
                  {visitor && (
                    <p className="mt-0.5 text-xs tabular-nums text-[#4A4F53]/80">
                      {visitor.range} {visitor.zone}
                      {visitor.dayShift
                        ? ` · ${t(visitor.dayShift > 0 ? "events.nextDay" : "events.previousDay")}`
                        : ""}
                    </p>
                  )}
                </div>
                <div className={`grid gap-4 ${slot.sessions.length > 1 ? "lg:grid-cols-2" : ""}`}>
                  {slot.sessions.map((session) => (
                    <SessionCard key={session.id} session={session} wide={slot.sessions.length === 1} t={t} />
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export default function EventAgenda({ event, t }: { event: EventAnnouncement; t: T }) {
  const days = sortedDays(event.days);
  const highlights = event.highlights?.trim() ?? "";
  const tabIds = [...days.map((day) => day.id), ...(highlights ? [HIGHLIGHTS_TAB] : [])];
  const [selected, setSelected] = useState<string | null>(null);
  // Fall back to the first tab if the selection disappears (e.g. after a language switch).
  const activeId = selected && tabIds.includes(selected) ? selected : tabIds[0];

  if (tabIds.length === 0) return null;

  const activeDayIndex = days.findIndex((day) => day.id === activeId);
  const tabClass = (active: boolean) =>
    `shrink-0 border px-4 py-3 text-left transition ${
      active
        ? "border-[#DA291C] bg-[#DA291C] text-white shadow-[0_4px_14px_rgba(218,41,28,0.25)]"
        : "border-gray-200 bg-white text-[#222221] hover:border-[#DA291C]/50"
    }`;

  return (
    <section id="agenda" className="scroll-mt-28 bg-[#F7F7F5] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 h-1 w-10 bg-[#DA291C]" />
        <h2 className="text-2xl font-bold uppercase tracking-wide text-[#222221] sm:text-3xl">{t("events.agenda")}</h2>

        <div role="tablist" aria-label={t("events.agenda")} className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {days.map((day, index) => {
            const tab = formatDayTab(day.date);
            const active = day.id === activeId;
            return (
              <button
                key={day.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(day.id)}
                className={tabClass(active)}
              >
                <span className={`block text-[11px] font-semibold uppercase tracking-wider ${active ? "text-white/85" : "text-[#4A4F53]"}`}>
                  {tab.weekday} {tab.date}
                </span>
                <span className="mt-0.5 block text-sm font-bold">{day.theme || dayTitle(t, index)}</span>
              </button>
            );
          })}
          {highlights && (
            <button
              type="button"
              role="tab"
              aria-selected={activeId === HIGHLIGHTS_TAB}
              onClick={() => setSelected(HIGHLIGHTS_TAB)}
              className={`${tabClass(activeId === HIGHLIGHTS_TAB)} flex items-center gap-2`}
            >
              <HiSparkles className="h-4 w-4" />
              <span className="text-sm font-bold">{t("events.highlightsTab")}</span>
            </button>
          )}
        </div>

        <div role="tabpanel" className="mt-8">
          {activeId === HIGHLIGHTS_TAB ? (
            <div className="max-w-3xl">
              <h3 className="text-xl font-bold text-[#222221] sm:text-2xl">{t("events.highlights")}</h3>
              <Paragraphs text={highlights} className="mt-4 space-y-4 text-base leading-relaxed text-[#4A4F53]" />
            </div>
          ) : activeDayIndex >= 0 ? (
            <DayPanel day={days[activeDayIndex]} index={activeDayIndex} event={event} t={t} />
          ) : null}
        </div>
      </div>
    </section>
  );
}

