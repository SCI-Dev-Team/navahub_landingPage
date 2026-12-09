import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminToken } from "@/lib/firebaseAdmin";
import { PAGE_COPY_TAG, isPageId } from "@/lib/pageContent";
import { readPageCopyFresh, writePageCopy } from "@/lib/pageContentServer";

export const runtime = "nodejs";

function apiError(error: unknown) {
  const err = error as Error & { status?: number };
  return NextResponse.json({ error: err.message }, { status: err.status ?? 400 });
}

/** GET /api/admin/pages?page=home (admin): one page's text in both languages. */
export async function GET(request: Request) {
  try {
    await requireAdminToken(request);
    const page = new URL(request.url).searchParams.get("page");
    if (!isPageId(page)) return NextResponse.json({ error: "Unknown page." }, { status: 400 });
    const doc = await readPageCopyFresh(page);
    return NextResponse.json({ page, en: doc?.en ?? {}, km: doc?.km ?? {}, exists: doc !== null });
  } catch (error) {
    return apiError(error);
  }
}

/** PUT /api/admin/pages (admin): replace one page's text, then refresh the public site. */
export async function PUT(request: Request) {
  try {
    await requireAdminToken(request);
    const body = (await request.json()) as { page?: unknown; en?: unknown; km?: unknown };
    if (!isPageId(body.page)) return NextResponse.json({ error: "Unknown page." }, { status: 400 });
    const doc = await writePageCopy(body.page, body.en, body.km);
    // Expire the cached copy now (not stale-while-revalidate) and re-render every page.
    revalidateTag(PAGE_COPY_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ page: body.page, ...doc });
  } catch (error) {
    return apiError(error);
  }
}
