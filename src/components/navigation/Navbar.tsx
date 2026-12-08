"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navLinks, site } from "@/data/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { ease, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";

const sectionIds = navLinks.map((l) => l.href.slice(1));

export function Navbar() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // Mobile menu: lock page scroll, close on Escape, return focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const toggle = toggleRef.current;
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  // Close the mobile menu if the viewport grows to desktop width.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const solid = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Rendered visible on the server: navigation must never wait for hydration. */}
      <div
        className={cn(
          "border-b transition-[background-color,border-color,backdrop-filter] duration-hover-ease ease-hover-ease",
          solid
            ? "border-champagne-brass/20 bg-obsidian/85 backdrop-blur-md"
            : "border-transparent bg-gradient-to-b from-obsidian/70 to-transparent",
        )}
      >
        <nav
          aria-label="Primary"
          className="px-safe mx-auto flex h-20 max-w-frame items-center justify-between gap-gutter-lg"
        >
          <a
            href="#home"
            onClick={() => setOpen(false)}
            className="font-display text-[26px] font-light leading-none tracking-[0.32em] text-travertine"
            aria-label={`${site.name} — back to top`}
          >
            {site.name}
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-gutter-xl lg:flex">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "group relative inline-flex min-h-11 items-center text-label-sm uppercase transition-colors duration-hover-ease ease-hover-ease",
                      isActive ? "text-travertine" : "text-ash-linen hover:text-travertine",
                    )}
                  >
                    {link.label}
                    {isActive ? (
                      <motion.span
                        layoutId="nav-underline"
                        transition={reduced ? { duration: 0 } : transition.hover}
                        className="absolute bottom-2 left-0 h-px w-full bg-champagne-brass"
                      />
                    ) : (
                      <span className="absolute bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-champagne-brass/60 transition-transform duration-hover-ease ease-hover-ease group-hover:scale-x-100" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-gutter-md">
            <a
              href="#contact"
              className="hidden min-h-11 items-center border border-champagne-brass/70 px-gutter-lg text-label-sm uppercase text-travertine transition-colors duration-hover-ease ease-hover-ease hover:border-champagne-brass hover:bg-champagne-brass hover:text-obsidian sm:inline-flex"
            >
              Begin Your Project
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center text-travertine transition-colors duration-hover-ease hover:text-champagne-brass lg:hidden"
            >
              {open ? <X size={22} strokeWidth={1.25} /> : <Menu size={22} strokeWidth={1.25} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.45, ease: ease.hover }}
            className="fixed inset-x-0 bottom-0 top-20 flex flex-col justify-between bg-obsidian px-safe pb-section pt-gutter-xl lg:hidden"
          >
            <motion.ul
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: reduced ? 0 : 0.06, delayChildren: 0.1 } } }}
              className="flex flex-col"
            >
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  variants={{
                    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 16 },
                    visible: { opacity: 1, y: 0, transition: transition.scene },
                  }}
                  className="border-b border-champagne-brass/15"
                >
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-16 items-baseline gap-gutter-md py-gutter-md font-display text-headline-md-mobile font-light text-travertine transition-colors duration-hover-ease hover:text-champagne-brass"
                  >
                    <span className="meta tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>

            <div className="space-y-gutter-lg">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="flex min-h-12 w-full items-center justify-center bg-champagne-brass text-label-lg uppercase text-obsidian"
              >
                Begin Your Project
              </a>
              <p className="meta text-center">
                {site.city} · {site.contact.hours}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
