import { getAdminDb } from "@/lib/firebaseAdmin";
import { MEDIA_COLLECTION, MEDIA_ID_RE } from "@/lib/media";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * GET /api/media/<id>
 * Public – serves an uploaded image. Each id is a new upload and never changes,
 * so browsers and CDNs may cache it for a year.
 */
export async function GET(_request: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  if (!MEDIA_ID_RE.test(id)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const snap = await getAdminDb().collection(MEDIA_COLLECTION).doc(id).get();
    const data = snap.data();
    const contentType = typeof data?.contentType === "string" ? data.contentType : "";
    if (!snap.exists || !Buffer.isBuffer(data?.data) || !ALLOWED_TYPES.has(contentType)) {
      return new Response("Not found", { status: 404 });
    }
    const body = new Uint8Array(data.data);
    return new Response(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(body.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Could not load image", { status: 500 });
  }
}
