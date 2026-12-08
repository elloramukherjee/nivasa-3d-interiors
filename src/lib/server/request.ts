import "server-only";
import { createHash } from "node:crypto";

/**
 * Client IP for rate limiting, only ever stored as a salted hash.
 *
 * Platform headers that the edge overwrites (and clients therefore cannot forge) are preferred.
 * X-Forwarded-For is trustworthy only behind a proxy that sets it — `next start` exposed
 * directly keeps whatever the client sent. The site-wide ceilings in rate-limit.ts cap abuse
 * even when an IP is spoofed.
 */
export function clientKey(req: Request): string {
  const h = req.headers;
  const ip =
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("cf-connecting-ip")?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return createHash("sha256").update(`nivasa-rl:${ip}`).digest("base64url").slice(0, 32);
}

/**
 * CSRF defence for cookie-authenticated, state-changing requests: the browser-sent Origin
 * must match this site's host. (Session cookies are also SameSite=Strict.)
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads a JSON body with a size cap. Returns undefined for invalid/oversized bodies. */
export async function readJson(req: Request, maxBytes = 10_000): Promise<{ ok: true; body: unknown } | { ok: false; status: number; code: string }> {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return { ok: false, status: 415, code: "unsupported_media_type" };
  }
  const raw = await req.text();
  if (raw.length > maxBytes) return { ok: false, status: 413, code: "payload_too_large" };
  try {
    return { ok: true, body: JSON.parse(raw) };
  } catch {
    return { ok: false, status: 400, code: "invalid_json" };
  }
}
