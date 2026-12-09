import { connectDB } from "./mongodb";
import {
  GalleryModel,
  PageModel,
  ProductModel,
  ProgramModel,
  ServiceModel,
  StoredUploadModel,
  TestimonialModel,
} from "./models";
import { UPLOAD_FOLDERS, type UploadFolder } from "./models/StoredUpload";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const UPLOAD_URL_PREFIX = "/api/uploads/";
export const PLACEHOLDER_IMAGE = "/placeholder.svg";

export const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function isUploadFolder(value: unknown): value is UploadFolder {
  return typeof value === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(value);
}

/** True when the bytes really start like the claimed image type. */
export function matchesImageSignature(mime: string, b: Buffer): boolean {
  switch (mime) {
    case "image/jpeg":
      return b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "image/png":
      return b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/gif":
      return b.length > 6 && ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString("ascii"));
    case "image/webp":
      return (
        b.length > 12 &&
        b.subarray(0, 4).toString("ascii") === "RIFF" &&
        b.subarray(8, 12).toString("ascii") === "WEBP"
      );
    default:
      return false;
  }
}

/** Filenames we generate: <timestamp>-<hex>.<ext>. Reject anything else (no `..`, no `/`). */
export function isSafeFilename(name: string): boolean {
  return /^[0-9]{10,}-[a-f0-9]{8,}\.(jpg|png|webp|gif)$/.test(name);
}

export function parseUploadUrl(
  url: string | undefined | null
): { folder: UploadFolder; filename: string } | null {
  if (!url || !url.startsWith(UPLOAD_URL_PREFIX)) return null;
  const parts = url.slice(UPLOAD_URL_PREFIX.length).split("/");
  if (parts.length !== 2) return null;
  const [folder, filename] = parts;
  if (!isUploadFolder(folder) || !isSafeFilename(filename)) return null;
  return { folder, filename };
}

/** Legacy `/uploads/...` files lived on disk and do not exist after deploy: show a placeholder. */
export function resolveImageSrc(url: string | undefined | null): string {
  if (!url) return PLACEHOLDER_IMAGE;
  if (url.startsWith("/uploads/")) return PLACEHOLDER_IMAGE;
  return url;
}

async function isStillReferenced(url: string): Promise<boolean> {
  const checks = await Promise.all([
    ProductModel.exists({ image: url }),
    GalleryModel.exists({ image: url }),
    ProgramModel.exists({ image: url }),
    ServiceModel.exists({ image: url }),
    TestimonialModel.exists({ image: url }),
    PageModel.exists({ "sections.image": url }),
  ]);
  return checks.some(Boolean);
}

/**
 * Delete the stored file behind an /api/uploads/ URL. Does nothing for other URLs and
 * keeps the file when another record still uses it. Call it AFTER the content
 * document no longer points at the old URL.
 */
export async function deleteUploadByUrl(url: string | undefined | null): Promise<boolean> {
  const parsed = parseUploadUrl(url);
  if (!parsed || !url) return false;
  await connectDB();
  if (await isStillReferenced(url)) return false;
  const res = await StoredUploadModel.deleteOne(parsed);
  return (res.deletedCount ?? 0) > 0;
}

/** Delete every old upload URL that is no longer in use after an edit. */
export async function cleanupReplacedUploads(
  oldUrls: Array<string | undefined | null>,
  newUrls: Array<string | undefined | null>
): Promise<void> {
  const keep = new Set(newUrls.filter(Boolean));
  for (const url of new Set(oldUrls)) {
    if (url && !keep.has(url)) await deleteUploadByUrl(url);
  }
}
