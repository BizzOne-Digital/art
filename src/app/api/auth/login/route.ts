import { NextRequest, NextResponse } from "next/server";
import { createToken, setAuthCookie } from "@/lib/auth";
import { verifyAdminLogin } from "@/lib/admin-users";

export const runtime = "nodejs";

// Light brute-force brake: per-IP failures in memory (best effort on serverless).
const failures = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const entry = failures.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_FAILURES) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    username?: string;
    password?: string;
  };
  const email = body.email ?? body.username ?? "";

  try {
    const verified = await verifyAdminLogin(email, body.password ?? "");
    if (verified) {
      failures.delete(ip);
      await setAuthCookie(await createToken(verified));
      return NextResponse.json({ ok: true });
    }
  } catch (err) {
    console.error("admin login failed:", err);
    return NextResponse.json(
      { error: "Login is not available right now. Check the server configuration." },
      { status: 500 }
    );
  }

  failures.set(ip, {
    count: (entry && entry.resetAt > now ? entry.count : 0) + 1,
    resetAt: entry && entry.resetAt > now ? entry.resetAt : now + WINDOW_MS,
  });
  return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
}
