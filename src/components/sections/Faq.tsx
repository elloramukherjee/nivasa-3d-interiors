"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { Plus } from "lucide-react";
import { faq } from "@/data/engagement";
import { ease, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Section 9 — FAQ. Animated accordion (one panel open at a time), following the WAI-ARIA
 * accordion pattern: real <button>s inside headings, aria-expanded / aria-controls, labelled regions.
 */
export function Faq() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();
  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transition.scene, delay: i * 0.06 } }),
  };
  const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-10% 0px" } } as const;

  return (
    <section id="faq" aria-labelledby="faq-heading" data-nav-section="services" className="relative border-t border-champagne-brass/15 bg-obsidian py-14 md:py-16">
      <div className="px-safe mx-auto grid max-w-frame gap-gutter-xl md:grid-cols-12">
        <motion.div {...inView} variants={rise} className="md:col-span-4">
          <div className="mb-gutter-lg flex items-center gap-gutter-md">
            <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
            <p className="eyebrow">{faq.eyebrow}</p>
          </div>
          <h2 id="faq-heading" className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg">
            {faq.heading}
          </h2>
          <p className="mt-gutter-lg max-w-xs text-body-md text-on-surface-variant">
            Something not covered here?{" "}
            <a
              href="#contact"
              className="text-travertine underline decoration-champagne-brass/60 underline-offset-4 transition-colors duration-hover-ease hover:text-champagne-brass"
            >
              Ask us directly
            </a>
            .
          </p>
        </motion.div>

        <div className="border-t border-champagne-brass/20 md:col-span-7 md:col-start-6">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            const btnId = `${baseId}-q${i}`;
            const panelId = `${baseId}-a${i}`;
            return (
              <motion.div key={item.q} {...inView} custom={i} variants={rise} className="border-b border-champagne-brass/20">
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex min-h-[72px] w-full items-center justify-between gap-gutter-lg py-gutter-md text-left"
                  >
                    <span className="flex items-baseline gap-gutter-md">
                      <span aria-hidden="true" className="meta tabular-nums">
                        0{i + 1}
                      </span>
                      <span
                        className={cn(
                          "font-display text-title-md font-light transition-colors duration-hover-ease ease-hover-ease md:text-[26px]",
                          isOpen ? "text-champagne-brass" : "text-travertine group-hover:text-champagne-brass",
                        )}
                      >
                        {item.q}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-[transform,border-color,color] duration-hover-ease ease-hover-ease",
                        isOpen
                          ? "rotate-45 border-champagne-brass text-champagne-brass"
                          : "border-travertine/25 text-travertine group-hover:border-champagne-brass group-hover:text-champagne-brass",
                      )}
                    >
                      <Plus size={16} strokeWidth={1.25} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.6, ease: ease.scene }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-gutter-lg pl-9 text-body-lg text-on-surface-variant">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
