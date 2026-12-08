import { cookies } from "next/headers";
import { adminJson } from "@/lib/server/admin-guard";
import { sameOrigin } from "@/lib/server/request";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";

/** POST /api/admin/logout — clears the session cookie. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return adminJson({ ok: false, code: "forbidden_origin" }, 403);
  (await cookies()).set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return adminJson({ ok: true });
}
