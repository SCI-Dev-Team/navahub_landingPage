import { getAdminDb } from "@/lib/firebaseAdmin";
import { EMPTY_SITE_SETTINGS, SITE_SETTINGS_FIELDS, isSafeLink, type SiteSettings } from "@/lib/siteContent";

const SETTINGS_DOC = { collection: "siteSettings", id: "main" } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function readSiteSettings(): Promise<SiteSettings> {
  const snap = await getAdminDb().collection(SETTINGS_DOC.collection).doc(SETTINGS_DOC.id).get();
  const data = snap.data() ?? {};
  const settings = { ...EMPTY_SITE_SETTINGS };
  for (const { key } of SITE_SETTINGS_FIELDS) {
    if (typeof data[key] === "string") settings[key] = data[key];
  }
  return settings;
}

/** Validate and store the settings; returns what was saved. */
export async function writeSiteSettings(input: Record<string, unknown>): Promise<SiteSettings> {
  const settings = { ...EMPTY_SITE_SETTINGS };
  for (const { key, label, kind } of SITE_SETTINGS_FIELDS) {
    const value = typeof input[key] === "string" ? input[key].trim().slice(0, 500) : "";
    if (value) {
      if (kind === "email" && !EMAIL_RE.test(value)) throw new Error(`"${label}" must be an email address.`);
      if (kind === "link" && !isSafeLink(value)) {
        throw new Error(`"${label}" must start with https:// (or be a link on this site, starting with /).`);
      }
    }
    settings[key] = value;
  }
  await getAdminDb().collection(SETTINGS_DOC.collection).doc(SETTINGS_DOC.id).set(settings);
  return settings;
}
