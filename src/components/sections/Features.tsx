"use client";

import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { features, hero } from "@/data/content";
import { ease, transition } from "@/lib/motion";

/**
 * Section 4 — Features. Three editorial "plates": a detail crop of the concept render that
 * unveils on scroll, a hairline that draws on hover, and restrained serif titling.
 */
export function Features() {
  const reduced = useReducedMotion();

  const header: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: transition.scene },
  };

  // Each card has its own in-view trigger (so stacked mobile cards reveal as they arrive);
  // `custom` is the column index, giving a left-to-right stagger when cards share a row.
  const card: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 32 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      // delayChildren keeps the image unveil in step with its card's stagger
      transition: {
        duration: 1,
        ease: ease.scene,
        delay: reduced ? 0 : i * 0.16,
        delayChildren: reduced ? 0 : i * 0.16,
      },
    }),
  };

  // Image plate unveils from the bottom edge, like a slab being lifted into place.
  const plate: Variants = {
    hidden: reduced ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" },
    visible: {
      opacity: 1,
      clipPath: "inset(0% 0% 0% 0%)",
      transition: { duration: reduced ? 0.4 : 1.3, ease: ease.scene },
    },
  };

  return (
    <section id="features" aria-labelledby="features-heading" className="relative bg-obsidian py-14 md:py-16">
      <div className="px-safe mx-auto max-w-frame">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-15% 0px" }}
          variants={header}
          className="mb-16 grid gap-gutter-lg md:mb-24 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-7">
            <div className="mb-gutter-lg flex items-center gap-gutter-md">
              <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
              <p className="eyebrow">{features.eyebrow}</p>
            </div>
            <h2
              id="features-heading"
              className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg"
            >
              {features.heading}
            </h2>
          </div>
          <p className="max-w-sm text-body-lg text-on-surface-variant md:col-span-4 md:col-start-9">
            {features.intro}
          </p>
        </motion.div>

        {/* Cards */}
        <ul className="grid gap-16 md:grid-cols-3 md:gap-gutter-xl lg:gap-12">
          {features.items.map((item, i) => (
            <motion.li
              key={item.title}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10% 0px" }}
              variants={card}
              className="group"
            >
              <article>
                <motion.div
                  variants={plate}
                  className="relative aspect-[4/5] overflow-hidden bg-surface-low md:aspect-[3/4]"
                >
                  {/* Crop wrapper: zooms the render around the focal point; scales a touch more on hover */}
                  <div
                    className="absolute inset-0 transition-transform [transition-duration:1400ms] ease-scene-cut group-hover:scale-[1.06] motion-reduce:group-hover:scale-100"
                    style={{ transformOrigin: item.image.focus }}
                  >
                    <Image
                      src={hero.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(min-width: 768px) 60vw, 100vw"
                      className="object-cover brightness-110"
                      style={{
                        objectPosition: item.image.focus,
                        transform: `scale(${item.image.zoom})`,
                        transformOrigin: item.image.focus,
                      }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent"
                  />
                  {/* Inset brass frame appears on hover */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 border border-champagne-brass/0 transition-colors duration-hover-ease ease-hover-ease group-hover:border-champagne-brass/50"
                  />
                  <span className="meta absolute bottom-gutter-md left-gutter-md tabular-nums text-travertine">
                    {String(i + 1).padStart(2, "0")} / {String(features.items.length).padStart(2, "0")}
                  </span>
                </motion.div>

                <div className="relative mt-gutter-lg h-px w-full bg-champagne-brass/20">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-champagne-brass transition-transform [transition-duration:900ms] ease-scene-cut group-hover:scale-x-100"
                  />
                </div>

                <h3 className="mt-gutter-lg font-display text-title-md font-light text-travertine md:text-[28px] md:leading-[34px]">
                  {item.title}
                </h3>
                <p className="mt-gutter-sm max-w-xs text-body-md text-on-surface-variant">{item.description}</p>
                <p className="meta mt-gutter-lg">{item.meta}</p>
              </article>
            </motion.li>
          ))}
        </ul>

        <p className="meta mt-16 text-ash-linen/80 md:mt-24">{features.caption}</p>
      </div>
    </section>
  );
}
