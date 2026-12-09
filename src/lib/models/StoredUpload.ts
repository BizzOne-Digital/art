import { Schema, models, model } from "mongoose";

/**
 * Admin-uploaded images, stored in MongoDB so they survive redeploys and work
 * on serverless hosts with a read-only filesystem (e.g. Vercel).
 * Content documents keep only the URL string: /api/uploads/<folder>/<filename>.
 */
export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

const StoredUploadSchema = new Schema(
  {
    folder: { type: String, required: true, enum: UPLOAD_FOLDERS },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });

export const StoredUploadModel =
  models.StoredUpload || model("StoredUpload", StoredUploadSchema);
