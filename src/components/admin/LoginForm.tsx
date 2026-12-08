"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { TextField } from "@/components/sections/contact/fields";

const messages: Record<string, string> = {
  invalid_credentials: "That email and password don't match.",
  rate_limited: "Too many attempts. Please wait 15 minutes and try again.",
  not_configured: "Admin sign-in isn't configured yet. Run `npm run admin:setup` on the server.",
  forbidden_origin: "This request was blocked. Please reload the page and try again.",
};

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      errorRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string };
      if (res.ok && data.ok) {
        setPassword("");
        router.replace("/admin");
        router.refresh();
        return;
      }
      setError(messages[data.code ?? ""] ?? "Sign-in is unavailable right now. Please try again.");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setPassword("");
    setBusy(false);
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mt-gutter-xl space-y-gutter-sm">
      <TextField
        id="admin-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="username"
        spellCheck={false}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        id="admin-password"
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <p ref={errorRef} tabIndex={-1} role="alert" className="min-h-6 text-[14px] leading-5 text-[#E39A82] outline-none">
        {error}
      </p>
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-12 w-full items-center justify-center gap-3 border border-champagne-brass bg-champagne-brass px-gutter-xl text-label-lg uppercase text-obsidian transition-colors duration-hover-ease hover:bg-transparent hover:text-champagne-brass disabled:cursor-wait disabled:opacity-70"
      >
        {busy && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
