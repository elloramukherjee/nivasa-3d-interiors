"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { packages, packagesCopy } from "@/data/engagement";
import { setEnquiryIntent } from "@/lib/enquiry-intent";
import { ease, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Section 8 — Engagement packages ("Services" in the nav). No prices: each card describes scope,
 * and its CTA carries the chosen package into the contact form.
 */
export function Packages() {
  const reduced = useReducedMotion();
  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 32 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transition.scene, delay: i * 0.12 } }),
  };
  const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-10% 0px" } } as const;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden border-t border-champagne-brass/15 bg-surface-low py-14 md:py-16"
    >
      {/* Warm glow behind the featured package */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[900px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-champagne-brass/[0.06] blur-[120px]"
      />
      <div className="px-safe relative mx-auto max-w-frame">
        <motion.div {...inView} variants={rise} className="mx-auto mb-16 max-w-2xl text-center md:mb-24">
          <div className="mb-gutter-lg flex items-center justify-center gap-gutter-md">
            <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
            <p className="eyebrow">{packagesCopy.eyebrow}</p>
            <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
          </div>
          <h2 id="services-heading" className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg">
            {packagesCopy.heading}
          </h2>
          <p className="mt-gutter-lg text-body-lg text-on-surface-variant">{packagesCopy.intro}</p>
        </motion.div>

        <ol className="grid gap-gutter-lg lg:grid-cols-3 lg:items-stretch">
          {packages.map((p, i) => (
            <motion.li
              key={p.id}
              {...inView}
              custom={i}
              variants={rise}
              className={cn(
                "group relative flex flex-col border bg-obsidian p-gutter-lg transition-colors duration-hover-ease ease-hover-ease md:p-gutter-xl",
                p.featured
                  ? "border-champagne-brass/70 lg:-my-gutter-md lg:py-12"
                  : "border-champagne-brass/15 hover:border-champagne-brass/50",
              )}
            >
              {/* Brass hairline that draws across the top on hover */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 top-0 h-px origin-left bg-champagne-brass transition-transform [transition-duration:900ms] ease-scene-cut",
                  p.featured ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
              <div className="flex items-baseline justify-between gap-gutter-md">
                <p className="meta tabular-nums">0{i + 1}</p>
                {p.featured && (
                  <p className="border border-champagne-brass/60 px-2.5 py-1 text-label-sm uppercase text-champagne-brass">
                    Recommended for full homes
                  </p>
                )}
              </div>

              <h3 className="mt-gutter-lg font-display text-headline-md-mobile font-light text-travertine md:text-[36px] md:leading-tight">
                {p.name}
              </h3>
              <p className="mt-gutter-sm text-body-md text-on-surface-variant">{p.tagline}</p>

              <dl className="mt-gutter-lg grid gap-gutter-xs border-y border-champagne-brass/15 py-gutter-md">
                <div className="flex items-baseline justify-between gap-gutter-md">
                  <dt className="meta shrink-0 whitespace-nowrap">Best for</dt>
                  <dd className="text-right text-body-md text-travertine">{p.bestFor}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-gutter-md">
                  <dt className="meta shrink-0 whitespace-nowrap">Fee</dt>
                  <dd className="text-right text-body-md italic text-champagne-brass">{packagesCopy.feeNote}</dd>
                </div>
              </dl>

              <ul className="mt-gutter-lg flex-1 space-y-gutter-sm" aria-label={`${p.name} includes`}>
                {p.includes.map((item, j) => (
                  <motion.li
                    key={item}
                    initial={reduced ? false : { opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: ease.scene, delay: 0.3 + i * 0.12 + j * 0.05 }}
                    className={cn("flex gap-gutter-md text-body-md", j === 0 && i > 0 ? "text-champagne-brass" : "text-travertine")}
                  >
                    <Check size={16} strokeWidth={1.5} aria-hidden="true" className="mt-1 shrink-0 text-champagne-brass" />
                    {item}
                  </motion.li>
                ))}
              </ul>

              <ButtonLink
                href="#contact"
                variant={p.featured ? "primary" : "outline"}
                icon={<ArrowRight size={16} strokeWidth={1.25} />}
                onClick={() => setEnquiryIntent({ packageName: p.name, projectType: p.projectType })}
                aria-label={`${packagesCopy.cta} — ${p.name}`}
                className="mt-gutter-xl w-full"
              >
                {packagesCopy.cta}
              </ButtonLink>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
