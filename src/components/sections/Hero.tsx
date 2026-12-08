"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { hero } from "@/data/content";
import { ease } from "@/lib/motion";
import { ThreeErrorBoundary, canUseWebGL } from "@/components/three/ThreeErrorBoundary";

// Live 3D villa behind the copy. Client-only, and loaded after the page itself has loaded,
// so the poster render stays the first paint (and the LCP stays the hero text).
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

type SceneState = "off" | "loading" | "ready";

/** Decides whether to run the live scene, starts it after load, and pauses it off screen. */
function useHeroScene(sectionRef: React.RefObject<HTMLElement | null>, reduced: boolean | null) {
  const [state, setState] = useState<SceneState>("off");
  const [running, setRunning] = useState(true);
  const [quality, setQuality] = useState<"high" | "low">("high");

  useEffect(() => {
    if (reduced) return; // reduced motion: keep the still render
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setQuality(coarse || window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high");

    // Start on the visitor's first interaction (mouse move, scroll, touch, key) once the page has
    // loaded — not by itself. Building the scene is heavy main-thread work; deferring it keeps the
    // first seconds responsive, and the poster render fills the hero until then.
    let idle = 0;
    let loaded = document.readyState === "complete";
    let engaged = window.scrollY > 0;
    let started = false;
    const maybeStart = () => {
      if (started || !loaded || !engaged) return;
      started = true;
      // Probing for WebGL creates a GL context (slow without a GPU), so it waits until now too.
      if (!canUseWebGL()) return;
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 50));
      idle = ric(() => setState("loading"), { timeout: 600 } as IdleRequestOptions);
    };
    const onLoad = () => {
      loaded = true;
      maybeStart();
    };
    const engage = () => {
      engaged = true;
      maybeStart();
    };
    const events = ["pointermove", "pointerdown", "touchstart", "scroll", "wheel", "keydown"] as const;
    events.forEach((ev) => window.addEventListener(ev, engage, { passive: true, once: true }));
    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    maybeStart();
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, engage));
      window.removeEventListener("load", onLoad);
      (window.cancelIdleCallback ?? window.clearTimeout)(idle);
    };
  }, [reduced]);

  // Only render while the hero is visible and the tab is in front.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let visible = true;
    const update = () => setRunning(visible && document.visibilityState === "visible");
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    obs.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [sectionRef]);

  return { state, setState, running, quality };
}

/**
 * Section 2 — Hero.
 * Full-bleed concept render with a slow settle-in, scroll parallax, a masked line-by-line
 * headline reveal and a brass scroll cue. All motion collapses to simple fades when the
 * visitor prefers reduced motion.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const scene = useHeroScene(ref, reduced);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Parallax: image drifts slower than the page; copy lifts and fades as the hero leaves.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "18%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "-12%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // Entrance animations are CSS (globals.css: .hero-line / .hero-fade / .hero-settle) so the
  // copy paints before hydration. --d sets each element's delay.
  const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

  return (
    <section
      ref={ref}
      id="home"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      className="relative flex h-[100svh] min-h-[640px] flex-col justify-end overflow-hidden bg-obsidian outline-none"
    >
      {/* Background render: settles from a slight zoom, then parallaxes on scroll */}
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        <div className="hero-settle absolute inset-0">
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center] brightness-110 md:object-center"
          />
        </div>

        {/* Live 3D scene: fades in over the poster once it has rendered its first frames */}
        {scene.state !== "off" && (
          <div
            aria-hidden="true"
            style={{ transitionDuration: "1600ms" }}
            className={`absolute inset-0 transition-opacity ease-out ${
              scene.state === "ready" ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* If WebGL fails, drop the scene and keep the poster */}
            <ThreeErrorBoundary fallback={null} onError={() => scene.setState("off")}>
              <HeroScene
                running={scene.running}
                quality={scene.quality}
                onReady={() => scene.setState("ready")}
              />
            </ThreeErrorBoundary>
          </div>
        )}
      </motion.div>

      {/* Cinematic scrims — obsidian into the scene; keeps copy at AA contrast */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/85 via-obsidian/20 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian/70 to-transparent" />
      </div>

      {/* Copy */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="px-safe relative mx-auto w-full max-w-frame pb-[calc(theme(spacing.section)*2)] md:pb-[calc(theme(spacing.section)*2.5)]"
      >
        <div style={delay(0.1)} className="hero-fade mb-gutter-lg flex items-center gap-gutter-md">
          <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
          <p className="eyebrow">{hero.eyebrow}</p>
        </div>

        <h1
          id="hero-heading"
          className="font-display text-[44px] font-light leading-[1.04] tracking-[0.2px] text-travertine sm:text-[56px] md:text-[76px] lg:text-[92px]"
        >
          {hero.headlineLines.map((text, i) => (
            <Fragment key={text}>
              <span className="block overflow-hidden pb-[0.08em]">
                <span style={delay(0.15 + i * 0.14)} className="hero-line block">
                  {i === hero.headlineLines.length - 1 ? <em className="font-light italic">{text}</em> : text}
                </span>
              </span>
              {/* Real space between lines so the heading reads as one sentence to assistive tech */}
              {i < hero.headlineLines.length - 1 && " "}
            </Fragment>
          ))}
        </h1>

        <p
          style={delay(0.2)}
          className="hero-rise mt-gutter-xl max-w-[30rem] text-body-lg text-on-surface-variant md:text-[17px] md:leading-[28px]"
        >
          {hero.supporting}
        </p>

        <div
          style={delay(0.5)}
          className="hero-fade mt-gutter-xl flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:gap-gutter-lg"
        >
          <ButtonLink href={hero.primaryCta.href} variant="primary" icon={<ArrowRight size={16} strokeWidth={1.25} />}>
            {hero.primaryCta.label}
          </ButtonLink>
          <ButtonLink href={hero.secondaryCta.href} variant="outline">
            {hero.secondaryCta.label}
          </ButtonLink>
        </div>
      </motion.div>

      {/* Bottom HUD: concept caption (left) + scroll cue (right) */}
      <div
        style={delay(0.9)}
        className="hero-fade px-safe pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-frame items-end justify-between pb-gutter-xl"
      >
        <p className="meta hidden sm:block">{hero.image.caption}</p>
        <a
          href={hero.primaryCta.href}
          aria-label="Scroll to the 3D experience"
          className="pointer-events-auto ml-auto hidden min-h-11 sm:flex min-w-11 flex-col items-center gap-gutter-sm text-ash-linen transition-colors duration-hover-ease hover:text-champagne-brass"
        >
          <span className="text-label-sm uppercase">Scroll</span>
          <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-travertine/20">
            {reduced ? (
              <span className="absolute inset-x-0 top-0 h-1/2 bg-champagne-brass" />
            ) : (
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-champagne-brass"
                animate={{ y: ["-100%", "200%"] }}
                transition={{ duration: 2.2, ease: ease.hover, repeat: Infinity, repeatDelay: 0.4 }}
              />
            )}
          </span>
        </a>
      </div>
    </section>
  );
}
