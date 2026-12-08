"use client";

import { ArrowUp } from "lucide-react";
import { navLinks, site } from "@/data/site";

/**
 * Section 11 — Footer. No invented phone numbers, addresses or social handles: contact goes
 * through the enquiry form until verified studio details exist (see src/data/site.ts).
 */
export function Footer() {
  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    // Move focus to the page start for keyboard users without scrolling twice.
    document.getElementById("home")?.focus({ preventScroll: true });
  };

  return (
    <footer className="relative border-t border-champagne-brass/20 bg-obsidian" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="px-safe mx-auto max-w-frame pt-20 md:pt-28">
        <div className="grid gap-gutter-xl border-b border-champagne-brass/15 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-[44px] font-light leading-none tracking-[0.3em] text-travertine md:text-[56px]">
              {site.name}
            </p>
            <p className="eyebrow mt-gutter-lg">Crafted Homes · {site.city}</p>
            <p className="mt-gutter-lg max-w-sm text-body-md text-on-surface-variant">{site.positioning}.</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p className="meta mb-gutter-md">Explore</p>
            <ul className="grid grid-cols-2 gap-x-gutter-lg md:grid-cols-1">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="inline-flex min-h-11 items-center text-body-md text-travertine transition-colors duration-hover-ease hover:text-champagne-brass"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="meta mb-gutter-md">Enquiries</p>
            <p className="text-body-md text-travertine">{site.contact.hours}</p>
            <a
              href="#contact"
              className="mt-gutter-sm inline-flex min-h-11 items-center text-body-md text-travertine underline decoration-champagne-brass/60 underline-offset-4 transition-colors duration-hover-ease hover:text-champagne-brass"
            >
              Request a consultation
            </a>
            <p className="mt-gutter-md text-body-md text-on-surface-variant">
              {site.city}, Karnataka, {site.country}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-lg py-gutter-xl md:flex-row md:items-center md:justify-between">
          <div className="space-y-gutter-xs">
            <p className="meta">
              © {site.copyrightYear} {site.name}
            </p>
            {site.isDemo && (
              <p className="max-w-xl text-[13px] leading-5 text-on-surface-variant">
                Demonstration website. NIVASA is a concept brand; projects shown are concept studies, not completed
                commissions.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={toTop}
            className="group inline-flex min-h-12 items-center gap-3 self-start text-label-lg uppercase text-travertine transition-colors duration-hover-ease hover:text-champagne-brass md:self-auto"
          >
            Back to top
            <span className="grid h-10 w-10 place-items-center rounded-full border border-travertine/30 transition-[transform,border-color] duration-hover-ease group-hover:-translate-y-0.5 group-hover:border-champagne-brass">
              <ArrowUp size={16} strokeWidth={1.25} aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
