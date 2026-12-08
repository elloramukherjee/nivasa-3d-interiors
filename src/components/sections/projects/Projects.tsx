"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects, projectsCopy, type Project } from "@/data/projects";
import { ease, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ProjectDrawer } from "./ProjectDrawer";
import { ProjectVisual } from "./ProjectVisual";

/**
 * Section 5 — Projects. Editorial rows that alternate image side, with a category index,
 * an image unveil on scroll and a "View project" drawer.
 */
export function Projects() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const rise: Variants = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: transition.scene },
  };
  const unveil: Variants = {
    hidden: reduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" },
    visible: {
      opacity: 1,
      clipPath: "inset(0% 0% 0% 0%)",
      transition: { duration: reduced ? 0.4 : 1.4, ease: ease.scene },
    },
  };

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative bg-obsidian py-24 md:py-36">
      <div className="px-safe mx-auto max-w-frame">
        {/* Header + category index */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-15% 0px" }}
          variants={rise}
          className="mb-16 grid gap-gutter-xl md:mb-28 md:grid-cols-12"
        >
          <div className="md:col-span-7">
            <div className="mb-gutter-lg flex items-center gap-gutter-md">
              <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
              <p className="eyebrow">{projectsCopy.eyebrow}</p>
            </div>
            <h2
              id="projects-heading"
              className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg"
            >
              {projectsCopy.heading}
            </h2>
            <p className="mt-gutter-lg max-w-md text-body-lg text-on-surface-variant">{projectsCopy.intro}</p>
          </div>

          <nav aria-label="Projects by category" className="md:col-span-4 md:col-start-9 md:self-end">
            <ol className="border-t border-champagne-brass/20">
              {projects.map((p) => (
                <li key={p.id} className="border-b border-champagne-brass/20">
                  <a
                    href={`#project-${p.id}`}
                    className="group flex min-h-12 items-center justify-between gap-gutter-md py-gutter-sm text-travertine transition-colors duration-hover-ease hover:text-champagne-brass"
                  >
                    <span className="flex items-baseline gap-gutter-md">
                      <span className="meta tabular-nums">{p.index}</span>
                      <span className="text-label-sm uppercase">{p.category}</span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.25}
                      aria-hidden="true"
                      className="opacity-50 transition-transform duration-hover-ease group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </motion.div>

        {/* Project rows */}
        <ol className="space-y-24 md:space-y-36">
          {projects.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={p.id} id={`project-${p.id}`} className="scroll-mt-28">
                <article className="group grid items-center gap-gutter-xl md:grid-cols-12 md:gap-12">
                  <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-10% 0px" }}
                    variants={unveil}
                    className={cn(
                      "relative aspect-[4/3] overflow-hidden border border-champagne-brass/10 md:col-span-7",
                      flip && "md:order-2 md:col-start-6",
                    )}
                  >
                    <ProjectVisual project={p} sizes="(min-width: 768px) 58vw, 100vw" />
                    <span className="meta absolute left-gutter-md top-gutter-md bg-obsidian/70 px-2.5 py-1.5 text-travertine backdrop-blur-sm">
                      {p.status}
                    </span>
                  </motion.div>

                  <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-10% 0px" }}
                    variants={rise}
                    className={cn("md:col-span-5", flip ? "md:order-1 md:col-start-1" : "md:col-start-8")}
                  >
                    <p className="meta flex items-center gap-gutter-md">
                      <span className="font-display text-[44px] font-light leading-none tracking-normal text-champagne-brass/80">
                        {p.index}
                      </span>
                      {p.category}
                    </p>
                    <h3 className="mt-gutter-lg font-display text-headline-md-mobile font-light text-travertine md:text-headline-md">
                      {p.title}
                    </h3>
                    <p className="meta mt-gutter-sm">{p.location}</p>
                    <p className="mt-gutter-lg max-w-md text-body-lg text-on-surface-variant">{p.summary}</p>
                    <button
                      type="button"
                      onClick={() => setOpen(p)}
                      aria-haspopup="dialog"
                      aria-label={`View project: ${p.title}`}
                      className="group/btn relative mt-gutter-xl inline-flex min-h-12 items-center gap-3 text-label-lg uppercase text-travertine transition-colors duration-hover-ease hover:text-champagne-brass"
                    >
                      View project
                      <ArrowUpRight
                        size={16}
                        strokeWidth={1.25}
                        aria-hidden="true"
                        className="transition-transform duration-hover-ease group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 left-0 h-px w-full origin-left bg-champagne-brass/40 transition-colors duration-hover-ease group-hover/btn:bg-champagne-brass"
                      />
                    </button>
                  </motion.div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <ProjectDrawer project={open} onClose={close} />
    </section>
  );
}
