import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/firebaseAdmin";
import { readSiteSettings, writeSiteSettings } from "@/lib/siteSettingsServer";

export const runtime = "nodejs";

function apiError(error: unknown) {
  const err = error as Error & { status?: number };
  return NextResponse.json({ error: err.message }, { status: err.status ?? 400 });
}

/** GET /api/admin/settings (admin): the site-wide contacts and links. */
export async function GET(request: Request) {
  try {
    await requireAdminToken(request);
    return NextResponse.json({ settings: await readSiteSettings() });
  } catch (error) {
    return apiError(error);
  }
}

/** PUT /api/admin/settings (admin): replace the site-wide contacts and links. */
export async function PUT(request: Request) {
  try {
    await requireAdminToken(request);
    const body = (await request.json()) as { settings?: Record<string, unknown> };
    return NextResponse.json({ settings: await writeSiteSettings(body.settings ?? {}) });
  } catch (error) {
    return apiError(error);
  }
}
