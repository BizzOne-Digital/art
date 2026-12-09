import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "ebfp_admin_token";

/**
 * Signing key for admin sessions. In production ADMIN_JWT_SECRET MUST be set
 * (there is deliberately no built-in default there). It is read lazily so the
 * build does not need it.
 */
function secretKey(): Uint8Array {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (secret && secret.length >= 16) return new TextEncoder().encode(secret);
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_JWT_SECRET is not set (use a random value of at least 16 characters)."
    );
  }
  return new TextEncoder().encode("local-development-only-admin-secret");
}

export async function createToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload;
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function isAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const payload = await verifyToken(token);
  return !!payload;
}

export async function requireAuth(): Promise<boolean> {
  return isAuthenticated();
}

/** Email of the logged-in admin, or null. */
export async function currentAdminEmail(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  return typeof payload?.email === "string" ? payload.email : null;
}
