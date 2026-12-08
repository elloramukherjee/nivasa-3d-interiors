"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, LogOut, Mail, Phone, RefreshCw, Search, X } from "lucide-react";
import { leadStatuses } from "@/lib/validation/lead";
import { cn } from "@/lib/utils";

type Status = (typeof leadStatuses)[number];
type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  budgetRange: string;
  timeline: string;
  message: string;
  packageName: string | null;
  consent: boolean;
  status: Status;
  createdAt: string;
  updatedAt: string;
};
type ListResponse = {
  ok: true;
  items: Lead[];
  total: number;
  page: number;
  pages: number;
  counts: Record<Status, number>;
};

const statusTone: Record<Status, string> = {
  New: "border-champagne-brass text-champagne-brass",
  Contacted: "border-[#8FB3C9] text-[#8FB3C9]",
  Converted: "border-[#9CC59A] text-[#9CC59A]",
  Closed: "border-travertine/30 text-on-surface-variant",
};

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center border px-2 py-0.5 text-label-sm uppercase", statusTone[status])}>{status}</span>
  );
}

export function Dashboard({ email }: { email: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState(""); // debounced
  const [status, setStatus] = useState<Status | "All">("All");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [saving, setSaving] = useState(false);
  const [announce, setAnnounce] = useState("");
  const panelCloseRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  // Debounce search input.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const handleAuth = useCallback(
    (res: Response) => {
      if (res.status === 401) {
        router.replace("/admin/login");
        return true;
      }
      return false;
    },
    [router],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (query) params.set("q", query);
    if (status !== "All") params.set("status", status);
    try {
      const res = await fetch(`/api/admin/leads?${params}`, { cache: "no-store" });
      if (handleAuth(res)) return;
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.code);
      setData(json);
      setAnnounce(`${json.total} ${json.total === 1 ? "enquiry" : "enquiries"} found`);
    } catch {
      setError("Couldn't load enquiries. Check the database connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [page, query, status, handleAuth]);

  useEffect(() => {
    void load();
  }, [load]);

  // Detail panel: focus, Escape, return focus.
  useEffect(() => {
    if (!selected) return;
    panelCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);
  const closePanel = () => {
    setSelected(null);
    requestAnimationFrame(() => openerRef.current?.focus());
  };

  const updateStatus = async (lead: Lead, next: Status) => {
    if (next === lead.status) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (handleAuth(res)) return;
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.code);
      setSelected(json.lead);
      setAnnounce(`Status changed to ${next}`);
      void load();
    } catch {
      setAnnounce("Status could not be updated");
      setError("Status could not be updated. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  };

  const tabs: (Status | "All")[] = ["All", ...leadStatuses];
  const allCount = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="min-h-svh">
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <header className="sticky top-0 z-20 border-b border-champagne-brass/20 bg-obsidian/95 backdrop-blur">
        <div className="px-safe mx-auto flex h-16 max-w-frame items-center justify-between gap-gutter-md">
          <div className="flex items-baseline gap-gutter-md">
            <Link href="/" className="font-display text-[22px] font-light tracking-[0.3em] text-travertine">
              NIVASA
            </Link>
            <span className="meta hidden sm:inline">Studio admin</span>
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="hidden text-body-md text-on-surface-variant md:inline">{email}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-11 items-center gap-2 border border-travertine/30 px-gutter-md text-label-sm uppercase text-travertine transition-colors hover:border-champagne-brass hover:text-champagne-brass"
            >
              <LogOut size={14} strokeWidth={1.5} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="px-safe mx-auto max-w-frame py-gutter-xl md:py-12">
        <div className="flex flex-col gap-gutter-lg md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Consultation enquiries</p>
            <h1 className="mt-gutter-sm font-display text-headline-md-mobile font-light md:text-headline-md">Leads</h1>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <label className="relative block w-full md:w-80">
              <span className="sr-only">Search enquiries</span>
              <Search size={16} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Name, email, phone, location…"
                maxLength={100}
                className="min-h-11 w-full border border-travertine/25 bg-transparent pl-10 pr-3 text-body-md text-travertine placeholder:text-on-surface-variant/60 focus:border-champagne-brass focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => void load()}
              aria-label="Refresh"
              className="grid h-11 w-11 shrink-0 place-items-center border border-travertine/25 text-travertine transition-colors hover:border-champagne-brass hover:text-champagne-brass"
            >
              <RefreshCw size={16} strokeWidth={1.5} aria-hidden="true" className={cn(loading && "animate-spin motion-reduce:animate-none")} />
            </button>
          </div>
        </div>

        {/* Status filter */}
        <div role="tablist" aria-label="Filter by status" className="mt-gutter-xl flex gap-gutter-xs overflow-x-auto overflow-y-hidden border-b border-champagne-brass/20 [scrollbar-width:none]">
          {tabs.map((t) => {
            const count = t === "All" ? allCount : data?.counts[t] ?? 0;
            const active = status === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatus(t);
                  setPage(1);
                }}
                className={cn(
                  "-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-gutter-md text-label-sm uppercase transition-colors",
                  active ? "border-champagne-brass text-champagne-brass" : "border-transparent text-on-surface-variant hover:text-travertine",
                )}
              >
                {t}
                <span className="tabular-nums opacity-70">{data ? count : "–"}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="mt-gutter-lg border-l-2 border-[#E39A82] bg-[#E39A82]/[0.06] px-gutter-md py-gutter-sm text-body-md">
            {error}
          </p>
        )}

        {/* List */}
        <div className="mt-gutter-lg">
          {loading && !data ? (
            <p className="flex items-center gap-2 py-16 text-on-surface-variant">
              <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> Loading enquiries…
            </p>
          ) : data && data.items.length === 0 ? (
            <div className="border border-dashed border-champagne-brass/25 px-gutter-lg py-16 text-center">
              <p className="font-display text-title-md font-light">{query || status !== "All" ? "No matching enquiries" : "No enquiries yet"}</p>
              <p className="mt-gutter-sm text-body-md text-on-surface-variant">
                {query || status !== "All" ? "Try a different search or filter." : "New consultation requests from the website will appear here."}
              </p>
            </div>
          ) : (
            data && (
              <ul className={cn("divide-y divide-champagne-brass/15 border-y border-champagne-brass/15", loading && "opacity-60")}>
                {data.items.map((lead) => (
                  <li key={lead.id}>
                    <button
                      type="button"
                      onClick={(e) => {
                        openerRef.current = e.currentTarget;
                        setSelected(lead);
                      }}
                      className="grid w-full gap-gutter-xs px-gutter-sm py-gutter-md text-left transition-colors hover:bg-surface-low md:grid-cols-[1.3fr_1fr_1fr_auto] md:items-center md:gap-gutter-lg"
                    >
                      <span>
                        <span className="block text-body-lg text-travertine">{lead.name}</span>
                        <span className="block text-body-md text-on-surface-variant">{lead.email}</span>
                      </span>
                      <span className="text-body-md text-travertine">
                        {lead.projectType}
                        <span className="block text-on-surface-variant">{lead.location}</span>
                      </span>
                      <span className="text-body-md text-on-surface-variant">
                        {lead.budgetRange}
                        <span className="block">{fmtDate(lead.createdAt)}</span>
                      </span>
                      <span className="md:justify-self-end">
                        <StatusBadge status={lead.status} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          )}
        </div>

        {/* Pagination */}
        {data && data.pages > 1 && (
          <nav aria-label="Pagination" className="mt-gutter-lg flex items-center justify-between">
            <p className="meta tabular-nums">
              Page {data.page} of {data.pages} · {data.total} total
            </p>
            <div className="flex gap-gutter-sm">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
                aria-label="Previous page"
                className="grid h-11 w-11 place-items-center border border-travertine/25 transition-colors hover:border-champagne-brass disabled:opacity-40"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={page >= data.pages || loading}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next page"
                className="grid h-11 w-11 place-items-center border border-travertine/25 transition-colors hover:border-champagne-brass disabled:opacity-40"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </main>

      {/* Detail panel */}
      {selected && (
        <div className="fixed inset-0 z-30 flex justify-end">
          <button type="button" tabIndex={-1} aria-label="Close details" onClick={closePanel} className="absolute inset-0 bg-obsidian/70" />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-title"
            className="relative h-full w-full max-w-xl overflow-y-auto border-l border-champagne-brass/25 bg-obsidian p-gutter-lg md:p-gutter-xl"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <p className="meta">{fmtDate(selected.createdAt)}</p>
                <h2 id="lead-title" className="mt-gutter-sm font-display text-headline-md-mobile font-light">
                  {selected.name}
                </h2>
              </div>
              <button
                ref={panelCloseRef}
                type="button"
                onClick={closePanel}
                aria-label="Close details"
                className="-mr-2 grid h-11 w-11 place-items-center text-travertine hover:text-champagne-brass"
              >
                <X size={20} strokeWidth={1.25} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-gutter-lg flex flex-wrap gap-gutter-sm">
              <a href={`mailto:${selected.email}`} className="inline-flex min-h-11 items-center gap-2 border border-travertine/25 px-gutter-md text-body-md hover:border-champagne-brass hover:text-champagne-brass">
                <Mail size={14} aria-hidden="true" /> {selected.email}
              </a>
              <a href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center gap-2 border border-travertine/25 px-gutter-md text-body-md hover:border-champagne-brass hover:text-champagne-brass">
                <Phone size={14} aria-hidden="true" /> {selected.phone}
              </a>
            </div>

            <fieldset className="mt-gutter-xl" disabled={saving}>
              <legend className="meta mb-gutter-sm">Status</legend>
              <div className="flex flex-wrap gap-gutter-xs">
                {leadStatuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={selected.status === s}
                    onClick={() => updateStatus(selected, s)}
                    className={cn(
                      "min-h-11 border px-gutter-md text-label-sm uppercase transition-colors disabled:opacity-60",
                      selected.status === s ? statusTone[s] + " bg-surface-low" : "border-travertine/20 text-on-surface-variant hover:text-travertine",
                    )}
                  >
                    {s}
                  </button>
                ))}
                {saving && <Loader2 size={16} className="ml-2 animate-spin self-center motion-reduce:animate-none" aria-label="Saving" />}
              </div>
            </fieldset>

            <dl className="mt-gutter-xl grid grid-cols-2 gap-gutter-lg border-t border-champagne-brass/15 pt-gutter-lg">
              {[
                ["Project type", selected.projectType],
                ["Location", selected.location],
                ["Budget range", selected.budgetRange],
                ["Timeline", selected.timeline],
                ["Package", selected.packageName ?? "—"],
                ["Consent", selected.consent ? "Given" : "Not given"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="meta">{k}</dt>
                  <dd className="mt-1 text-body-md text-travertine">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-gutter-xl border-t border-champagne-brass/15 pt-gutter-lg">
              <h3 className="meta">About the project</h3>
              <p className="mt-gutter-sm whitespace-pre-wrap text-body-lg text-travertine">{selected.message}</p>
            </div>
            <p className="meta mt-gutter-xl">Last updated {fmtDate(selected.updatedAt)}</p>
          </section>
        </div>
      )}
    </div>
  );
}
