/**
 * Create or reset the admin login (password stored as a bcrypt hash).
 *
 * Usage (PowerShell):
 *   $env:MONGODB_URI="<atlas connection string>"
 *   $env:ADMIN_EMAIL="admin@example.com"
 *   $env:ADMIN_PASSWORD="a-strong-password"
 *   npm run seed:admin
 */
import { connectDB } from "../src/lib/mongodb";
import { upsertAdmin, MIN_PASSWORD_LENGTH } from "../src/lib/admin-users";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD first.");
    process.exit(1);
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    process.exit(1);
  }
  await connectDB();
  await upsertAdmin(email, password);
  console.log(`Admin ready: ${email.toLowerCase()}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
