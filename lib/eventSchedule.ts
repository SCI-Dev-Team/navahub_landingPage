import { toIsoDateInput, toJsDate } from "@/lib/datetime";
import type { EventAnnouncement, EventDay, EventDocument, EventSession } from "@/lib/events";

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const OFFSET_RE = /^([+-])(\d{2}):(\d{2})$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "+08:00" → 480 minutes; null when missing or malformed. */
export function parseUtcOffset(offset: string | undefined): number | null {
  const match = offset ? OFFSET_RE.exec(offset) : null;
  if (!match) return null;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

/** 480 → "GMT+8", 330 → "GMT+5:30", 0 → "GMT". */
export function formatGmtOffset(totalMinutes: number): string {
  if (totalMinutes === 0) return "GMT";
  const sign = totalMinutes < 0 ? "-" : "+";
  const abs = Math.abs(totalMinutes);
  const minutes = abs % 60;
  return `GMT${sign}${Math.floor(abs / 60)}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}

/** "09:00", "10:15" → "09:00–10:15"; tolerates either end missing. */
export function formatTimeRange(start?: string, end?: string): string {
  return [start, end].filter(Boolean).join("–");
}

function dateFromIso(iso: string): Date | null {
  return ISO_DATE_RE.test(iso) ? new Date(`${iso}T12:00:00`) : null;
}

function calendarDayKey(d: Date): number {
  return d.getFullYear() * 10_000 + (d.getMonth() + 1) * 100 + d.getDate();
}

/** "6 October 2026", "6–8 October 2026", "30 September – 2 October 2026". */
export function formatEventDateRange(start: unknown, end?: unknown): string {
  const from = toJsDate(start);
  if (!from) return "";
  const to = toJsDate(end);
  const full = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  if (!to || calendarDayKey(to) <= calendarDayKey(from)) return full(from);

  if (from.getFullYear() === to.getFullYear()) {
    if (from.getMonth() === to.getMonth()) {
      return `${from.getDate()}–${full(to)}`;
    }
    return `${from.toLocaleDateString("en-GB", { day: "numeric", month: "long" })} – ${full(to)}`;
  }
  return `${full(from)} – ${full(to)}`;
}

/** "Tuesday, 6 October 2026" */
export function formatDayHeading(iso: string): string {
  const d = dateFromIso(iso);
  return d
    ? d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";
}

/** { weekday: "Tue", date: "6 Oct" } for the day tabs. */
export function formatDayTab(iso: string): { weekday: string; date: string } {
  const d = dateFromIso(iso);
  if (!d) return { weekday: "", date: "" };
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
    date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
  };
}

export type VisitorTime = {
  /** Times in the visitor's own zone, e.g. "07:30–14:30" */
  range: string;
  /** The visitor's zone, e.g. "GMT+7" */
  zone: string;
  /** Calendar days the visitor's start time falls before/after the event's date */
  dayShift: number;
};

function toVisitorClock(dateIso: string, time: string, offsetMinutes: number) {
  const date = ISO_DATE_RE.exec(dateIso);
  const clock = TIME_RE.exec(time);
  if (!date || !clock) return null;
  const [y, m, d] = [Number(date[1]), Number(date[2]), Number(date[3])];
  const instant = new Date(Date.UTC(y, m - 1, d, Number(clock[1]), Number(clock[2])) - offsetMinutes * 60_000);
  const hh = String(instant.getHours()).padStart(2, "0");
  const mm = String(instant.getMinutes()).padStart(2, "0");
  const dayShift = Math.round(
    (Date.UTC(instant.getFullYear(), instant.getMonth(), instant.getDate()) - Date.UTC(y, m - 1, d)) / 86_400_000,
  );
  return { clock: `${hh}:${mm}`, zoneMinutes: -instant.getTimezoneOffset(), dayShift };
}

/**
 * Convert an event-local time range to the visitor's time zone.
 * Returns null when there is nothing to convert or the visitor is already in the event's zone.
 * Uses the browser's zone, so only call it on the client.
 */
export function toVisitorTime(
  dateIso: string,
  startTime: string | undefined,
  endTime: string | undefined,
  utcOffset: string | undefined,
): VisitorTime | null {
  const offset = parseUtcOffset(utcOffset);
  if (offset === null || !startTime) return null;
  const start = toVisitorClock(dateIso, startTime, offset);
  if (!start || start.zoneMinutes === offset) return null;
  const end = endTime ? toVisitorClock(dateIso, endTime, offset) : null;
  return {
    range: formatTimeRange(start.clock, end?.clock),
    zone: formatGmtOffset(start.zoneMinutes),
    dayShift: start.dayShift,
  };
}

export type SessionSlot = {
  key: string;
  startTime: string;
  endTime: string;
  sessions: EventSession[];
};

/** Order sessions by start time and group those sharing a time slot (parallel sessions). */
export function groupSessionsBySlot(sessions: EventSession[]): SessionSlot[] {
  const ordered = sessions
    .map((session, index) => ({ session, index }))
    .sort((a, b) => {
      const at = a.session.startTime || "99:99";
      const bt = b.session.startTime || "99:99";
      return at === bt ? a.index - b.index : at < bt ? -1 : 1;
    })
    .map(({ session }) => session);

  const slots: SessionSlot[] = [];
  for (const session of ordered) {
    const last = slots[slots.length - 1];
    const sameSlot =
      last && session.startTime && last.startTime === session.startTime && last.endTime === session.endTime;
    if (sameSlot) {
      last.sessions.push(session);
    } else {
      slots.push({
        key: `${session.startTime}-${session.endTime}-${session.id}`,
        startTime: session.startTime,
        endTime: session.endTime,
        sessions: [session],
      });
    }
  }
  return slots;
}

/** Days in calendar order, skipping any without a valid date. */
export function sortedDays(days: EventDay[] | undefined): EventDay[] {
  return (days ?? []).filter((day) => ISO_DATE_RE.test(day.date)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** "PDF" etc.: the admin's format, else the link's file extension ("…/notes.docx" → "DOCX"). */
export function documentFormat(doc: Pick<EventDocument, "format" | "url">): string {
  const given = doc.format.trim();
  if (given) return given.toUpperCase();
  try {
    const extension = /\.([a-z0-9]{2,5})$/i.exec(new URL(doc.url).pathname)?.[1];
    return extension ? extension.toUpperCase() : "";
  } catch {
    return "";
  }
}

const LIVE_LEAD_MS = 15 * 60_000;
const DAY_MS = 86_400_000;

function minutesOf(time: string | undefined, fallback: number): number {
  const match = time ? TIME_RE.exec(time) : null;
  return match ? Number(match[1]) * 60 + Number(match[2]) : fallback;
}

/**
 * Whether the event is on at `now`: on one of its days, between its daily start and end time,
 * in the venue's time zone (from 15 minutes before the start, as streams often begin early).
 * Without times the whole day counts; without a time zone the visitor's own zone is used.
 */
export function isEventLiveAt(
  event: Pick<EventAnnouncement, "date" | "endDate" | "startTime" | "endTime" | "utcOffset">,
  now: number,
): boolean {
  const first = ISO_DATE_RE.exec(toIsoDateInput(event.date));
  if (!first) return false;
  const last = ISO_DATE_RE.exec(toIsoDateInput(event.endDate)) ?? first;
  const offset = parseUtcOffset(event.utcOffset) ?? -new Date(now).getTimezoneOffset();
  const startMin = minutesOf(event.startTime, 0);
  let endMin = minutesOf(event.endTime, 24 * 60 - 1);
  if (endMin <= startMin) endMin += 24 * 60; // runs past midnight

  const firstDay = Date.UTC(Number(first[1]), Number(first[2]) - 1, Number(first[3]));
  const lastDay = Date.UTC(Number(last[1]), Number(last[2]) - 1, Number(last[3]));
  for (let day = firstDay, i = 0; day <= lastDay && i < 62; day += DAY_MS, i++) {
    const start = day + (startMin - offset) * 60_000;
    const end = day + (endMin - offset) * 60_000;
    if (now >= start - LIVE_LEAD_MS && now <= end) return true;
  }
  return false;
}
