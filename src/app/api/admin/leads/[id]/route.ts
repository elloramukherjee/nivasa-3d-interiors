import { NextResponse } from "next/server";
import { logError } from "@/lib/server/log";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { LeadModel, serializeLead, type LeadDoc } from "@/models/Lead";
import { adminJson, requireAdmin } from "@/lib/server/admin-guard";
import { connectDB } from "@/lib/server/db";
import { readJson } from "@/lib/server/request";
import { leadStatuses } from "@/lib/validation/lead";

/** GET /api/admin/leads/[id] — one lead.  PATCH — update its status. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({ status: z.enum(leadStatuses) }).strict();

export async function GET(req: Request, { params }: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  if (!isValidObjectId(id)) return adminJson({ ok: false, code: "not_found" }, 404);

  try {
    await connectDB();
    const lead = await LeadModel.findById(id).lean<LeadDoc>();
    if (!lead) return adminJson({ ok: false, code: "not_found" }, 404);
    return adminJson({ ok: true, lead: serializeLead(lead) });
  } catch (err) {
    logError("api/admin/leads/id GET", err);
    return adminJson({ ok: false, code: "unavailable" }, 503);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  if (!isValidObjectId(id)) return adminJson({ ok: false, code: "not_found" }, 404);

  const read = await readJson(req, 1_000);
  if (!read.ok) return adminJson({ ok: false, code: read.code }, read.status);
  const parsed = patchSchema.safeParse(read.body);
  if (!parsed.success) return adminJson({ ok: false, code: "validation_error" }, 422);

  try {
    await connectDB();
    const lead = await LeadModel.findByIdAndUpdate(
      id,
      { $set: { status: parsed.data.status } },
      { new: true, runValidators: true },
    ).lean<LeadDoc>();
    if (!lead) return adminJson({ ok: false, code: "not_found" }, 404);
    return adminJson({ ok: true, lead: serializeLead(lead) });
  } catch (err) {
    logError("api/admin/leads/id PATCH", err);
    return adminJson({ ok: false, code: "unavailable" }, 503);
  }
}
