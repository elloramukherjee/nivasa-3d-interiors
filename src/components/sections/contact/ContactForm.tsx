"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Loader2, X } from "lucide-react";
import { contact } from "@/data/content";
import { ENQUIRY_INTENT_EVENT, readEnquiryIntent, type EnquiryIntent } from "@/lib/enquiry-intent";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  budgetRanges,
  fieldErrors,
  LIMITS,
  leadSchema,
  projectTypes,
  timelines,
  type LeadField,
} from "@/lib/validation/lead";
import { SelectField, TextAreaField, TextField } from "./fields";

type Values = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  budgetRange: string;
  timeline: string;
  message: string;
  consent: boolean;
  packageName: string;
  website: string; // honeypot
};

const empty: Values = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  location: "",
  budgetRange: "",
  timeline: "",
  message: "",
  consent: false,
  packageName: "",
  website: "",
};

const ORDER: LeadField[] = ["name", "email", "phone", "projectType", "location", "budgetRange", "timeline", "message", "consent"];

type Status = "idle" | "submitting" | "success" | "error";
type Errors = Partial<Record<LeadField, string>>;

function payload(v: Values) {
  const { website, packageName, ...rest } = v;
  return { ...rest, website, ...(packageName ? { packageName } : {}) };
}

export function ContactForm() {
  const reduced = useReducedMotion();
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<LeadField, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  // Package chosen in the Services section pre-fills the project type.
  const applyIntent = useCallback((intent: EnquiryIntent | null) => {
    if (!intent) return;
    setValues((v) => ({
      ...v,
      packageName: intent.packageName ?? v.packageName,
      projectType:
        intent.projectType && (projectTypes as readonly string[]).includes(intent.projectType)
          ? intent.projectType
          : v.projectType,
    }));
  }, []);

  useEffect(() => {
    applyIntent(readEnquiryIntent());
    const onIntent = (e: Event) => applyIntent((e as CustomEvent<EnquiryIntent>).detail);
    window.addEventListener(ENQUIRY_INTENT_EVENT, onIntent);
    return () => window.removeEventListener(ENQUIRY_INTENT_EVENT, onIntent);
  }, [applyIntent]);

  const validateField = (field: LeadField, next: Values) => {
    const result = leadSchema.shape[field].safeParse(next[field as keyof Values]);
    setErrors((e) => ({ ...e, [field]: result.success ? undefined : result.error.issues[0]?.message }));
  };

  const set = <K extends keyof Values>(field: K, value: Values[K]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (status === "error") setStatus("idle");
    if (field !== "website" && field !== "packageName" && touched[field as LeadField]) {
      validateField(field as LeadField, next);
    }
  };

  const blur = (field: LeadField) => {
    setTouched((t) => ({ ...t, [field]: true }));
    validateField(field, values);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    const parsed = leadSchema.safeParse(payload(values));
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setTouched(Object.fromEntries(ORDER.map((f) => [f, true])));
      const first = ORDER.find((f) => errs[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }

    setStatus("submitting");
    setNotice("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload(values)),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: Errors };

      if (res.ok && data.ok) {
        setSubmittedName(parsed.data.name.split(" ")[0] ?? "");
        setStatus("success");
        setValues(empty);
        setTouched({});
        try {
          sessionStorage.removeItem("nivasa:enquiry-intent");
        } catch {}
        return;
      }

      if (data.code === "validation_error" && data.errors) {
        setErrors(data.errors);
        setNotice("Please check the highlighted fields.");
      } else if (data.code === "storage_unavailable") {
        setNotice("We couldn't save your enquiry just now, so nothing was stored. Please try again in a few minutes.");
      } else if (res.status === 429) {
        setNotice("Too many enquiries from this connection. Please wait a few minutes and try again.");
      } else {
        setNotice("Something went wrong on our side and your enquiry was not sent. Please try again.");
      }
      setStatus("error");
    } catch {
      setNotice("We couldn't reach the studio. Please check your connection and try again — nothing was sent.");
      setStatus("error");
    }
  };

  useEffect(() => {
    if (status === "error") noticeRef.current?.focus();
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const err = (f: LeadField) => (touched[f] ? errors[f] : undefined);
  const busy = status === "submitting";

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: reduced ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.2 : 0.9, ease: ease.scene }}
            role="status"
            className="flex min-h-[520px] flex-col items-start justify-center border border-champagne-brass/30 bg-obsidian/60 p-gutter-xl md:p-12"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full border border-champagne-brass text-champagne-brass">
              <Check size={22} strokeWidth={1.25} aria-hidden="true" />
            </span>
            <h3
              ref={successRef}
              tabIndex={-1}
              className="mt-gutter-xl font-display text-headline-md-mobile font-light text-travertine outline-none md:text-headline-md"
            >
              {contact.success.heading}
              {submittedName ? `, ${submittedName}` : ""}.
            </h3>
            <p className="mt-gutter-md max-w-md text-body-lg text-on-surface-variant">{contact.success.body}</p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-gutter-xl min-h-12 text-label-lg uppercase text-travertine underline decoration-champagne-brass/60 underline-offset-8 transition-colors duration-hover-ease hover:text-champagne-brass"
            >
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            aria-describedby={`${uid}-required`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
            className="border border-champagne-brass/15 bg-obsidian/60 p-gutter-lg md:p-12"
          >
            <p id={`${uid}-required`} className="meta mb-gutter-xl">
              Fields marked <span className="text-champagne-brass">*</span> are required
            </p>

            {values.packageName && (
              <div className="mb-gutter-xl flex items-center justify-between gap-gutter-md border border-champagne-brass/40 px-gutter-md py-gutter-sm">
                <p className="text-body-md text-travertine">
                  <span className="meta mr-gutter-sm">Package</span>
                  {values.packageName}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    set("packageName", "");
                    try {
                      sessionStorage.removeItem("nivasa:enquiry-intent");
                    } catch {}
                  }}
                  aria-label={`Remove package ${values.packageName}`}
                  className="-mr-2 grid h-11 w-11 place-items-center text-on-surface-variant transition-colors hover:text-champagne-brass"
                >
                  <X size={16} strokeWidth={1.25} aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="grid gap-x-gutter-xl gap-y-gutter-sm md:grid-cols-2">
              <TextField
                id={id("name")}
                name="name"
                label="Full name"
                autoComplete="name"
                required
                maxLength={LIMITS.name}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                onBlur={() => blur("name")}
                error={err("name")}
              />
              <TextField
                id={id("email")}
                name="email"
                type="email"
                label="Email"
                autoComplete="email"
                inputMode="email"
                spellCheck={false}
                required
                maxLength={LIMITS.email}
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => blur("email")}
                error={err("email")}
              />
              <TextField
                id={id("phone")}
                name="phone"
                type="tel"
                label="Phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91"
                required
                maxLength={LIMITS.phone}
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                onBlur={() => blur("phone")}
                error={err("phone")}
              />
              <SelectField
                id={id("projectType")}
                name="projectType"
                label="Project type"
                placeholder="Choose a project type"
                options={projectTypes}
                required
                value={values.projectType}
                onChange={(e) => set("projectType", e.target.value)}
                onBlur={() => blur("projectType")}
                error={err("projectType")}
              />
              <TextField
                id={id("location")}
                name="location"
                label="Project location"
                autoComplete="address-level2"
                placeholder="Neighbourhood, city"
                required
                maxLength={LIMITS.location}
                value={values.location}
                onChange={(e) => set("location", e.target.value)}
                onBlur={() => blur("location")}
                error={err("location")}
              />
              <SelectField
                id={id("budgetRange")}
                name="budgetRange"
                label="Budget range"
                placeholder="Choose a range"
                options={budgetRanges}
                required
                value={values.budgetRange}
                onChange={(e) => set("budgetRange", e.target.value)}
                onBlur={() => blur("budgetRange")}
                error={err("budgetRange")}
              />
              <SelectField
                id={id("timeline")}
                name="timeline"
                label="Timeline"
                placeholder="When would you like to begin?"
                options={timelines}
                required
                className="md:col-span-2"
                value={values.timeline}
                onChange={(e) => set("timeline", e.target.value)}
                onBlur={() => blur("timeline")}
                error={err("timeline")}
              />
              <TextAreaField
                id={id("message")}
                name="message"
                label="About your project"
                placeholder="The space, how you live in it, and how you'd like it to feel."
                required
                rows={5}
                maxLength={LIMITS.message}
                className="md:col-span-2"
                hint={
                  <span aria-live="polite" className="tabular-nums">
                    {values.message.length}/{LIMITS.message}
                  </span>
                }
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                onBlur={() => blur("message")}
                error={err("message")}
              />
            </div>

            {/* Honeypot — hidden from people and assistive tech; bots tend to fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id("website")}>Website</label>
              <input
                id={id("website")}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => set("website", e.target.value)}
              />
            </div>

            {/* Consent */}
            <div className="mt-gutter-md">
              <label htmlFor={id("consent")} className="group flex cursor-pointer items-start gap-gutter-md">
                <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center">
                  <input
                    id={id("consent")}
                    name="consent"
                    type="checkbox"
                    required
                    checked={values.consent}
                    onChange={(e) => {
                      set("consent", e.target.checked);
                      setTouched((t) => ({ ...t, consent: true }));
                      setErrors((er) => ({ ...er, consent: e.target.checked ? undefined : er.consent }));
                    }}
                    aria-invalid={err("consent") ? true : undefined}
                    aria-describedby={cn(`${uid}-privacy`, err("consent") && `${id("consent")}-error`)}
                    className="peer absolute inset-0 h-6 w-6 cursor-pointer appearance-none border border-travertine/40 bg-transparent transition-colors duration-hover-ease checked:border-champagne-brass checked:bg-champagne-brass group-hover:border-champagne-brass aria-[invalid=true]:border-[#E39A82]"
                  />
                  <Check
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="pointer-events-none relative text-obsidian opacity-0 transition-opacity peer-checked:opacity-100"
                  />
                </span>
                <span className="text-body-md text-travertine">
                  I agree to NIVASA contacting me about this enquiry.
                  <span aria-hidden="true" className="ml-1 text-champagne-brass">
                    *
                  </span>
                </span>
              </label>
              <p id={`${uid}-privacy`} className="mt-gutter-sm pl-10 text-[13px] leading-5 text-on-surface-variant">
                {contact.privacy}
              </p>
              <p id={`${id("consent")}-error`} role={err("consent") ? "alert" : undefined} className="min-h-6 pl-10 pt-1 text-[13px] leading-5 text-[#E39A82]">
                {err("consent")}
              </p>
            </div>

            {/* Submission notice (server / network) */}
            <div
              ref={noticeRef}
              tabIndex={-1}
              role="alert"
              className={cn("outline-none", notice && "mt-gutter-md border-l-2 border-[#E39A82] bg-[#E39A82]/[0.06] px-gutter-md py-gutter-sm")}
            >
              {notice && <p className="text-body-md text-travertine">{notice}</p>}
            </div>

            <button
              type="submit"
              disabled={busy}
              aria-busy={busy}
              className="group mt-gutter-xl inline-flex min-h-14 w-full items-center justify-center gap-3 border border-champagne-brass bg-champagne-brass px-gutter-xl text-label-lg uppercase text-obsidian transition-colors duration-hover-ease ease-hover-ease hover:bg-transparent hover:text-champagne-brass disabled:cursor-wait disabled:opacity-70 md:w-auto"
            >
              {busy ? (
                <>
                  <Loader2 size={16} strokeWidth={1.5} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  {contact.submit}
                  <ArrowRight
                    size={16}
                    strokeWidth={1.25}
                    aria-hidden="true"
                    className="transition-transform duration-hover-ease group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
