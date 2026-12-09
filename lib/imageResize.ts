/**
 * Centre-crop an image file to a square and re-encode it as JPEG, so uploads stay small
 * (a 480px photo is usually 30–60 KB). Browser only.
 */
export async function squareJpeg(file: File, size = 480, quality = 0.85): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image format can't be read. Please use a JPEG, PNG or WebP photo.");
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const target = Math.min(size, side);
  const canvas = document.createElement("canvas");
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the image.");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, target, target);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not process the image."))), "image/jpeg", quality),
  );
}

/**
 * Shrink an image to fit within `maxSide` pixels (keeping its shape) and re-encode it as
 * JPEG under `maxBytes`, lowering the size/quality step by step if needed. Browser only.
 */
export async function fitJpeg(file: File, maxBytes: number, maxSide = 1600): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image format can't be read. Please use a JPEG, PNG or WebP photo.");
  }
  try {
    for (const [side, quality] of [[maxSide, 0.85], [maxSide, 0.72], [1200, 0.72], [900, 0.68], [700, 0.6]] as const) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not process the image.");
      ctx.fillStyle = "#ffffff"; // transparent PNG areas become white, not black
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process the image."))), "image/jpeg", quality),
      );
      if (blob.size <= maxBytes) return blob;
    }
    throw new Error("This image is too detailed to upload. Please use a smaller photo.");
  } finally {
    bitmap.close();
  }
}
