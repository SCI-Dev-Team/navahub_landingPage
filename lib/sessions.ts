// Display helpers for programme sessions (events), in English or Khmer.
import { toIsoDateInput } from "@/lib/datetime";
import type { EventAnnouncement } from "@/lib/events";
import type { Locale } from "@/lib/i18n";
import { formatGmtOffset, formatTimeRange, parseUtcOffset } from "@/lib/eventSchedule";

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_EN_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_KM = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩";
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** Latin digits → Khmer digits (for Khmer pages). */
export function khmerDigits(text: string): string {
  return text.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function localize(text: string, locale: Locale): string {
  return locale === "km" ? khmerDigits(text) : text;
}

type Ymd = { y: number; m: number; d: number };

function parseIso(iso: string): Ymd | null {
  const match = ISO.exec(iso);
  return match ? { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) } : null;
}

/** First and last calendar day of a session ("YYYY-MM-DD"), or null without a valid date. */
export function sessionRange(event: Pick<EventAnnouncement, "date" | "endDate">): { start: string; end: string } | null {
  const start = toIsoDateInput(event.date);
  if (!ISO.test(start)) return null;
  const end = toIsoDateInput(event.endDate);
  return { start, end: ISO.test(end) && end > start ? end : start };
}

/** Every calendar day a session covers (capped at 14). */
export function sessionDays(event: Pick<EventAnnouncement, "date" | "endDate">): string[] {
  const range = sessionRange(event);
  if (!range) return [];
  const a = parseIso(range.start)!;
  const b = parseIso(range.end)!;
  const days: string[] = [];
  for (let t = Date.UTC(a.y, a.m - 1, a.d), i = 0; t <= Date.UTC(b.y, b.m - 1, b.d) && i < 14; t += DAY_MS, i++) {
    days.push(new Date(t).toISOString().slice(0, 10));
  }
  return days;
}

/** Big number + month for the programme row's date block, e.g. { day: "5–6", month: "DECEMBER" }. */
export function dateBlock(event: Pick<EventAnnouncement, "date" | "endDate">, locale: Locale): { day: string; month: string } {
  const range = sessionRange(event);
  if (!range) return { day: "", month: "" };
  const a = parseIso(range.start)!;
  const b = parseIso(range.end)!;
  const sameMonth = a.y === b.y && a.m === b.m;
  const day = range.start === range.end ? `${a.d}` : sameMonth ? `${a.d}–${b.d}` : `${a.d}/${a.m}–${b.d}/${b.m}`;
  const month = locale === "km" ? MONTHS_KM[a.m - 1] : MONTHS_EN[a.m - 1].toUpperCase();
  return { day: localize(day, locale), month };
}

/** "5–6 December" / "៥–៦ ធ្នូ" (no year, like the programme). */
export function sessionDateLabel(event: Pick<EventAnnouncement, "date" | "endDate">, locale: Locale): string {
  const range = sessionRange(event);
  if (!range) return "";
  const a = parseIso(range.start)!;
  const b = parseIso(range.end)!;
  const months = locale === "km" ? MONTHS_KM : MONTHS_EN;
  let text: string;
  if (range.start === range.end) text = `${a.d} ${months[a.m - 1]}`;
  else if (a.m === b.m && a.y === b.y) text = `${a.d}–${b.d} ${months[a.m - 1]}`;
  else text = `${a.d} ${months[a.m - 1]} – ${b.d} ${months[b.m - 1]}`;
  return localize(text, locale);
}

/** Day filter chip label: "5 Dec" / "៥ ធ្នូ". */
export function dayChipLabel(iso: string, locale: Locale): string {
  const p = parseIso(iso);
  if (!p) return iso;
  return locale === "km" ? `${khmerDigits(String(p.d))} ${MONTHS_KM[p.m - 1]}` : `${p.d} ${MONTHS_EN_SHORT[p.m - 1]}`;
}

/** "08:00–17:00 · Cambodia time", or the session's time note when its timings aren't set. */
export function sessionTimeLabel(
  event: Pick<EventAnnouncement, "startTime" | "endTime" | "utcOffset" | "timeNote">,
  locale: Locale,
): string {
  if (event.timeNote?.trim()) return event.timeNote.trim();
  const range = formatTimeRange(event.startTime, event.endTime);
  if (!range) return "";
  const offset = parseUtcOffset(event.utcOffset);
  const zone =
    offset === 420 ? (locale === "km" ? "ម៉ោងកម្ពុជា" : "Cambodia time") : offset !== null ? formatGmtOffset(offset) : "";
  return localize(zone ? `${range} · ${zone}` : range, locale);
}

/** Sessions in date order (then start time), undated ones last. */
export function sortSessions<T extends Pick<EventAnnouncement, "date" | "endDate" | "startTime">>(events: T[]): T[] {
  return [...events].sort((x, y) => {
    const a = sessionRange(x)?.start ?? "9999";
    const b = sessionRange(y)?.start ?? "9999";
    if (a !== b) return a < b ? -1 : 1;
    return (x.startTime || "99:99") < (y.startTime || "99:99") ? -1 : 1;
  });
}

/** Every day that has at least one session, in order (for the day filter). */
export function programmeDays(events: Pick<EventAnnouncement, "date" | "endDate">[]): string[] {
  return [...new Set(events.flatMap(sessionDays))].sort();
}
