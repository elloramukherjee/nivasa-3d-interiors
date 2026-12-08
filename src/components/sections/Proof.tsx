"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Eye, FileText, Leaf, UserRound, type LucideIcon } from "lucide-react";
import { proof, type IconName } from "@/data/engagement";
import { transition } from "@/lib/motion";

const icons: Record<IconName, LucideIcon> = { eye: Eye, file: FileText, user: UserRound, leaf: Leaf };

/**
 * Section 7 — Social proof, done honestly: commitments a visitor can hold the studio to,
 * and a plain testimonial policy. No fabricated quotes, logos, awards or counts.
 */
export function Proof() {
  const reduced = useReducedMotion();
  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transition.scene, delay: i * 0.1 } }),
  };
  const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-12% 0px" } } as const;

  return (
    <section aria-labelledby="proof-heading" data-nav-section="about" className="relative border-t border-champagne-brass/15 bg-obsidian py-24 md:py-36">
      <div className="px-safe mx-auto max-w-frame">
        <div className="grid gap-gutter-xl md:grid-cols-12">
          <motion.div {...inView} variants={rise} className="md:col-span-5">
            <div className="mb-gutter-lg flex items-center gap-gutter-md">
              <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
              <p className="eyebrow">{proof.eyebrow}</p>
            </div>
            <h2 id="proof-heading" className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg">
              {proof.heading}
            </h2>
            <p className="mt-gutter-lg max-w-md text-body-lg text-on-surface-variant">{proof.intro}</p>
          </motion.div>

          <ol className="grid gap-px border border-champagne-brass/15 bg-champagne-brass/15 sm:grid-cols-2 md:col-span-7">
            {proof.items.map((item, i) => {
              const Icon = icons[item.icon];
              return (
                <motion.li
                  key={item.title}
                  {...inView}
                  custom={i}
                  variants={rise}
                  className="group relative bg-obsidian p-gutter-lg transition-colors duration-hover-ease ease-hover-ease hover:bg-surface-low md:p-gutter-xl"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center border border-champagne-brass/40 text-champagne-brass transition-colors duration-hover-ease group-hover:border-champagne-brass">
                      <Icon size={20} strokeWidth={1.25} aria-hidden="true" />
                    </span>
                    <span aria-hidden="true" className="meta tabular-nums">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-gutter-xl font-display text-title-md font-light text-travertine">{item.title}</h3>
                  <p className="mt-gutter-sm text-body-md text-on-surface-variant">{item.text}</p>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <motion.p
          {...inView}
          variants={rise}
          className="mt-gutter-xl max-w-3xl border-l border-champagne-brass/50 pl-gutter-lg text-body-md italic text-on-surface-variant md:mt-16"
        >
          {proof.policy}
        </motion.p>
      </div>
    </section>
  );
}
