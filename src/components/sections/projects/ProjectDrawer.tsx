"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { Project } from "@/data/projects";
import { ease } from "@/lib/motion";
import { PlanDrawing } from "./PlanDrawing";

/**
 * Project detail drawer — modal dialog with focus management:
 * focus moves to the close button, Tab is kept inside, Escape closes, focus returns to the
 * card that opened it, and the page behind does not scroll.
 */
export function ProjectDrawer({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Set when a drawer link navigates elsewhere on the page — then focus should not jump back to the card.
  const navigating = useRef(false);

  useEffect(() => {
    if (!project) return;
    navigating.current = false;
    const opener = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (!navigating.current) opener?.focus({ preventScroll: true });
    };
  }, [project, onClose]);

  const leave = () => {
    navigating.current = true;
    onClose();
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="drawer"
          className="fixed inset-0 z-[60] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.4 }}
        >
          <button
            type="button"
            aria-label="Close project details"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-obsidian/70 backdrop-blur-sm"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-drawer-title"
            initial={reduced ? { opacity: 0 } : { x: "100%" }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduced ? 0.2 : 0.9, ease: ease.scene }}
            className="relative h-full w-full max-w-[640px] overflow-y-auto border-l border-champagne-brass/25 bg-obsidian"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-champagne-brass/15 bg-obsidian/95 px-gutter-lg py-gutter-md backdrop-blur md:px-section">
              <p className="eyebrow">
                {project.index} · {project.category}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="-mr-3 grid h-11 w-11 place-items-center text-travertine transition-colors hover:text-champagne-brass"
              >
                <X size={20} strokeWidth={1.25} />
              </button>
            </div>

            <div className="px-gutter-lg pb-section pt-gutter-xl md:px-section">
              <p className="inline-flex border border-champagne-brass/40 px-3 py-1.5 text-label-sm uppercase text-champagne-brass">
                {project.status} · Not a completed commission
              </p>
              <h2
                id="project-drawer-title"
                className="mt-gutter-lg font-display text-headline-md-mobile font-light text-travertine md:text-headline-md"
              >
                {project.title}
              </h2>
              <p className="meta mt-gutter-sm">
                {project.location} · {project.area}
              </p>
              <p className="mt-gutter-lg text-body-lg text-on-surface-variant">{project.brief}</p>

              <div className="mt-gutter-xl aspect-[4/3] border border-champagne-brass/15 bg-[#141210] p-gutter-md">
                <PlanDrawing plan={project.plan} />
              </div>
              <p className="meta mt-gutter-sm">Concept plan · not to scale</p>

              <div className="mt-section grid gap-gutter-xl sm:grid-cols-2">
                <div>
                  <h3 className="meta mb-gutter-md">Scope explored</h3>
                  <ul className="space-y-gutter-sm">
                    {project.scope.map((s) => (
                      <li key={s} className="flex items-center gap-gutter-md text-body-md text-travertine">
                        <span aria-hidden="true" className="h-px w-4 bg-champagne-brass" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="meta mb-gutter-md">Material palette</h3>
                  <ul className="space-y-gutter-sm">
                    {project.palette.map((s) => (
                      <li key={s.name} className="flex items-center gap-gutter-md text-body-md text-travertine">
                        <span aria-hidden="true" className="h-5 w-5 border border-travertine/15" style={{ background: s.color }} />
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-section flex flex-col gap-gutter-md border-t border-champagne-brass/15 pt-gutter-xl sm:flex-row">
                <ButtonLink
                  href="#contact"
                  onClick={leave}
                  variant="primary"
                  icon={<ArrowRight size={16} strokeWidth={1.25} />}
                >
                  Discuss a similar project
                </ButtonLink>
                {project.explore3D && (
                  <ButtonLink href="#experience" onClick={leave} variant="outline">
                    Explore in 3D
                  </ButtonLink>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
