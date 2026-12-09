import { NextRequest, NextResponse } from "next/server";
import { currentAdminEmail } from "@/lib/auth";
import { changeAdminPassword } from "@/lib/admin-users";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const email = await currentAdminEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { currentPassword, newPassword } = (await req.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
  };
  const result = await changeAdminPassword(email, currentPassword ?? "", newPassword ?? "");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
