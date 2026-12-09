"use client";

import { Fragment, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { about } from "@/data/content";
import { ease, transition } from "@/lib/motion";

/**
 * Section 6 — About. Manifesto headline revealed line by line, a cropped concept render with
 * gentle parallax, the studio philosophy, and a four-step process on a hairline that draws.
 */
export function About() {
  const reduced = useReducedMotion();
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imageRef, offset: ["start end", "end start"] });
  const parallax = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["-6%", "6%"]);

  const line: Variants = {
    hidden: reduced ? { opacity: 0 } : { y: "110%" },
    visible: (i: number) => ({
      opacity: 1,
      y: "0%",
      transition: { duration: reduced ? 0.4 : 1.1, ease: ease.scene, delay: i * 0.14 },
    }),
  };
  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { ...transition.scene, delay: i * 0.1 } }),
  };
  const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-12% 0px" } } as const;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden border-t border-champagne-brass/15 bg-surface-low py-14 md:py-16"
    >
      <div className="px-safe mx-auto max-w-frame">
        {/* Manifesto */}
        <motion.div {...inView} className="mb-gutter-lg flex items-center gap-gutter-md" variants={rise}>
          <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
          <p className="eyebrow">{about.eyebrow}</p>
        </motion.div>
        <motion.h2
          id="about-heading"
          {...inView}
          className="max-w-5xl font-display text-headline-lg-mobile font-light text-travertine md:text-display-lg"
        >
          {about.headingLines.map((l, i) => (
            <Fragment key={l}>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  custom={i}
                  variants={line}
                  className={i === 1 ? "block italic text-champagne-brass" : "block"}
                >
                  {l}
                </motion.span>
              </span>
              {i < about.headingLines.length - 1 && " "}
            </Fragment>
          ))}
        </motion.h2>

        {/* Image + philosophy */}
        <div className="mt-16 grid gap-gutter-xl md:mt-28 md:grid-cols-12 md:gap-12">
          <motion.div
            ref={imageRef}
            {...inView}
            variants={{
              hidden: reduced ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" },
              visible: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: reduced ? 0.4 : 1.4, ease: ease.scene } },
            }}
            className="relative aspect-[4/5] overflow-hidden border border-champagne-brass/10 md:col-span-5"
          >
            <motion.div style={{ y: parallax }} className="absolute -inset-[8%]">
              <div className="absolute inset-0" style={{ transformOrigin: about.image.focus, transform: `scale(${about.image.zoom})` }}>
                <Image
                  src={about.image.src}
                  alt={about.image.alt}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover brightness-110"
                  style={{ objectPosition: about.image.focus }}
                />
              </div>
            </motion.div>
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian/50 via-transparent to-transparent" />
            <p className="meta absolute bottom-gutter-md left-gutter-md text-travertine/80">Concept visualisation</p>
          </motion.div>

          <div className="md:col-span-6 md:col-start-7 md:self-center">
            <motion.p {...inView} variants={rise} className="font-display text-headline-md-mobile font-light leading-snug text-travertine md:text-[34px]">
              {about.lead}
            </motion.p>
            {about.body.map((p, i) => (
              <motion.p key={i} {...inView} custom={i + 1} variants={rise} className="mt-gutter-lg text-body-lg text-on-surface-variant">
                {p}
              </motion.p>
            ))}

            <ul className="mt-gutter-xl border-t border-champagne-brass/20">
              {about.principles.map((p, i) => (
                <motion.li
                  key={p.title}
                  {...inView}
                  custom={i}
                  variants={rise}
                  className="grid gap-gutter-sm border-b border-champagne-brass/20 py-gutter-lg sm:grid-cols-[180px_1fr] sm:gap-gutter-lg"
                >
                  <h3 className="text-label-lg uppercase text-champagne-brass">{p.title}</h3>
                  <p className="text-body-md text-on-surface-variant">{p.text}</p>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        {/* Process */}
        <div className="mt-24 md:mt-36">
          <motion.h3 {...inView} variants={rise} className="eyebrow mb-gutter-xl">
            How we work
          </motion.h3>
          <div className="relative">
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: reduced ? 1 : 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-12% 0px" }}
              transition={{ duration: reduced ? 0 : 1.6, ease: ease.scene }}
              className="absolute left-0 top-0 hidden h-px w-full origin-left bg-champagne-brass/40 md:block"
            />
            <ol className="grid gap-gutter-xl md:grid-cols-4 md:gap-gutter-lg">
              {about.process.map((s, i) => (
                <motion.li
                  key={s.step}
                  {...inView}
                  custom={i + 1}
                  variants={rise}
                  className="relative border-l border-champagne-brass/30 pl-gutter-lg md:border-l-0 md:pl-0 md:pt-gutter-xl"
                >
                  <span aria-hidden="true" className="absolute -top-[3px] left-0 hidden h-[7px] w-[7px] rotate-45 bg-champagne-brass md:block" />
                  <p className="font-display text-[44px] font-light leading-none text-champagne-brass/80">{s.step}</p>
                  <h4 className="mt-gutter-md text-label-lg uppercase text-travertine">{s.title}</h4>
                  <p className="mt-gutter-sm max-w-xs text-body-md text-on-surface-variant">{s.text}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>

        <p className="meta mt-24 border-t border-champagne-brass/15 pt-gutter-lg md:mt-28">{about.disclosure}</p>
      </div>
    </section>
  );
}
