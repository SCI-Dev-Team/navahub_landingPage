import { Timestamp } from "firebase-admin/firestore";
import { DATASET_CONFIG, type Dataset, type FieldConfig, type Locale } from "@/lib/dataAdmin";
import { MEDIA_PATH_RE } from "@/lib/media";
import { parseVideoUrl } from "@/lib/videoEmbed";
import { isSafeLink } from "@/lib/siteContent";
import {
  EVENT_SESSION_KINDS,
  type EventDay,
  type EventDocument,
  type EventDocumentItem,
  type EventMentor,
  type EventSession,
  type EventSessionKind,
  type EventVideo,
} from "@/lib/events";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const MAX_DAYS = 14;
const MAX_SESSIONS_PER_DAY = 40;
const MAX_SPEAKERS = 40;
const MAX_MENTORS = 60;
const MAX_DOCUMENT_ITEMS = 60;
const MAX_DOCUMENTS_PER_ITEM = 20;
const MAX_DOWNLOADS = 40;
const MAX_VIDEOS = 30;

export function timestampFromIso(isoDate: string): Timestamp {
  return Timestamp.fromDate(new Date(`${isoDate}T12:00:00`));
}

function isValidIsoDate(value: string): boolean {
  return ISO_DATE_RE.test(value) && !Number.isNaN(Date.parse(value));
}

function cleanText(raw: unknown, maxLength: number): string {
  return typeof raw === "string" ? raw.trim().slice(0, maxLength) : "";
}

function cleanTime(raw: unknown, where: string): string {
  const value = cleanText(raw, 5);
  if (value && !TIME_RE.test(value)) {
    throw new Error(`${where} must be a time like 09:30.`);
  }
  return value;
}

// Links are rendered as <a href>/<img src>, so only allow web URLs.
function cleanUrl(raw: unknown, where: string): string {
  const value = cleanText(raw, 2000);
  if (value && !/^https?:\/\//i.test(value)) {
    throw new Error(`${where} must start with http:// or https://.`);
  }
  return value;
}

/** An image: a web link, or the path of a photo uploaded through /api/admin/media. */
function cleanImage(raw: unknown, where: string): string {
  const value = cleanText(raw, 2000);
  return MEDIA_PATH_RE.test(value) ? value : cleanUrl(value, where);
}

function sanitizeSession(raw: unknown, where: string): EventSession {
  if (!raw || typeof raw !== "object") {
    throw new Error(`${where} is invalid.`);
  }
  const s = raw as Record<string, unknown>;
  const title = cleanText(s.title, 300);
  if (!title) {
    throw new Error(`${where}: a title is required.`);
  }
  const kind: EventSessionKind = EVENT_SESSION_KINDS.includes(s.kind as EventSessionKind)
    ? (s.kind as EventSessionKind)
    : "plenary";
  const speakers = (Array.isArray(s.speakers) ? s.speakers : [])
    .map((speaker) => cleanText(speaker, 300))
    .filter(Boolean);
  if (speakers.length > MAX_SPEAKERS) {
    throw new Error(`${where}: at most ${MAX_SPEAKERS} speakers.`);
  }

  return {
    id: typeof s.id === "string" && s.id ? s.id.slice(0, 64) : crypto.randomUUID(),
    startTime: cleanTime(s.startTime, `${where}: start time`),
    endTime: cleanTime(s.endTime, `${where}: end time`),
    kind,
    label: cleanText(s.label, 200),
    title,
    description: cleanText(s.description, 5000),
    image: cleanUrl(s.image, `${where}: image URL`),
    speakers,
    recordingUrl: cleanUrl(s.recordingUrl, `${where}: recording link`),
    slidesUrl: cleanUrl(s.slidesUrl, `${where}: slides link`),
  };
}

export function sanitizeAgenda(raw: unknown): EventDay[] {
  if (raw == null || raw === "") return [];
  if (!Array.isArray(raw)) {
    throw new Error("The agenda must be a list of days.");
  }
  if (raw.length > MAX_DAYS) {
    throw new Error(`The agenda can have at most ${MAX_DAYS} days.`);
  }

  return raw.map((dayRaw, dayIndex) => {
    const where = `Agenda day ${dayIndex + 1}`;
    if (!dayRaw || typeof dayRaw !== "object") {
      throw new Error(`${where} is invalid.`);
    }
    const day = dayRaw as Record<string, unknown>;
    const date = cleanText(day.date, 10);
    if (!isValidIsoDate(date)) {
      throw new Error(`${where}: pick a date.`);
    }
    const sessionsRaw = Array.isArray(day.sessions) ? day.sessions : [];
    if (sessionsRaw.length > MAX_SESSIONS_PER_DAY) {
      throw new Error(`${where}: at most ${MAX_SESSIONS_PER_DAY} sessions per day.`);
    }

    return {
      id: typeof day.id === "string" && day.id ? day.id.slice(0, 64) : crypto.randomUUID(),
      date,
      theme: cleanText(day.theme, 80),
      summary: cleanText(day.summary, 500),
      sessions: sessionsRaw.map((session, sessionIndex) =>
        sanitizeSession(session, `${where}, session ${sessionIndex + 1}`),
      ),
    };
  });
}

function cleanId(raw: unknown): string {
  return typeof raw === "string" && raw ? raw.slice(0, 64) : crypto.randomUUID();
}

/** Check that a structured field holds a list, and of at most `max` entries. */
function asList(raw: unknown, label: string, max: number): Record<string, unknown>[] {
  if (raw == null || raw === "") return [];
  if (!Array.isArray(raw)) {
    throw new Error(`${label} must be a list.`);
  }
  if (raw.length > max) {
    throw new Error(`${label} can have at most ${max} entries.`);
  }
  return raw.map((entry, i) => {
    if (!entry || typeof entry !== "object") throw new Error(`${label} ${i + 1} is invalid.`);
    return entry as Record<string, unknown>;
  });
}

export function sanitizeMentors(raw: unknown): EventMentor[] {
  return asList(raw, "Mentors", MAX_MENTORS).map((m, i) => {
    const where = `Mentor ${i + 1}`;
    const name = cleanText(m.name, 200);
    if (!name) throw new Error(`${where}: a name is required.`);
    return {
      id: cleanId(m.id),
      name,
      role: cleanText(m.role, 200),
      organisation: cleanText(m.organisation, 200),
      photo: cleanImage(m.photo, `${where}: photo URL`),
      bio: cleanText(m.bio, 1000),
      link: cleanUrl(m.link, `${where}: profile link`),
    };
  });
}

function sanitizeDocument(d: Record<string, unknown>, where: string): EventDocument {
  const title = cleanText(d.title, 300);
  if (!title) throw new Error(`${where}: a title is required.`);
  const url = cleanUrl(d.url, `${where}: link`);
  if (!url) throw new Error(`${where}: a link to the file is required.`);
  return {
    id: cleanId(d.id),
    title,
    category: cleanText(d.category, 80),
    reference: cleanText(d.reference, 120),
    url,
    format: cleanText(d.format, 20),
    size: cleanText(d.size, 20),
  };
}

export function sanitizeDocumentItems(raw: unknown): EventDocumentItem[] {
  return asList(raw, "Agenda items", MAX_DOCUMENT_ITEMS).map((item, i) => {
    const where = `Document item ${i + 1}`;
    const title = cleanText(item.title, 300);
    if (!title) throw new Error(`${where}: a title is required.`);
    return {
      id: cleanId(item.id),
      number: cleanText(item.number, 12),
      title,
      documents: asList(item.documents, `${where} documents`, MAX_DOCUMENTS_PER_ITEM).map((d, j) =>
        sanitizeDocument(d, `${where}, document ${j + 1}`),
      ),
    };
  });
}

export function sanitizeDownloads(raw: unknown): EventDocument[] {
  return asList(raw, "Downloads", MAX_DOWNLOADS).map((d, i) => sanitizeDocument(d, `Download ${i + 1}`));
}

/** A YouTube or Facebook video link (empty allowed). */
function cleanVideoUrl(raw: unknown, where: string): string {
  const value = cleanText(raw, 2000);
  if (value && !parseVideoUrl(value)) {
    throw new Error(`${where} must be a YouTube or Facebook video link.`);
  }
  return value;
}

export function sanitizeVideos(raw: unknown): EventVideo[] {
  return asList(raw, "Videos", MAX_VIDEOS).map((v, i) => {
    const where = `Video ${i + 1}`;
    const url = cleanVideoUrl(v.url, `${where}: link`);
    if (!url) throw new Error(`${where}: a YouTube or Facebook link is required.`);
    return { id: cleanId(v.id), title: cleanText(v.title, 200), url };
  });
}

/** Validate one admin form value and convert it to what is stored in Firestore. */
export function coerceFieldValue(field: FieldConfig, raw: unknown): unknown {
  if (field.type === "agenda") {
    return sanitizeAgenda(raw);
  }
  if (field.type === "mentors") {
    return sanitizeMentors(raw);
  }
  if (field.type === "document-items") {
    return sanitizeDocumentItems(raw);
  }
  if (field.type === "downloads") {
    return sanitizeDownloads(raw);
  }
  if (field.type === "videos") {
    return sanitizeVideos(raw);
  }
  if (field.type === "video") {
    return cleanVideoUrl(raw, `"${field.label}"`);
  }

  if (field.type === "date") {
    const source = typeof raw === "string" ? raw.trim() : "";
    if (!source) {
      if (field.required) throw new Error(`"${field.label}" is required.`);
      return null;
    }
    if (!isValidIsoDate(source)) {
      throw new Error(`"${field.label}" must be a valid date.`);
    }
    return timestampFromIso(source);
  }

  if (field.type === "image") {
    const value = cleanText(raw, 2000);
    if (!value) {
      if (field.required) throw new Error(`"${field.label}" is required.`);
      return "";
    }
    if (!isSafeLink(value)) {
      throw new Error(`"${field.label}" must be an uploaded photo, an https:// link, or a path on this site starting with /.`);
    }
    return value;
  }

  if (field.type === "url") {
    const value = cleanText(raw, 2000);
    if (!value) {
      if (field.required) throw new Error(`"${field.label}" is required.`);
      return "";
    }
    if (!isSafeLink(value)) {
      throw new Error(`"${field.label}" must start with https:// (or be a link on this site, starting with /).`);
    }
    return value;
  }

  if (field.type === "lines") {
    const lines = (typeof raw === "string" ? raw : Array.isArray(raw) ? raw.join("\n") : "")
      .split(/\r?\n/)
      .map((line) => line.trim().slice(0, 300))
      .filter(Boolean);
    if (lines.length > 20) throw new Error(`"${field.label}" can have at most 20 lines.`);
    if (field.required && lines.length === 0) throw new Error(`"${field.label}" is required.`);
    return lines;
  }

  if (field.type === "time") {
    const value = cleanTime(raw, `"${field.label}"`);
    if (field.required && !value) throw new Error(`"${field.label}" is required.`);
    return value;
  }

  if (field.type === "select") {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
      if (field.required) throw new Error(`"${field.label}" is required.`);
      return "";
    }
    if (!(field.options ?? []).some((option) => option.value === value)) {
      throw new Error(`"${field.label}" has an invalid choice.`);
    }
    return value;
  }

  if (field.type === "boolean") {
    return raw === true || raw === "true";
  }

  if (field.type === "number") {
    const asNumber = Number(raw);
    if (Number.isNaN(asNumber)) {
      throw new Error(`"${field.label}" must be a number.`);
    }
    return asNumber;
  }

  // A missing value means "empty" (e.g. fields added after the client was loaded).
  if (raw == null && (field.type === "string-array" || field.type === "text")) {
    raw = "";
  }

  if (field.type === "string-array") {
    if (typeof raw !== "string") {
      throw new Error(`"${field.label}" must be a comma-separated string.`);
    }
    const values = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (field.required && values.length === 0) {
      throw new Error(`"${field.label}" is required.`);
    }
    return values;
  }

  if (typeof raw !== "string") {
    throw new Error(`"${field.label}" must be text.`);
  }

  const value = raw.trim();
  if (field.required && !value) {
    throw new Error(`"${field.label}" is required.`);
  }
  return value;
}

/** Validate every configured field of a dataset; returns the Firestore-ready values. */
export function buildFieldValues(dataset: Dataset, values: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const field of DATASET_CONFIG[dataset]) {
    result[field.key] = coerceFieldValue(field, values[field.key]);
  }

  if (dataset === "events") {
    const start = result.date as Timestamp | null;
    const end = result.endDate as Timestamp | null;
    if (start && end && end.toMillis() < start.toMillis()) {
      throw new Error('"End date" can\'t be before the start date.');
    }
  }

  return result;
}

export function buildContentEntry(
  dataset: Dataset,
  locale: Locale,
  values: Record<string, unknown>,
  id: number,
): Record<string, unknown> {
  return { id, locale, ...buildFieldValues(dataset, values) };
}
