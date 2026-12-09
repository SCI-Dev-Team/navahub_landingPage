import { unstable_cache } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";
import {
  PAGES_COLLECTION,
  PAGE_COPY_TAG,
  fieldsFor,
  sanitizePageCopy,
  type CopyCard,
  type PageCopy,
  type PageDoc,
  type PageId,
} from "@/lib/pageContent";

/** Keep only the schema's keys with the right shapes, so the pages never get surprises. */
function normalize(page: PageId, raw: unknown): PageCopy {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out: PageCopy = {};
  for (const field of fieldsFor(page)) {
    const value = source[field.key];
    if (field.type === "text" || field.type === "multiline") out[field.key] = typeof value === "string" ? value : "";
    else if (field.type === "lines") out[field.key] = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
    else {
      out[field.key] = Array.isArray(value)
        ? value
            .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === "object")
            .map((c) => {
              const card: CopyCard = { title: "", text: "" };
              for (const key of field.cardFields) card[key] = typeof c[key] === "string" ? (c[key] as string) : "";
              return card;
            })
        : [];
    }
  }
  return out;
}

async function readUncached(page: PageId): Promise<PageDoc | null> {
  const snap = await getAdminDb().collection(PAGES_COLLECTION).doc(page).get();
  if (!snap.exists) return null;
  const data = snap.data() ?? {};
  return { en: normalize(page, data.en), km: normalize(page, data.km) };
}

const readCached = unstable_cache(readUncached, ["page-copy-v1"], { revalidate: 300, tags: [PAGE_COPY_TAG] });

/**
 * One page's text in both languages, or null when it hasn't been created yet or Firestore
 * can't be reached (the page then renders without those words instead of failing).
 */
export async function readPageCopy(page: PageId): Promise<PageDoc | null> {
  try {
    return await readCached(page);
  } catch (error) {
    console.error(`[page copy] could not read "${page}":`, error instanceof Error ? error.message : error);
    return null;
  }
}

/** Admin: the stored text, uncached. */
export async function readPageCopyFresh(page: PageId): Promise<PageDoc | null> {
  return readUncached(page);
}

/** Admin: validate both languages and replace the page's text. */
export async function writePageCopy(page: PageId, en: unknown, km: unknown): Promise<PageDoc> {
  const doc: PageDoc = { en: sanitizePageCopy(page, en, "English"), km: sanitizePageCopy(page, km, "Khmer") };
  await getAdminDb()
    .collection(PAGES_COLLECTION)
    .doc(page)
    .set({ ...doc, updatedAt: FieldValue.serverTimestamp() });
  return doc;
}
