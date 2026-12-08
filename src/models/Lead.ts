import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { budgetRanges, LIMITS, leadStatuses, projectTypes, timelines } from "@/lib/validation/lead";

/**
 * Lead (consultation enquiry). Input is validated by Zod in the route before it reaches here;
 * the schema repeats the essential constraints as a second line of defence.
 */
const LeadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: LIMITS.name },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: LIMITS.email },
    phone: { type: String, required: true, trim: true, maxlength: LIMITS.phone },
    projectType: { type: String, required: true, enum: projectTypes },
    location: { type: String, required: true, trim: true, maxlength: LIMITS.location },
    budgetRange: { type: String, required: true, enum: budgetRanges },
    timeline: { type: String, required: true, enum: timelines },
    message: { type: String, required: true, trim: true, maxlength: LIMITS.message },
    packageName: { type: String, trim: true, maxlength: 60 },
    consent: { type: Boolean, required: true, validate: (v: boolean) => v === true },
    consentAt: { type: Date, required: true },
    status: { type: String, enum: leadStatuses, default: "New", index: true },
  },
  { timestamps: true, collection: "leads" },
);

LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ status: 1, createdAt: -1 });

export type LeadDoc = InferSchemaType<typeof LeadSchema> & { _id: mongoose.Types.ObjectId };

export const LeadModel: Model<LeadDoc> =
  (mongoose.models.Lead as Model<LeadDoc>) || mongoose.model<LeadDoc>("Lead", LeadSchema);

/** Shape sent to the admin UI — plain JSON, string ids and ISO dates. */
export function serializeLead(d: LeadDoc) {
  return {
    id: String(d._id),
    name: d.name,
    email: d.email,
    phone: d.phone,
    projectType: d.projectType,
    location: d.location,
    budgetRange: d.budgetRange,
    timeline: d.timeline,
    message: d.message,
    packageName: d.packageName ?? null,
    consent: d.consent,
    status: d.status,
    createdAt: new Date(d.createdAt as unknown as string).toISOString(),
    updatedAt: new Date(d.updatedAt as unknown as string).toISOString(),
  };
}
export type LeadDTO = ReturnType<typeof serializeLead>;
