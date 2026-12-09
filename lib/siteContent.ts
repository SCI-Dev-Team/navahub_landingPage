// Content types for the Children Week site beyond events: the resources library,
// the "Agreed actions" table on Outcomes, and site-wide settings (contacts and links).

export const RESOURCE_TYPES = ["agenda", "presentation", "research", "summary", "children", "report"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

/** [English, Khmer] label for each resource type ("all" is the filter's default). */
export const RESOURCE_TYPE_LABELS: Record<ResourceType | "all", [string, string]> = {
  all: ["All resources", "ឯកសារទាំងអស់"],
  agenda: ["Agendas", "របៀបវារៈ"],
  presentation: ["Presentations", "បទបង្ហាញ"],
  research: ["Research & evidence", "ការស្រាវជ្រាវ និងភស្តុតាង"],
  summary: ["Session summaries", "សេចក្តីសង្ខេបវគ្គ"],
  children: ["Children’s contributions", "ការរួមចំណែករបស់កុមារ"],
  report: ["Reports", "របាយការណ៍"],
};

export type Resource = {
  id: number;
  title: string;
  description: string;
  type: ResourceType | "";
  language: string;
  source: string;
  /** Link to the published file; empty while it isn't available yet */
  url: string;
};

export const ACTION_STATUSES = ["planned", "in-progress", "completed"] as const;
export type ActionStatus = (typeof ACTION_STATUSES)[number];

export const ACTION_STATUS_LABELS: Record<ActionStatus, [string, string]> = {
  planned: ["Planned", "គ្រោងទុក"],
  "in-progress": ["In progress", "កំពុងអនុវត្ត"],
  completed: ["Completed", "បានបញ្ចប់"],
};

/** One drawing in the Children’s Voices gallery (Admin → Artwork gallery). */
export type Artwork = {
  id: number;
  title: string;
  artist: string;
  image: string;
  description: string;
};

/** One row of the Outcomes "Agreed actions & progress" table. */
export type OutcomeAction = {
  id: number;
  action: string;
  organisation: string;
  milestone: string;
  status: ActionStatus | "";
};

/** Site-wide contacts and links, edited under Admin → Site settings. Empty means "to be confirmed". */
export type SiteSettings = {
  contactEmail: string;
  contactPhone: string;
  mediaEmail: string;
  registrationUrl: string;
  fullAgendaUrl: string;
  safeguardingUrl: string;
};

export const SITE_SETTINGS_FIELDS: { key: keyof SiteSettings; label: string; kind: "email" | "phone" | "link"; hint: string }[] = [
  { key: "contactEmail", label: "Contact email", kind: "email", hint: "Shown on the Contact page for the organising team." },
  { key: "contactPhone", label: "Contact phone", kind: "phone", hint: "Shown on the Contact page." },
  { key: "mediaEmail", label: "Media enquiries email", kind: "email", hint: "Shown on the Contact page." },
  { key: "registrationUrl", label: "Registration link", kind: "link", hint: "The Programme page's Registration button, e.g. a /register/… form link." },
  { key: "fullAgendaUrl", label: "Full programme download", kind: "link", hint: "The Programme page's Download Full Programme button." },
  { key: "safeguardingUrl", label: "Safeguarding reporting channel", kind: "link", hint: "The Contact page's Raise a concern button." },
];

export const EMPTY_SITE_SETTINGS: SiteSettings = {
  contactEmail: "",
  contactPhone: "",
  mediaEmail: "",
  registrationUrl: "",
  fullAgendaUrl: "",
  safeguardingUrl: "",
};

/** A link the site may use in href: http(s), or a path on this site ("/register/…"). */
export function isSafeLink(value: string | undefined | null): value is string {
  if (!value) return false;
  if (/^\/(?!\/)/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
