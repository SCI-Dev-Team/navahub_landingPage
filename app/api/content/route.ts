import { NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { readSiteSettings } from "@/lib/siteSettingsServer";

export const runtime = "nodejs";

const PUBLIC_COLLECTIONS = ["projects", "events", "resources", "actions", "artworks"] as const;

// Firestore Timestamps become ISO strings, which the site's date helpers (toJsDate) read.
function toPlain(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, toPlain(inner)]));
  }
  return value;
}

function byId(a: Record<string, unknown>, b: Record<string, unknown>) {
  return (typeof a.id === "number" ? a.id : 0) - (typeof b.id === "number" ? b.id : 0);
}

/**
 * GET /api/content?locale=en|km
 * Public endpoint – the site's projects, events, resources, agreed actions and artworks for one
 * language, plus the site-wide settings (contacts and links).
 * Read with the Admin SDK so Firestore itself can stay closed to browsers. No auth.
 */
export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale");
  if (locale !== "en" && locale !== "km") {
    return NextResponse.json({ error: "Invalid locale." }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const [lists, settings] = await Promise.all([
      Promise.all(
        PUBLIC_COLLECTIONS.map(async (name) => {
          const snap = await db.collection(name).where("locale", "==", locale).get();
          return snap.docs.map((doc) => toPlain(doc.data()) as Record<string, unknown>).sort(byId);
        }),
      ),
      readSiteSettings(),
    ]);
    const [projects, events, resources, actions, artworks] = lists;
    return NextResponse.json(
      { projects, events, resources, actions, artworks, settings },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
