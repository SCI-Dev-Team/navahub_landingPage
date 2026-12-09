import type { EventDay, EventDocument, EventDocumentItem, EventMentor, EventVideo } from "@/lib/events";

export type Locale = "en" | "km";
export type Dataset = "projects" | "events" | "resources" | "actions" | "artworks";
export type FieldType =
  | "text"
  | "number"
  | "boolean"
  | "string-array"
  | "date"
  | "time"
  | "url"
  | "image"
  | "lines"
  | "select"
  | "video"
  | "agenda"
  | "mentors"
  | "document-items"
  | "downloads"
  | "videos";

/** Field types edited with their own list editor and stored as arrays of objects. */
export const STRUCTURED_FIELD_TYPES: FieldType[] = ["agenda", "mentors", "document-items", "downloads", "videos"];

export type FieldOption = { value: string; label: string };

export type FieldConfig = {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  /** Text fields: render a textarea instead of a single-line input. */
  multiline?: boolean;
  /** Span the full width of the admin form (multiline and agenda fields always do). */
  wide?: boolean;
  /** Choices for "select" fields. */
  options?: FieldOption[];
  /** Heading the field is listed under in the admin form. */
  group?: string;
  /** Helper text shown under the input. */
  hint?: string;
};

/** A form value as edited in the admin: structured fields hold arrays of objects. */
export type FieldValue =
  | string
  | boolean
  | EventDay[]
  | EventMentor[]
  | EventDocumentItem[]
  | EventDocument[]
  | EventVideo[];
export type FieldValues = Record<string, FieldValue>;

const CITY_HINTS: Record<string, string> = {
  "+00:00": "London (winter), Accra",
  "+01:00": "Paris, Berlin, Lagos",
  "+03:00": "Nairobi, Riyadh",
  "+04:00": "Dubai",
  "+05:00": "Karachi, Tashkent",
  "+05:30": "New Delhi, Colombo",
  "+05:45": "Kathmandu",
  "+06:00": "Dhaka",
  "+06:30": "Yangon",
  "+07:00": "Phnom Penh, Bangkok, Hanoi, Jakarta",
  "+08:00": "Manila, Singapore, Kuala Lumpur, Beijing",
  "+09:00": "Tokyo, Seoul",
  "+10:00": "Sydney (winter)",
  "+12:00": "Auckland (winter), Fiji",
  "-05:00": "New York (winter)",
  "-08:00": "Los Angeles (winter)",
};

function offsetLabel(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? "-" : "+";
  const abs = Math.abs(totalMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return `GMT${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}

function offsetValue(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? "-" : "+";
  const abs = Math.abs(totalMinutes);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

// Whole hours from GMT-12 to GMT+14, plus the zones that use half/quarter hours.
const OFFSET_MINUTES = [
  ...Array.from({ length: 27 }, (_, i) => (i - 12) * 60),
  -570, -210, 210, 270, 330, 345, 390, 525, 570, 630, 765, 825,
].sort((a, b) => a - b);

export const UTC_OFFSET_OPTIONS: FieldOption[] = OFFSET_MINUTES.map((minutes) => {
  const value = offsetValue(minutes);
  const hint = CITY_HINTS[value];
  return { value, label: hint ? `${offsetLabel(minutes)} · ${hint}` : offsetLabel(minutes) };
});

export const DATASET_CONFIG: Record<Dataset, FieldConfig[]> = {
  resources: [],
  actions: [],
  artworks: [],
  projects: [
    { key: "title", label: "Title", type: "text", required: true },
    { key: "event", label: "Event", type: "text", required: true },
    { key: "team", label: "Team", type: "text", required: true },
    { key: "members", label: "Members", type: "number", required: true },
    { key: "location", label: "Location", type: "text", required: true },
    { key: "date", label: "Date", type: "date", required: true },
    {
      key: "tags",
      label: "Tags (comma-separated)",
      type: "string-array",
      required: true,
      placeholder: "IoT, Water, Next.js",
    },
    { key: "image", label: "Image", type: "image", required: true },
    {
      key: "externalLink",
      label: "External Link",
      type: "text",
      required: false,
      placeholder: "https://example.com/project",
    },
    { key: "description", label: "Description", type: "text", required: true, multiline: true },
    { key: "impact", label: "Impact", type: "text", required: true },
  ],
  events: [
    { key: "title", label: "Title", type: "text", required: true, wide: true, group: "Basics" },
    {
      key: "theme",
      label: "Theme tag",
      type: "text",
      required: false,
      placeholder: "e.g. Climate futures",
      group: "Basics",
      hint: "Short tag shown on programme cards.",
    },
    {
      key: "organisers",
      label: "Organisers (comma-separated)",
      type: "string-array",
      required: false,
      placeholder: "Asian Development Bank, Save the Children",
      group: "Basics",
    },
    { key: "image", label: "Image", type: "image", required: false, group: "Basics" },
    {
      key: "description",
      label: "Description",
      type: "text",
      required: true,
      multiline: true,
      group: "Basics",
      hint: "Leave a blank line between paragraphs. The first lines also appear on the home page.",
    },
    { key: "date", label: "Start date", type: "date", required: true, group: "Date & time" },
    {
      key: "endDate",
      label: "End date",
      type: "date",
      required: false,
      group: "Date & time",
      hint: "Leave empty for a one-day event.",
    },
    {
      key: "timeNote",
      label: "Time note",
      type: "text",
      required: false,
      wide: true,
      placeholder: "e.g. Final timings to be confirmed",
      group: "Date & time",
      hint: "Optional. Shown instead of the times, e.g. while timings aren't confirmed.",
    },
    { key: "startTime", label: "Start time", type: "time", required: false, group: "Date & time" },
    { key: "endTime", label: "End time", type: "time", required: false, group: "Date & time" },
    {
      key: "utcOffset",
      label: "Time zone of the venue",
      type: "select",
      required: false,
      options: UTC_OFFSET_OPTIONS,
      wide: true,
      placeholder: "Select a time zone",
      group: "Date & time",
      hint: "Visitors also see the times converted to their own time zone.",
    },
    {
      key: "location",
      label: "Location",
      type: "text",
      required: true,
      placeholder: "Manila, or Online",
      group: "Place & format",
    },
    { key: "country", label: "Country", type: "text", required: false, placeholder: "Philippines", group: "Place & format" },
    {
      key: "mapLink",
      label: "Google Maps Link",
      type: "text",
      required: false,
      placeholder: "https://maps.google.com/...",
      group: "Place & format",
    },
    {
      key: "modality",
      label: "Format",
      type: "select",
      required: false,
      options: [
        { value: "in-person", label: "In person" },
        { value: "online", label: "Online" },
        { value: "blended", label: "Blended (in person + online)" },
      ],
      placeholder: "Select a format",
      group: "Place & format",
    },
    {
      key: "languages",
      label: "Languages (comma-separated)",
      type: "string-array",
      required: false,
      placeholder: "English, Khmer",
      group: "Place & format",
    },
    {
      key: "privacy",
      label: "Privacy level",
      type: "select",
      required: false,
      options: [
        { value: "public", label: "Public" },
        { value: "invitation-only", label: "Invitation only" },
      ],
      placeholder: "Select a privacy level",
      group: "Place & format",
    },
    {
      key: "highlights",
      label: "Highlights",
      type: "text",
      required: false,
      multiline: true,
      group: "After the event",
      hint: "Optional. Once filled in, a \"Highlights\" tab appears next to the agenda, e.g. attendance and key outcomes.",
    },
    {
      key: "access",
      label: "Who can attend",
      type: "text",
      required: false,
      wide: true,
      placeholder: "e.g. Invitation only, or Registration with organiser confirmation",
      group: "Participation",
    },
    {
      key: "questions",
      label: "Discussion focus (one question per line)",
      type: "lines",
      required: false,
      group: "Participation",
      hint: "Shown in the session details.",
    },
    {
      key: "closed",
      label: "Closed meeting",
      type: "boolean",
      required: false,
      group: "Participation",
      hint: "No public stream, viewing link or documents are offered.",
    },
    {
      key: "featured",
      label: "Show in the home page Programme spotlight",
      type: "boolean",
      required: false,
      group: "Participation",
    },
    {
      key: "agendaUrl",
      label: "Agenda download link",
      type: "url",
      required: false,
      placeholder: "https://…",
      group: "Participation",
      hint: "The session's Download Agenda button.",
    },
    {
      key: "watchUrl",
      label: "Viewing link",
      type: "url",
      required: false,
      placeholder: "https://… (e.g. Zoom)",
      group: "Video",
      hint: "Optional link for the Watch page's Open Viewing Link button. A YouTube/Facebook livestream below is used if empty.",
    },
    {
      key: "livestreamUrl",
      label: "Livestream link",
      type: "video",
      required: false,
      wide: true,
      placeholder: "https://www.youtube.com/live/…  or  https://www.facebook.com/…/videos/…",
      group: "Video",
      hint: "YouTube or Facebook (the video must be public). Shown at the top of the event page, with a \"Live now\" badge while the event is on. For a YouTube channel's current stream you can also use youtube.com/channel/UC…/live.",
    },
    {
      key: "videos",
      label: "Videos",
      type: "videos",
      required: false,
      group: "Video",
      hint: "Recordings or highlight videos from YouTube or Facebook, shown as players on the event page.",
    },
    { key: "days", label: "Agenda", type: "agenda", required: false, group: "Agenda" },
    { key: "mentors", label: "Mentors", type: "mentors", required: false, group: "Mentors" },
    {
      key: "documentItems",
      label: "Documents by agenda item",
      type: "document-items",
      required: false,
      group: "Documents",
      hint: "Numbered items (1, 2, 5.a…) with the documents for each. An item can have no documents.",
    },
    {
      key: "downloads",
      label: "Downloads",
      type: "downloads",
      required: false,
      group: "Documents",
      hint: "General files for the event, such as the notification letter or logistics note.",
    },
  ],
};

DATASET_CONFIG.resources = [
  { key: "title", label: "Title", type: "text", required: true, wide: true },
  {
    key: "type",
    label: "Type",
    type: "select",
    required: true,
    options: [
      { value: "agenda", label: "Agenda" },
      { value: "presentation", label: "Presentation" },
      { value: "research", label: "Research & evidence" },
      { value: "summary", label: "Session summary" },
      { value: "children", label: "Children’s contribution" },
      { value: "report", label: "Report" },
    ],
    placeholder: "Select a type",
  },
  {
    key: "url",
    label: "File link",
    type: "url",
    required: false,
    placeholder: "https://…",
    hint: "Leave empty until the file is published: visitors then see \"File not yet published\".",
  },
  { key: "description", label: "Description", type: "text", required: false, multiline: true },
  { key: "source", label: "Source", type: "text", required: false, placeholder: "e.g. Children Week organising team" },
  { key: "language", label: "Language", type: "text", required: false, placeholder: "e.g. English / Khmer" },
];

DATASET_CONFIG.actions = [
  { key: "action", label: "Action", type: "text", required: true, wide: true },
  { key: "organisation", label: "Responsible organisation", type: "text", required: false },
  { key: "milestone", label: "Next milestone", type: "text", required: false },
  {
    key: "status",
    label: "Status",
    type: "select",
    required: false,
    options: [
      { value: "planned", label: "Planned" },
      { value: "in-progress", label: "In progress" },
      { value: "completed", label: "Completed" },
    ],
    placeholder: "Select a status",
  },
];

DATASET_CONFIG.artworks = [
  { key: "title", label: "Artwork title", type: "text", required: true },
  { key: "artist", label: "Attribution (only as permitted)", type: "text", required: false, placeholder: "e.g. Grade 5, Phnom Penh" },
  { key: "image", label: "Image", type: "image", required: false, wide: true },
  { key: "description", label: "The child’s explanation", type: "text", required: false, multiline: true },
];

export const DATASETS: Dataset[] = ["events", "resources", "actions", "artworks", "projects"];

/** Names shown in the admin sidebar. */
export const DATASET_LABELS: Record<Dataset, string> = {
  events: "Events & sessions",
  resources: "Resources",
  actions: "Agreed actions",
  artworks: "Artwork gallery",
  projects: "Projects / NAVA-Thon finalists",
};
export const LOCALES: Locale[] = ["en", "km"];
