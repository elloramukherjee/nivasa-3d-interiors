import "server-only";
import { NextResponse } from "next/server";
import { getAdminSession } from "./auth";
import { sameOrigin } from "./request";

const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export const adminJson = (body: object, status = 200, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers: { ...noStore, ...headers } });

/**
 * Route-level admin check (defence in depth — middleware also guards /api/admin/*).
 * State-changing methods must also pass the same-origin check.
 */
export async function requireAdmin(req: Request): Promise<NextResponse | { email: string }> {
  if (req.method !== "GET" && !sameOrigin(req)) {
    return adminJson({ ok: false, code: "forbidden_origin" }, 403);
  }
  const session = await getAdminSession();
  if (!session) return adminJson({ ok: false, code: "unauthorized" }, 401);
  return session;
}
