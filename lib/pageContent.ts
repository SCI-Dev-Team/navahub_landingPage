// Editable page text ("copy") for the public site. Each page's words live in Firestore
// (collection `pages`, one document per page, `{ en: {...}, km: {...} }`) and are edited in
// Admin → Page content. Interface labels (buttons, filters, statuses) stay in code.

import { isSafeLink } from "@/lib/siteContent";

export const PAGES_COLLECTION = "pages";
/** Cache tag for page copy read on the server; the admin save expires it. */
export const PAGE_COPY_TAG = "page-copy";

export type CopyCard = {
  eyebrow?: string;
  title: string;
  text: string;
  linkLabel?: string;
  href?: string;
};
export type CardFieldKey = keyof CopyCard;
export type CopyValue = string | string[] | CopyCard[];
export type PageCopy = Record<string, CopyValue>;
/** Both languages of one page. Khmer values that are empty fall back to English. */
export type PageDoc = { en: PageCopy; km: PageCopy };

type Base = { key: string; label: string; group: string; help?: string };
export type CopyField =
  | (Base & { type: "text" })
  | (Base & { type: "multiline" })
  | (Base & { type: "lines" })
  | (Base & { type: "cards"; cardFields: readonly CardFieldKey[] });

export const COPY_LIMITS = { text: 300, multiline: 3000, lines: 20, line: 300, cards: 12, cardText: 1500 } as const;

const header = (what: string) =>
  [
    { key: "topEyebrow", label: "Small heading (red)", type: "text", group: "Page header" },
    { key: "topTitle", label: `${what} title`, type: "text", group: "Page header" },
    { key: "topLead", label: "Introduction", type: "multiline", group: "Page header" },
  ] as const;

export const PAGE_FIELDS = {
  site: [
    { key: "brandName", label: "Brand name (header)", type: "text", group: "Header", help: "Shown in capitals; a final year is shown in bold." },
    { key: "brandSub", label: "Brand subtitle (header)", type: "text", group: "Header" },
    { key: "footerTitle", label: "Footer title", type: "text", group: "Footer" },
    { key: "footerTagline", label: "Footer tagline", type: "text", group: "Footer" },
    { key: "footerDates", label: "Dates & place", type: "text", group: "Footer" },
    { key: "footerCredit", label: "Bottom line (left)", type: "text", group: "Footer" },
    { key: "footerNote", label: "Bottom line (right)", type: "text", group: "Footer" },
    { key: "metaTitle", label: "Browser tab / search title", type: "text", group: "Search engines", help: "English is used." },
    { key: "metaDescription", label: "Search description", type: "multiline", group: "Search engines", help: "English is used." },
  ],
  home: [
    { key: "heroEyebrow", label: "Small heading (red)", type: "text", group: "Hero" },
    { key: "heroTitle", label: "Main title", type: "text", group: "Hero" },
    { key: "heroLead", label: "Introduction", type: "multiline", group: "Hero" },
    { key: "heroDetails", label: "Dates & venue", type: "text", group: "Hero" },
    { key: "heroPrimaryLabel", label: "Main button (to the programme)", type: "text", group: "Hero" },
    { key: "heroSecondaryLabel", label: "Second button (to Watch)", type: "text", group: "Hero" },
    { key: "heroArtCaption", label: "Picture caption", type: "text", group: "Hero" },
    { key: "ribbonLeft", label: "Ribbon text (left)", type: "text", group: "Green ribbon" },
    { key: "ribbonRight", label: "Ribbon text (right)", type: "text", group: "Green ribbon" },
    { key: "hubEyebrow", label: "Small heading (red)", type: "text", group: "Hub" },
    { key: "hubTitle", label: "Title", type: "text", group: "Hub" },
    { key: "hubIntro", label: "Introduction", type: "multiline", group: "Hub" },
    { key: "hubCards", label: "Cards", type: "cards", group: "Hub", cardFields: ["eyebrow", "title", "text", "linkLabel", "href"] },
    { key: "spotlightEyebrow", label: "Small heading (red)", type: "text", group: "Programme spotlight", help: "Shows sessions marked “Featured”, else the next three." },
    { key: "spotlightTitle", label: "Title", type: "text", group: "Programme spotlight" },
    { key: "spotlightLinkLabel", label: "Link to the full programme", type: "text", group: "Programme spotlight" },
    { key: "spotlightEmpty", label: "Text when there are no sessions", type: "text", group: "Programme spotlight" },
    { key: "voicesEyebrow", label: "Small heading (red)", type: "text", group: "Children’s voices teaser" },
    { key: "voicesTitle", label: "Title", type: "text", group: "Children’s voices teaser" },
    { key: "voicesLead", label: "Introduction", type: "multiline", group: "Children’s voices teaser" },
    { key: "voicesButtonLabel", label: "Button (to Children’s Voices)", type: "text", group: "Children’s voices teaser" },
    { key: "voicesPoints", label: "List (one item per line)", type: "lines", group: "Children’s voices teaser" },
  ],
  about: [
    ...header("Page"),
    { key: "introTitle", label: "Title", type: "text", group: "Introduction" },
    { key: "introText", label: "Text", type: "multiline", group: "Introduction" },
    { key: "aimsTitle", label: "Aims title", type: "text", group: "Introduction" },
    { key: "aims", label: "Aims (one per line)", type: "lines", group: "Introduction" },
    { key: "themesTitle", label: "Title", type: "text", group: "Themes" },
    { key: "themes", label: "Theme cards", type: "cards", group: "Themes", cardFields: ["title", "text"] },
    { key: "partnersTitle", label: "Title", type: "text", group: "Partners" },
    { key: "partnersText", label: "Text", type: "multiline", group: "Partners" },
    { key: "partners", label: "Partner names (one per line)", type: "lines", group: "Partners" },
    { key: "partnersNote", label: "Small note", type: "text", group: "Partners" },
  ],
  programme: [
    ...header("Page"),
    { key: "timesNote", label: "Note under the day filter", type: "text", group: "Notes" },
    { key: "notice", label: "Notice (yellow box)", type: "multiline", group: "Notes" },
  ],
  watch: [
    ...header("Page"),
    { key: "pendingText", label: "Player text when no video is linked yet", type: "multiline", group: "Player" },
    { key: "notice", label: "Notice (yellow box)", type: "multiline", group: "Notes" },
    { key: "privacyNote", label: "Small note", type: "multiline", group: "Notes" },
  ],
  resources: [
    ...header("Page"),
    { key: "placeholderNote", label: "Note above the list", type: "text", group: "Notes" },
    { key: "usageNote", label: "Note below the list", type: "multiline", group: "Notes" },
  ],
  voices: [
    ...header("Page"),
    { key: "galleryEyebrow", label: "Small heading (red)", type: "text", group: "Drawing gallery", help: "Artworks are added under Admin → Artwork gallery." },
    { key: "galleryTitle", label: "Title", type: "text", group: "Drawing gallery" },
    { key: "galleryIntro", label: "Introduction", type: "multiline", group: "Drawing gallery" },
    { key: "galleryEmpty", label: "Text when no artwork is published", type: "text", group: "Drawing gallery" },
    {
      key: "storyCards", label: "Cards", type: "cards", group: "Debate & youth perspectives",
      cardFields: ["eyebrow", "title", "text", "linkLabel", "href"],
      help: "A link like /events/4 opens that session’s details.",
    },
    { key: "finalistsEyebrow", label: "Small heading (red)", type: "text", group: "NAVA-Thon finalists", help: "Finalists are added under Admin → Projects / NAVA-Thon finalists." },
    { key: "finalistsTitle", label: "Title", type: "text", group: "NAVA-Thon finalists" },
    { key: "finalistsLead", label: "Introduction", type: "multiline", group: "NAVA-Thon finalists" },
    { key: "finalistsEmpty", label: "Text when no finalist is published", type: "text", group: "NAVA-Thon finalists" },
    { key: "permissionsNote", label: "Notice (yellow box)", type: "multiline", group: "Notes" },
  ],
  outcomes: [
    ...header("Page"),
    { key: "steps", label: "Follow-up steps", type: "cards", group: "Follow-up", cardFields: ["title", "text"] },
    { key: "actionsTitle", label: "Title", type: "text", group: "Agreed actions", help: "Rows come from Admin → Agreed actions." },
    { key: "actionsEmpty", label: "Text when there are no actions", type: "multiline", group: "Agreed actions" },
    { key: "reportsLinkLabel", label: "Button (to Resources)", type: "text", group: "Agreed actions" },
  ],
  contact: [
    ...header("Page"),
    { key: "teamTitle", label: "Organising team title", type: "text", group: "Contacts", help: "Emails and phone come from Admin → Site settings." },
    { key: "mediaTitle", label: "Media enquiries title", type: "text", group: "Contacts" },
    { key: "attendingTitle", label: "Title", type: "text", group: "Attending in person" },
    { key: "attendingText", label: "Text", type: "multiline", group: "Attending in person" },
    { key: "accessibilityTitle", label: "Title", type: "text", group: "Accessibility" },
    { key: "accessibilityText", label: "Text", type: "multiline", group: "Accessibility" },
    { key: "concernTitle", label: "Title", type: "text", group: "Raise a concern", help: "The reporting link comes from Admin → Site settings." },
    { key: "concernText", label: "Text", type: "multiline", group: "Raise a concern" },
  ],
} as const satisfies Record<string, readonly CopyField[]>;

export type PageId = keyof typeof PAGE_FIELDS;
export const PAGE_IDS = Object.keys(PAGE_FIELDS) as PageId[];

export const PAGE_LABELS: Record<PageId, string> = {
  site: "Site-wide (header & footer)",
  home: "Home",
  about: "About",
  programme: "Programme",
  watch: "Watch",
  resources: "Resources",
  voices: "Children’s Voices",
  outcomes: "Outcomes",
  contact: "Contact",
};

/** Where each page can be viewed (for the admin “View page” link). */
export const PAGE_PATHS: Record<PageId, string> = {
  site: "/",
  home: "/",
  about: "/about",
  programme: "/programme",
  watch: "/watch",
  resources: "/resources",
  voices: "/voices",
  outcomes: "/outcomes",
  contact: "/contact",
};

export const CARD_FIELD_LABELS: Record<CardFieldKey, string> = {
  eyebrow: "Small heading",
  title: "Title",
  text: "Text",
  linkLabel: "Link text",
  href: "Link (https://… or /page)",
};

type FieldOf<P extends PageId> = (typeof PAGE_FIELDS)[P][number];
export type TextKey<P extends PageId> = Extract<FieldOf<P>, { type: "text" | "multiline" }>["key"];
export type LinesKey<P extends PageId> = Extract<FieldOf<P>, { type: "lines" }>["key"];
export type CardsKey<P extends PageId> = Extract<FieldOf<P>, { type: "cards" }>["key"];

export function isPageId(value: unknown): value is PageId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(PAGE_FIELDS, value);
}

export function fieldsFor(page: PageId): readonly CopyField[] {
  return PAGE_FIELDS[page];
}

function isEmpty(value: CopyValue | undefined): boolean {
  if (value === undefined) return true;
  return typeof value === "string" ? value.trim() === "" : value.length === 0;
}

/** Read one value for a language; an empty Khmer value falls back to English. */
export function pickCopy(doc: PageDoc | null | undefined, locale: "en" | "km", key: string): CopyValue | undefined {
  if (!doc) return undefined;
  const own = doc[locale]?.[key];
  return isEmpty(own) && locale !== "en" ? doc.en?.[key] : own;
}

/**
 * Check and tidy one language of a page before saving. Unknown keys are dropped, every
 * schema key is present in the result, and links must be https://, http:// or /page.
 * Throws an Error with a readable message on invalid input.
 */
export function sanitizePageCopy(page: PageId, input: unknown, languageName: string): PageCopy {
  const source = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
  const out: PageCopy = {};
  const where = (field: CopyField) => `${languageName} · ${field.group} · ${field.label}`;
  const str = (value: unknown, max: number, field: CopyField, what = "") => {
    if (value === undefined || value === null) return "";
    if (typeof value !== "string") throw new Error(`"${where(field)}${what}" must be text.`);
    const trimmed = value.replace(/\r\n/g, "\n").trim();
    if (trimmed.length > max) throw new Error(`"${where(field)}${what}" is too long (max ${max} characters).`);
    return trimmed;
  };

  for (const field of fieldsFor(page)) {
    const value = source[field.key];
    if (field.type === "text") out[field.key] = str(value, COPY_LIMITS.text, field).replace(/\s*\n\s*/g, " ");
    else if (field.type === "multiline") out[field.key] = str(value, COPY_LIMITS.multiline, field);
    else if (field.type === "lines") {
      const list = typeof value === "string" ? value.split("\n") : Array.isArray(value) ? value : value == null ? [] : null;
      if (!list) throw new Error(`"${where(field)}" must be a list.`);
      const lines = list.map((line, i) => str(line, COPY_LIMITS.line, field, ` (line ${i + 1})`)).filter(Boolean);
      if (lines.length > COPY_LIMITS.lines) throw new Error(`"${where(field)}" can have at most ${COPY_LIMITS.lines} lines.`);
      out[field.key] = lines;
    } else {
      if (value != null && !Array.isArray(value)) throw new Error(`"${where(field)}" must be a list of cards.`);
      const cards: CopyCard[] = [];
      for (const [i, raw] of (value ?? []).entries()) {
        const card = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
        const at = ` (card ${i + 1}`;
        const next: CopyCard = { title: "", text: "" };
        for (const key of field.cardFields) {
          const max = key === "text" ? COPY_LIMITS.cardText : COPY_LIMITS.text;
          next[key] = str(card[key], max, field, `${at}, ${CARD_FIELD_LABELS[key].toLowerCase()})`);
        }
        if (next.href && !isSafeLink(next.href)) {
          throw new Error(`"${where(field)}${at})" link must start with https:// or / (a page on this site).`);
        }
        if (Object.values(next).some(Boolean)) cards.push(next);
      }
      if (cards.length > COPY_LIMITS.cards) throw new Error(`"${where(field)}" can have at most ${COPY_LIMITS.cards} cards.`);
      out[field.key] = cards;
    }
  }
  return out;
}
