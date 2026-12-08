import { NextResponse } from "next/server";
import { logError } from "@/lib/server/log";
import { LeadModel } from "@/models/Lead";
import { connectDB } from "@/lib/server/db";
import { ConfigError } from "@/lib/server/env";
import { LIMITS, rateLimit } from "@/lib/server/rate-limit";
import { clientKey, readJson } from "@/lib/server/request";
import { fieldErrors, leadSchema } from "@/lib/validation/lead";

/**
 * POST /api/leads — saves a consultation enquiry.
 *
 * Order: size/type checks → honeypot → Zod validation → rate limit (valid submissions only,
 * so typos never lock a visitor out) → store. Never logs request bodies (personal data),
 * never returns stack traces or connection details.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status: number, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function POST(req: Request) {
  const read = await readJson(req);
  if (!read.ok) return json({ ok: false, code: read.code }, read.status);
  const body = read.body;

  // Honeypot: hidden "website" field — people never fill it, many bots do.
  if (body && typeof body === "object" && "website" in body && String((body as { website: unknown }).website).trim()) {
    return json({ ok: false, code: "rejected" }, 400);
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json({ ok: false, code: "validation_error", errors: fieldErrors(parsed.error) }, 422);
  }

  try {
    const rl = await rateLimit(`leads:${clientKey(req)}`, LIMITS.leads.limit, LIMITS.leads.window);
    const site = rl.allowed
      ? await rateLimit("leads:global", LIMITS.leadsGlobal.limit, LIMITS.leadsGlobal.window)
      : rl;
    if (!rl.allowed || !site.allowed) {
      return json({ ok: false, code: "rate_limited" }, 429, { "Retry-After": String(Math.max(rl.retryAfterSeconds, site.allowed ? 0 : site.retryAfterSeconds)) });
    }

    await connectDB();
    const lead = await LeadModel.create({ ...parsed.data, consentAt: new Date(), status: "New" });
    return json({ ok: true, id: String(lead._id) }, 201);
  } catch (err) {
    // Configuration or database problems: tell the visitor plainly that nothing was saved.
    logError("api/leads", err instanceof ConfigError ? err.message : err);
    return json({ ok: false, code: "storage_unavailable" }, 503, { "Retry-After": "300" });
  }
}
