import "server-only";
import crypto from "node:crypto";
import { ImageError, MAX_IMAGE_BYTES, processAvatar, processBanner, processThumbnail } from "@/lib/images";
import { safeFetch, UnsafeUrlError } from "@/lib/security/safe-fetch";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export class ThumbnailError extends Error {}

async function upload(ownerId: string, data: Buffer, prefix: string): Promise<string> {
  const db = createSupabaseAdminClient();
  if (!db) throw new ThumbnailError("File storage is not configured. Paste an image URL instead, or ask the administrator to configure Supabase Storage.");
  const path = `${ownerId}/${prefix}-${crypto.randomUUID()}.webp`; // unguessable name inside the owner's folder
  const { error } = await db.storage.from("thumbnails").upload(path, data, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) throw new ThumbnailError("The image could not be stored. Please try again.");
  return db.storage.from("thumbnails").getPublicUrl(path).data.publicUrl;
}

/** Download an image from a user-supplied URL through the SSRF-guarded fetcher. */
export async function fetchImageBuffer(url: string): Promise<Buffer> {
  try {
    const r = await safeFetch(url, { maxBytes: MAX_IMAGE_BYTES + 1, headers: { accept: "image/*" } });
    if (r.status >= 400) throw new ThumbnailError(`The image URL returned HTTP ${r.status}.`);
    if (r.truncated) throw new ThumbnailError("Images must be 5 MB or smaller.");
    return r.bytes;
  } catch (e) {
    if (e instanceof ThumbnailError) throw e;
    if (e instanceof UnsafeUrlError) throw new ThumbnailError(`Image URL blocked: ${e.message}.`);
    throw new ThumbnailError("The image URL could not be downloaded.");
  }
}

/**
 * Resolve the thumbnail fields of a form: an uploaded file wins over a pasted URL. The result is always
 * a validated, cropped 16:9 WebP stored in our bucket — arbitrary remote images are never hot-linked.
 * Returns null when the form supplied no new image.
 */
export async function thumbnailFromForm(fd: FormData, ownerId: string, fx: number, fy: number): Promise<string | null> {
  const file = fd.get("thumbnail_file");
  const urlRaw = typeof fd.get("thumbnail_url") === "string" ? (fd.get("thumbnail_url") as string).trim() : "";
  try {
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_IMAGE_BYTES) throw new ThumbnailError("Images must be 5 MB or smaller.");
      const { data } = await processThumbnail(Buffer.from(await file.arrayBuffer()), fx, fy);
      return await upload(ownerId, data, "thumb");
    }
    if (urlRaw) {
      const { data } = await processThumbnail(await fetchImageBuffer(urlRaw), fx, fy);
      return await upload(ownerId, data, "thumb");
    }
  } catch (e) {
    if (e instanceof ImageError || e instanceof ThumbnailError) throw new ThumbnailError(e.message);
    throw e;
  }
  return null;
}

/**
 * Profile images must use the signed-in user (Supabase Storage RLS). A
 * service-role key is intentionally NOT required. The 0002 migration provides
 * insert permissions for the owner folder in the public thumbnails bucket.
 * Both file and HTTPS URL are supported; uploaded files take priority.
 */
export async function storeProfileImage(fd: FormData, field: "avatar" | "banner", ownerId: string): Promise<string | null> {
  const file = fd.get(field);
  const fromUrl = fd.get(`${field}_url`);
  const url = typeof fromUrl === "string" ? fromUrl.trim() : "";
  const hasFile = file instanceof File && file.size > 0;
  if (!hasFile && !url) return null;
  try {
    const original = hasFile
      ? (file.size <= MAX_IMAGE_BYTES
          ? Buffer.from(await file.arrayBuffer())
          : (() => { throw new ThumbnailError("Images must be 5 MB or smaller."); })())
      : await fetchImageBuffer(url);
    const processed = field === "avatar" ? await processAvatar(original) : await processBanner(original);
    const db = await createSupabaseServerClient();
    if (!db) throw new ThumbnailError("Supabase is not configured. Please contact the administrator.");
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user || user.id !== ownerId) throw new ThumbnailError("Please sign in again before uploading an image.");
    const path = `${ownerId}/${field}-${crypto.randomUUID()}.webp`;
    const { error } = await db.storage.from("thumbnails").upload(path, processed, {
      contentType: "image/webp", cacheControl: "31536000", upsert: false,
    });
    if (error) {
      if (/bucket not found|not found/i.test(error.message)) throw new ThumbnailError("Profile image storage bucket is missing. Run Supabase migration 0002_storage_realtime.sql.");
      if (/policy|permission|unauthorized|security/i.test(error.message)) throw new ThumbnailError("Storage permission denied. Check the thumbnails owner-insert policy in Supabase.");
      throw new ThumbnailError(`Profile image upload failed: ${error.message}`);
    }
    return db.storage.from("thumbnails").getPublicUrl(path).data.publicUrl;
  } catch (e) {
    if (e instanceof ImageError || e instanceof ThumbnailError) throw new ThumbnailError(e.message);
    throw new ThumbnailError("Couldn't process or upload this image. Use PNG, JPG or WebP (under 5 MB).");
  }
}
