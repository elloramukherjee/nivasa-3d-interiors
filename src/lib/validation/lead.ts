import { z } from "zod";

/**
 * Lead (consultation enquiry) schema — the single source of truth for validation.
 * Used by the contact form for instant feedback AND by POST /api/leads, which never trusts
 * the client. Option lists here also drive the form's <select> options.
 */

export const projectTypes = ["Apartment", "Full home", "Villa", "Single room", "Other"] as const;

// Visitor's own budget bracket for the project — not NIVASA prices.
export const budgetRanges = [
  "Under ₹25 lakh",
  "₹25 lakh – ₹50 lakh",
  "₹50 lakh – ₹1 crore",
  "Above ₹1 crore",
  "Not sure yet",
] as const;

export const timelines = ["Within 3 months", "3 – 6 months", "6 – 12 months", "Just exploring"] as const;

export const leadStatuses = ["New", "Contacted", "Converted", "Closed"] as const;

export const LIMITS = { name: 80, email: 254, phone: 20, location: 120, message: 2000 } as const;

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ error: `Please enter your ${label}.` })
    .trim()
    .min(1, { error: `Please enter your ${label}.` })
    .min(min, { error: `Please enter at least ${min} characters.` })
    .max(max, { error: `Please keep this under ${max} characters.` });

export const leadSchema = z.object({
  name: trimmed(2, LIMITS.name, "name").regex(/^[\p{L}\p{M}'’. -]+$/u, {
    error: "Please use letters only.",
  }),
  email: z
    .string({ error: "Please enter your email." })
    .trim()
    .toLowerCase()
    .max(LIMITS.email, { error: "This email is too long." })
    .pipe(z.email({ error: "Please enter a valid email address." })),
  phone: z
    .string({ error: "Please enter your phone number." })
    .trim()
    .max(LIMITS.phone, { error: "This number is too long." })
    .regex(/^\+?[0-9 ()-]+$/, { error: "Use digits, spaces and an optional + only." })
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 10 && digits <= 15;
    }, { error: "Please enter a number with 10 to 15 digits." }),
  projectType: z.enum(projectTypes, { error: "Please choose a project type." }),
  location: trimmed(2, LIMITS.location, "project location"),
  budgetRange: z.enum(budgetRanges, { error: "Please choose a budget range." }),
  timeline: z.enum(timelines, { error: "Please choose a timeline." }),
  message: trimmed(20, LIMITS.message, "project description"),
  consent: z.literal(true, { error: "Please agree so we can contact you about your enquiry." }),
  /** Package chosen from the Services section, if any. */
  packageName: z.string().trim().max(60).optional(),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
export type LeadField = keyof Lead;

/** Flattens a Zod error into `{ field: firstMessage }` for the form and the API response. */
export function fieldErrors(error: z.ZodError): Partial<Record<LeadField, string>> {
  const out: Partial<Record<LeadField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as LeadField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
