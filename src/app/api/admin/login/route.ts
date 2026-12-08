import { logError } from "@/lib/server/log";
import { cookies } from "next/headers";
import { z } from "zod";
import { adminJson } from "@/lib/server/admin-guard";
import { checkAdminCredentials } from "@/lib/server/auth";
import { ConfigError, env } from "@/lib/server/env";
import { LIMITS, rateLimit } from "@/lib/server/rate-limit";
import { clientKey, readJson, sameOrigin } from "@/lib/server/request";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/server/session";

/** POST /api/admin/login — rate-limited, generic errors, httpOnly session cookie. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().max(254),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return adminJson({ ok: false, code: "forbidden_origin" }, 403);

  const read = await readJson(req, 2_000);
  if (!read.ok) return adminJson({ ok: false, code: read.code }, read.status);
  const parsed = schema.safeParse(read.body);
  if (!parsed.success) return adminJson({ ok: false, code: "invalid_credentials" }, 401);

  try {
    const rl = await rateLimit(`login:${clientKey(req)}`, LIMITS.login.limit, LIMITS.login.window);
    const site = rl.allowed
      ? await rateLimit("login:global", LIMITS.loginGlobal.limit, LIMITS.loginGlobal.window)
      : rl;
    if (!rl.allowed || !site.allowed) {
      return adminJson({ ok: false, code: "rate_limited" }, 429, { "Retry-After": String(Math.max(rl.retryAfterSeconds, site.allowed ? 0 : site.retryAfterSeconds)) });
    }

    const ok = await checkAdminCredentials(parsed.data.email, parsed.data.password);
    if (!ok) return adminJson({ ok: false, code: "invalid_credentials" }, 401);

    const token = await signSession(env.adminEmail(), env.sessionSecret());
    (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions());
    return adminJson({ ok: true });
  } catch (err) {
    if (err instanceof ConfigError) {
      logError("api/admin/login", err.message);
      return adminJson({ ok: false, code: "not_configured" }, 503);
    }
    logError("api/admin/login", err);
    return adminJson({ ok: false, code: "unavailable" }, 503);
  }
}
