import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, requireAdminToken } from "@/lib/firebaseAdmin";
import { MAX_MEDIA_BYTES, MEDIA_COLLECTION, detectImageType, mediaPath } from "@/lib/media";

export const runtime = "nodejs";

/**
 * POST /api/admin/media  (admin only)
 * Body: the raw image bytes (JPEG, PNG or WebP, at most MAX_MEDIA_BYTES).
 * Returns { id, url } where url is the public /api/media/<id> path.
 */
export async function POST(request: Request) {
  try {
    await requireAdminToken(request);

    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_MEDIA_BYTES) {
      return NextResponse.json({ error: "Image is too large (max 700 KB)." }, { status: 413 });
    }
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length === 0) {
      return NextResponse.json({ error: "No image received." }, { status: 400 });
    }
    if (bytes.length > MAX_MEDIA_BYTES) {
      return NextResponse.json({ error: "Image is too large (max 700 KB)." }, { status: 413 });
    }
    const contentType = detectImageType(bytes);
    if (!contentType) {
      return NextResponse.json({ error: "Only JPEG, PNG or WebP images can be uploaded." }, { status: 415 });
    }

    const ref = await getAdminDb()
      .collection(MEDIA_COLLECTION)
      .add({ contentType, size: bytes.length, data: Buffer.from(bytes), createdAt: FieldValue.serverTimestamp() });

    return NextResponse.json({ id: ref.id, url: mediaPath(ref.id) }, { status: 201 });
  } catch (error) {
    const err = error as Error & { status?: number };
    return NextResponse.json({ error: err.message }, { status: err.status ?? 500 });
  }
}
