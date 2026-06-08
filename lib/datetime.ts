import { Timestamp } from "firebase/firestore";

export function toJsDate(value: unknown): Date | null {
  if (value == null) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    try {
      return (value as { toDate: () => Date }).toDate();
    } catch {
      return null;
    }
  }
  if (typeof value === "object" && value !== null) {
    // Firestore Timestamps serialize to JSON as { seconds } (client SDK) or
    // { _seconds } (admin SDK) depending on which side produced them.
    const seconds =
      typeof (value as { seconds?: number }).seconds === "number"
        ? (value as { seconds: number }).seconds
        : typeof (value as { _seconds?: number })._seconds === "number"
          ? (value as { _seconds: number })._seconds
          : null;
    if (seconds !== null) return new Date(seconds * 1000);
  }
  if (typeof value === "string") {
    const v = value.trim();
    if (!v) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      const d = new Date(`${v}T12:00:00`);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    if (/^[A-Za-z]{3}\s\d{4}$/.test(v)) {
      const d = new Date(`01 ${v}T12:00:00`);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function toIsoDateInput(value: unknown): string {
  const d = toJsDate(value);
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatEventAnnouncementDate(value: unknown): string {
  const d = toJsDate(value);
  if (!d) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Sort key for events by their `date`: earliest first; undated items last. */
export function eventDateMs(value: unknown): number {
  const d = toJsDate(value);
  return d ? d.getTime() : Number.MAX_SAFE_INTEGER;
}

/** Day / month / year parts for an event date, used by the upcoming-events list. */
export function eventDisplayParts(value: unknown): { day: string; month: string; year: string } {
  const d = toJsDate(value);
  if (!d) return { day: "", month: "", year: "" };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    year: String(d.getFullYear()),
  };
}

export function timestampFromIso(isoDate: string): Timestamp {
  return Timestamp.fromDate(new Date(`${isoDate}T12:00:00`));
}
