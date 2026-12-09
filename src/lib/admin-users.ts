import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import { AdminUserModel } from "./models";

export const MIN_PASSWORD_LENGTH = 10;

const normalize = (email: string) => email.trim().toLowerCase();

/**
 * Checks an admin login. Passwords are stored only as bcrypt hashes in MongoDB.
 *
 * First-run setup: when NO admin exists yet and ADMIN_EMAIL + ADMIN_PASSWORD are set in
 * the environment, logging in with exactly those values creates the admin (hashed).
 * After that the environment password is no longer used and can be removed.
 */
export async function verifyAdminLogin(
  emailInput: string,
  password: string
): Promise<string | null> {
  const email = normalize(emailInput);
  if (!email || !password) return null;
  await connectDB();

  const admin = await AdminUserModel.findOne({ email }).lean<{
    email: string;
    passwordHash: string;
  }>();
  if (admin) {
    return (await bcrypt.compare(password, admin.passwordHash)) ? admin.email : null;
  }

  const anyAdmin = await AdminUserModel.exists({});
  const envEmail = process.env.ADMIN_EMAIL ? normalize(process.env.ADMIN_EMAIL) : "";
  const envPassword = process.env.ADMIN_PASSWORD ?? "";
  if (!anyAdmin && envEmail && envPassword && email === envEmail && password === envPassword) {
    await AdminUserModel.create({
      email: envEmail,
      passwordHash: await bcrypt.hash(envPassword, 12),
    });
    return envEmail;
  }

  // Equalise timing a little for unknown accounts.
  await bcrypt.compare(password, "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi");
  return null;
}

export async function changeAdminPassword(
  emailInput: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  await connectDB();
  const admin = await AdminUserModel.findOne({ email: normalize(emailInput) });
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    return { ok: false, error: "Current password is incorrect." };
  }
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();
  return { ok: true };
}

/** Used by the seed script: create or reset an admin. */
export async function upsertAdmin(emailInput: string, password: string): Promise<void> {
  await connectDB();
  await AdminUserModel.findOneAndUpdate(
    { email: normalize(emailInput) },
    { $set: { passwordHash: await bcrypt.hash(password, 12) } },
    { upsert: true }
  );
}
