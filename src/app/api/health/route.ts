import { NextResponse } from "next/server";
import { pingDB } from "@/lib/server/db";

/** GET /api/health — liveness + database reachability. Reveals no configuration. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = await pingDB();
  return NextResponse.json(
    { status: db ? "ok" : "degraded", database: db ? "up" : "down", time: new Date().toISOString() },
    { status: db ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
