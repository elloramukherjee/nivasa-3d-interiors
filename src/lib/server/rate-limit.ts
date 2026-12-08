import "server-only";
import mongoose, { Schema, type Model } from "mongoose";
import { connectDB } from "./db";

/**
 * Fixed-window rate limiter stored in MongoDB, so limits hold across server instances and
 * restarts (an in-memory map would reset per serverless instance). Windows expire through a
 * TTL index. Keys contain only hashed client identifiers.
 */
type RateDoc = { _id: string; count: number; expiresAt: Date };

const RateSchema = new Schema<RateDoc>(
  {
    _id: { type: String },
    count: { type: Number, required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "rate_limits", versionKey: false },
);
RateSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RateModel: Model<RateDoc> =
  (mongoose.models.RateLimit as Model<RateDoc>) || mongoose.model<RateDoc>("RateLimit", RateSchema);

export type RateResult = { allowed: boolean; remaining: number; retryAfterSeconds: number };

export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<RateResult> {
  await connectDB();
  const now = new Date();

  // Count this hit inside the current window, if one is open.
  const current = await RateModel.findOneAndUpdate(
    { _id: key, expiresAt: { $gt: now } },
    { $inc: { count: 1 } },
    { new: true },
  ).lean();

  if (current) {
    const retry = Math.max(1, Math.ceil((current.expiresAt.getTime() - now.getTime()) / 1000));
    return { allowed: current.count <= limit, remaining: Math.max(0, limit - current.count), retryAfterSeconds: retry };
  }

  // No open window (or an expired one the TTL monitor has not removed yet): start a new one.
  await RateModel.updateOne(
    { _id: key },
    { $set: { count: 1, expiresAt: new Date(now.getTime() + windowSeconds * 1000) } },
    { upsert: true },
  );
  return { allowed: true, remaining: limit - 1, retryAfterSeconds: windowSeconds };
}

export const LIMITS = {
  /** Public enquiry form: 5 per client per 15 minutes… */
  leads: { limit: 5, window: 15 * 60 },
  /** …and at most 60 per hour across the whole site, even if client IPs are spoofed. */
  leadsGlobal: { limit: 60, window: 60 * 60 },
  /** Admin login attempts: 5 per client per 15 minutes… */
  login: { limit: 5, window: 15 * 60 },
  /** …and at most 30 per 15 minutes site-wide, so brute force cannot be spread over fake IPs. */
  loginGlobal: { limit: 30, window: 15 * 60 },
} as const;
