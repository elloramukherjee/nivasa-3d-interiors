"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Form primitives for the contact form. Always-visible labels (never placeholder-only),
 * errors directly under the field, wired with aria-invalid / aria-describedby.
 */

const control =
  "peer w-full border-0 border-b bg-transparent px-0 pb-3 pt-2 text-body-lg text-travertine caret-champagne-brass outline-none transition-colors duration-hover-ease ease-hover-ease placeholder:text-on-surface-variant/50 focus:border-champagne-brass focus-visible:outline-none";

type FieldShellProps = {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactNode;
};

export function FieldShell({ id, label, error, hint, optional, className, children }: FieldShellProps) {
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="meta flex items-baseline justify-between">
        <span>
          {label}
          {!optional && (
            <span aria-hidden="true" className="ml-1 text-champagne-brass">
              *
            </span>
          )}
        </span>
        {hint && <span className="normal-case tracking-normal">{hint}</span>}
      </label>
      {children}
      <p id={`${id}-error`} role={error ? "alert" : undefined} className="min-h-6 pt-1.5 text-[13px] leading-5 text-[#E39A82]">
        {error}
      </p>
    </div>
  );
}

const describedBy = (id: string, error?: string) => (error ? `${id}-error` : undefined);
const borderFor = (error?: string) => (error ? "border-[#E39A82]" : "border-travertine/25 hover:border-travertine/50");

export function TextField({
  id,
  label,
  error,
  hint,
  className,
  ...rest
}: { id: string; label: string; error?: string; hint?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error)}
        className={cn(control, "min-h-12", borderFor(error))}
        {...rest}
      />
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  error,
  options,
  placeholder,
  className,
  ...rest
}: {
  id: string;
  label: string;
  error?: string;
  options: readonly string[];
  placeholder: string;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          className={cn(
            control,
            "min-h-12 cursor-pointer appearance-none pr-8 [&:invalid]:text-on-surface-variant/60",
            borderFor(error),
          )}
          {...rest}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="bg-obsidian text-travertine">
              {o}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          strokeWidth={1.25}
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-champagne-brass"
        />
      </div>
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  className,
  ...rest
}: { id: string; label: string; error?: string; hint?: ReactNode } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error)}
        className={cn(control, "min-h-32 resize-y", borderFor(error))}
        {...rest}
      />
    </FieldShell>
  );
}
