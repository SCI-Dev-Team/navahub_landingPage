import type { Timestamp } from "firebase/firestore";

export type EventModality = "in-person" | "online" | "blended";
export type EventPrivacy = "public" | "invitation-only";
/** Plenary sessions are shown in blue, parallel sessions in orange. */
export type EventSessionKind = "plenary" | "parallel";

export const EVENT_MODALITIES: EventModality[] = ["in-person", "online", "blended"];
export const EVENT_PRIVACY_LEVELS: EventPrivacy[] = ["public", "invitation-only"];
export const EVENT_SESSION_KINDS: EventSessionKind[] = ["plenary", "parallel"];

/** One talk or panel in the agenda. Times are "HH:MM" in the event's own time zone. */
export type EventSession = {
  id: string;
  startTime: string;
  endTime: string;
  kind: EventSessionKind;
  /** Short tag above the title, e.g. "Opening session · Keynote address" */
  label: string;
  title: string;
  description: string;
  image: string;
  /** One entry per speaker, e.g. "Jane Doe, Director, ADB" */
  speakers: string[];
  recordingUrl: string;
  slidesUrl: string;
};

export type EventDay = {
  id: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** Short theme shown on the day tab, e.g. "Empowerment" */
  theme: string;
  /** One sentence shown under the day heading */
  summary: string;
  sessions: EventSession[];
};

export type EventMentor = {
  id: string;
  name: string;
  /** e.g. "Senior Software Engineer" */
  role: string;
  organisation: string;
  /** Photo URL; initials are shown when empty */
  photo: string;
  bio: string;
  /** Profile link, e.g. LinkedIn */
  link: string;
};

/** A downloadable file. Files are linked (Drive, Dropbox, a website…), not uploaded. */
export type EventDocument = {
  id: string;
  title: string;
  /** Short type label, e.g. "Agenda", "Report", "Presentation" */
  category: string;
  /** Document symbol or reference code, e.g. "GCF/B.46/01/Drf.02" */
  reference: string;
  url: string;
  /** e.g. "PDF"; when empty it is detected from the link's file extension */
  format: string;
  /** e.g. "1.59 MB" */
  size: string;
};

/** One agenda item in "Documents by agenda item", with the documents filed under it. */
export type EventDocumentItem = {
  id: string;
  /** Item number as shown, e.g. "5" or "5.a" */
  number: string;
  title: string;
  documents: EventDocument[];
};

/** A YouTube or Facebook video shown as an embedded player. */
export type EventVideo = {
  id: string;
  /** Optional caption under the player */
  title: string;
  /** The video's normal YouTube or Facebook link */
  url: string;
};

export type EventAnnouncement = {
  id: number;
  title: string;
  description: string;
  image: string;
  /** Start date. Firestore Timestamp (preferred); legacy string still supported in UI */
  date?: Timestamp | string;
  location: string;
  /** Optional Google Maps link for the event location */
  mapLink?: string;

  // Optional details (events created before these existed simply omit them).
  /** Last day of a multi-day event; null/absent for a one-day event */
  endDate?: Timestamp | string | null;
  /** Daily start/end time, "HH:MM" in the event's time zone */
  startTime?: string;
  endTime?: string;
  /** UTC offset of the venue, e.g. "+08:00" */
  utcOffset?: string;
  organisers?: string[];
  languages?: string[];
  country?: string;
  modality?: EventModality | "";
  privacy?: EventPrivacy | "";
  /** Post-event summary, shown as a "Highlights" tab */
  highlights?: string;
  days?: EventDay[];
  mentors?: EventMentor[];
  documentItems?: EventDocumentItem[];
  /** General files, shown as "Downloads" */
  downloads?: EventDocument[];
  /** YouTube or Facebook live link, shown at the top of the event page */
  livestreamUrl?: string;
  videos?: EventVideo[];

  // Programme (Children Week session) details.
  /** Short theme tag, e.g. "Climate futures" */
  theme?: string;
  /** Who can attend, e.g. "Invitation only" */
  access?: string;
  /** Free-text timing shown instead of times, e.g. "Final timings to be confirmed" */
  timeNote?: string;
  /** "Discussion focus" questions */
  questions?: string[];
  /** Closed meeting: no public stream, viewing link or documents */
  closed?: boolean;
  /** Shown in the home page's Programme spotlight */
  featured?: boolean;
  /** "Download Agenda" link */
  agendaUrl?: string;
  /** Any viewing link (e.g. Zoom), in addition to the embedded livestream */
  watchUrl?: string;
  /** Stable key set when content is imported (e.g. "creative"), used by page links; not edited in the admin */
  key?: string;
};
