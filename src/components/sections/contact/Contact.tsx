"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { contact } from "@/data/content";
import { site } from "@/data/site";
import { transition } from "@/lib/motion";
import dynamic from "next/dynamic";

// The form (and Zod) is the heaviest part of the page below the fold: load it as a separate
// chunk so it is not part of the first page load. The skeleton reserves its height (no CLS).
const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  ssr: false,
  loading: () => (
    <div
      aria-busy="true"
      aria-label="Loading the enquiry form"
      className="min-h-[1188px] border border-champagne-brass/15 bg-obsidian/60 md:min-h-[916px]"
    />
  ),
});

/** Section 10 — "Begin Your Home." Enquiry form with a short "what happens next". */
export function Contact() {
  const reduced = useReducedMotion();
  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transition.scene, delay: i * 0.1 } }),
  };
  const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-10% 0px" } } as const;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-champagne-brass/15 bg-surface-low py-14 md:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-champagne-brass/[0.05] blur-[120px]"
      />
      <div className="px-safe relative mx-auto grid max-w-frame gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <motion.div {...inView} variants={rise} className="mb-gutter-lg flex items-center gap-gutter-md">
            <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
            <p className="eyebrow">{contact.eyebrow}</p>
          </motion.div>
          <motion.h2
            id="contact-heading"
            {...inView}
            variants={rise}
            className="font-display text-display-lg-mobile font-light text-travertine md:text-display-lg"
          >
            {contact.heading}
          </motion.h2>
          <motion.p {...inView} custom={1} variants={rise} className="mt-gutter-lg max-w-md text-body-lg text-on-surface-variant">
            {contact.intro}
          </motion.p>

          <ol className="mt-gutter-xl max-w-md border-t border-champagne-brass/20">
            {contact.steps.map((s, i) => (
              <motion.li
                key={s.title}
                {...inView}
                custom={i + 2}
                variants={rise}
                className="grid grid-cols-[40px_1fr] gap-gutter-md border-b border-champagne-brass/20 py-gutter-md"
              >
                <span className="font-display text-[28px] font-light leading-none text-champagne-brass/80">0{i + 1}</span>
                <span>
                  <span className="block text-label-lg uppercase text-travertine">{s.title}</span>
                  <span className="mt-1 block text-body-md text-on-surface-variant">{s.text}</span>
                </span>
              </motion.li>
            ))}
          </ol>

          <motion.dl {...inView} custom={5} variants={rise} className="mt-gutter-xl grid max-w-md grid-cols-2 gap-gutter-lg">
            <div>
              <dt className="meta">Studio</dt>
              <dd className="mt-1 text-body-md text-travertine">{site.city}, India</dd>
            </div>
            <div>
              <dt className="meta">Consultations</dt>
              <dd className="mt-1 text-body-md text-travertine">{site.contact.hours}</dd>
            </div>
          </motion.dl>
        </div>

        <motion.div {...inView} custom={1} variants={rise} className="lg:col-span-7">
          <ContactForm />
        </motion.div>
      </div>
    </section>
  );
}
