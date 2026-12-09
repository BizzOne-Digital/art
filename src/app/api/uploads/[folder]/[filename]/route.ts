import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { StoredUploadModel } from "@/lib/models";
import { isSafeFilename, isUploadFolder } from "@/lib/uploads";

export const runtime = "nodejs";

/** Public image endpoint: serves a stored upload with long-lived caching. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ folder: string; filename: string }> }
) {
  const { folder, filename } = await params;

  // Reject path tricks before touching the database.
  if (
    !isUploadFolder(folder) ||
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    !isSafeFilename(filename)
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await connectDB();
    const doc = await StoredUploadModel.findOne({ folder, filename }).lean<{
      data: Buffer | { buffer: Uint8Array };
      mimeType: string;
      size: number;
    }>();
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // lean() returns a BSON Binary (has .buffer) or a Buffer, depending on the driver.
    const raw = doc.data as unknown;
    const bytes = Buffer.isBuffer(raw)
      ? raw
      : Buffer.from((raw as { buffer: Uint8Array }).buffer);

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("serve upload failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
