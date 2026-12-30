/**
 * Shrinks a photo in the browser before uploading: phone photos are often 5-10 MB, and the hosting rejects
 * requests over about 4.5 MB. Small files are sent as they are.
 */
async function shrink(file: File): Promise<Blob> {
  const MAX_EDGE = 1800;
  if (file.size < 1_000_000) return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file; // not a readable image: let the server explain
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.fillStyle = "#fff"; // transparent PNGs would otherwise turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.88));
}

/** Uploads one admin photo and returns its URL. */
export async function uploadPhoto(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", await shrink(file), file.name);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd, credentials: "same-origin" });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.url) throw new Error(json?.error || "Upload failed");
  return json.url as string;
}
