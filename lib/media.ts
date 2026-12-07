// Small uploaded images (e.g. mentor photos) stored in the Firestore "media" collection and
// served from /api/media/<id>. Firebase Storage isn't enabled on this project, so uploads are
// resized in the browser first to stay well under Firestore's 1 MiB document limit.

export const MEDIA_COLLECTION = "media";
export const MAX_MEDIA_BYTES = 700 * 1024;

export type ImageType = "image/jpeg" | "image/png" | "image/webp";

const MEDIA_ID = "[A-Za-z0-9_-]{10,64}";
export const MEDIA_ID_RE = new RegExp(`^${MEDIA_ID}$`);
/** Path stored in content for an uploaded image, e.g. "/api/media/abc123…". */
export const MEDIA_PATH_RE = new RegExp(`^/api/media/${MEDIA_ID}$`);

export function mediaPath(id: string): string {
  return `/api/media/${id}`;
}

/** Identify JPEG / PNG / WebP from the file's first bytes (not from the client's claimed type). */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) {
    return "image/png";
  }
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}
