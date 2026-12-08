import { NextResponse } from "next/server";
import { logError } from "@/lib/server/log";
import type { QueryFilter } from "mongoose";
import { z } from "zod";
import { LeadModel, serializeLead, type LeadDoc } from "@/models/Lead";
import { adminJson, requireAdmin } from "@/lib/server/admin-guard";
import { connectDB } from "@/lib/server/db";
import { leadStatuses } from "@/lib/validation/lead";

/** GET /api/admin/leads?page=1&limit=20&q=text&status=New — paginated, searchable. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const query = z.object({
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(20),
  q: z.string().trim().max(100).catch(""),
  status: z.enum([...leadStatuses, "All"]).catch("All"),
});

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const sp = new URL(req.url).searchParams;
  const { page, limit, q, status } = query.parse({
    page: sp.get("page") ?? undefined,
    limit: sp.get("limit") ?? undefined,
    q: sp.get("q") ?? "",
    status: sp.get("status") ?? "All",
  });

  const filter: QueryFilter<LeadDoc> = {};
  if (status !== "All") filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { location: rx }, { projectType: rx }, { message: rx }];
  }

  try {
    await connectDB();
    const [items, total, counts] = await Promise.all([
      LeadModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean<LeadDoc[]>(),
      LeadModel.countDocuments(filter),
      LeadModel.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);
    const byStatus = Object.fromEntries(leadStatuses.map((s) => [s, counts.find((c) => c._id === s)?.n ?? 0]));
    return adminJson({
      ok: true,
      items: items.map(serializeLead),
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
      counts: byStatus,
    });
  } catch (err) {
    logError("api/admin/leads", err);
    return adminJson({ ok: false, code: "unavailable" }, 503);
  }
}
