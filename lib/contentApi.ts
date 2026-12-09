import type { Locale } from "@/lib/i18n";
import type { EventAnnouncement } from "@/lib/events";
import type { Project } from "@/lib/projects";
import type { Artwork, OutcomeAction, Resource, SiteSettings } from "@/lib/siteContent";

export type ContentPayload = {
  projects: Project[];
  events: EventAnnouncement[];
  resources: Resource[];
  actions: OutcomeAction[];
  artworks: Artwork[];
  settings: SiteSettings;
};

export type AdminEntry = {
  docId: string;
  id: number;
  locale: Locale;
  values: Record<string, unknown>;
};

// Short in-memory cache so components sharing the same payload (Hero, ProjectRows, ...)
// don't each issue their own request when they mount together.
// We intentionally do NOT persist to localStorage: stale content would keep showing
// on visitors' machines for the full TTL after an admin edit.
const CONTENT_CACHE_TTL_MS = 15_000;
const LEGACY_CONTENT_CACHE_KEY_PREFIX = "navahub:content:";

type ContentCacheEntry = {
  data: ContentPayload;
  expiresAt: number;
};

const contentCache = new Map<Locale, ContentCacheEntry>();
const inFlightContentRequests = new Map<Locale, Promise<ContentPayload>>();

function hasWindowStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function clearLegacyStorageCache() {
  if (!hasWindowStorage()) return;
  try {
    for (const locale of ["en", "km"] as const) {
      window.localStorage.removeItem(`${LEGACY_CONTENT_CACHE_KEY_PREFIX}${locale}`);
    }
  } catch {
    // Ignore storage failures (private mode / quota)
  }
}

function writeContentCache(locale: Locale, data: ContentPayload) {
  contentCache.set(locale, {
    data,
    expiresAt: Date.now() + CONTENT_CACHE_TTL_MS,
  });
}

/**
 * Projects and events for one language, from the public /api/content route.
 * (Firestore is closed to browsers; the route reads it with the Admin SDK.)
 */
export async function fetchContent(locale: Locale): Promise<ContentPayload> {
  // Clean up any stale entries written by previous versions of this module.
  clearLegacyStorageCache();

  const cached = contentCache.get(locale);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const activeRequest = inFlightContentRequests.get(locale);
  if (activeRequest) {
    return activeRequest;
  }

  const request = fetch(`/api/content?locale=${locale}`, { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Failed to load content (HTTP ${res.status}).`);
      }
      const payload = (await res.json()) as ContentPayload;
      writeContentCache(locale, payload);
      return payload;
    })
    .finally(() => {
      inFlightContentRequests.delete(locale);
    });

  inFlightContentRequests.set(locale, request);
  return request;
}
