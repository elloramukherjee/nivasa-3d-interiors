import "server-only";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { env } from "./env";
import { SESSION_COOKIE, verifySessionToken } from "./session";

/** Verifies admin credentials. Always runs bcrypt so timing does not reveal a wrong email. */
export async function checkAdminCredentials(email: string, password: string): Promise<boolean> {
  const expected = Buffer.from(env.adminEmail());
  const given = Buffer.from(email.trim().toLowerCase());
  const emailOk = expected.length === given.length && timingSafeEqual(expected, given);
  const passwordOk = await bcrypt.compare(password, env.adminPasswordHash());
  return emailOk && passwordOk;
}

/** Current admin session from the request cookie, or null. Use in route handlers / pages. */
export async function getAdminSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET);
}
