import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { isAuthenticated } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { StoredUploadModel } from "@/lib/models";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  UPLOAD_URL_PREFIX,
  isUploadFolder,
  matchesImageSignature,
} from "@/lib/uploads";

export const runtime = "nodejs";

/** Admin image upload. The file is stored in MongoDB, never on disk. */
export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid form data" }, { status: 400 });
  }

  const folder = form.get("folder");
  if (!isUploadFolder(folder)) {
    return NextResponse.json(
      { success: false, error: "Invalid folder. Use products, gallery, pages or misc." },
      { status: 400 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: "No file received" }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { success: false, error: "Only JPEG, PNG, WebP or GIF images are allowed." },
      { status: 400 }
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { success: false, error: "Image is too large. Maximum size is 8 MB." },
      { status: 413 }
    );
  }

  const data = Buffer.from(await file.arrayBuffer());
  if (data.length === 0 || data.length > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ success: false, error: "Invalid image size." }, { status: 400 });
  }
  if (!matchesImageSignature(file.type, data)) {
    return NextResponse.json(
      { success: false, error: "The file content does not match an image of that type." },
      { status: 400 }
    );
  }

  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;

  try {
    await connectDB();
    await StoredUploadModel.create({
      folder,
      filename,
      mimeType: file.type,
      size: data.length,
      data,
    });
  } catch (err) {
    console.error("upload failed:", err);
    return NextResponse.json({ success: false, error: "Could not save the image." }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    url: `${UPLOAD_URL_PREFIX}${folder}/${filename}`,
    filename,
    size: data.length,
    folder,
  });
}
