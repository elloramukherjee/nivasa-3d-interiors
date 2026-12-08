"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Hand, Layers, Lightbulb, RotateCcw, RotateCw, X, Undo2 } from "lucide-react";
import type { CameraCommand } from "@/components/three/CameraRig";
import { ThreeErrorBoundary, canUseWebGL } from "@/components/three/ThreeErrorBoundary";
import { hero } from "@/data/content";
import {
  experienceCopy,
  fabrics,
  materials,
  moodOrder,
  moods,
  viewOrder,
  views,
  type FabricId,
  type MaterialId,
  type MoodId,
  type ViewId,
} from "@/data/experience";
import { ease, transition } from "@/lib/motion";
import { cn } from "@/lib/utils";

// Three.js, R3F and drei load only when the visitor approaches this section.
const VillaCanvas = dynamic(() => import("@/components/three/VillaCanvas"), { ssr: false });

type Status = "idle" | "loading" | "ready" | "fallback";

const viewCommand = (id: ViewId, nonce: number): CameraCommand => ({
  kind: "view",
  position: views[id].position,
  target: views[id].target,
  nonce,
});

export function Experience() {
  const reduced = !!useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [assemble, setAssemble] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [quality, setQuality] = useState<"high" | "low">("high");

  const [mood, setMood] = useState<MoodId>("midnight");
  const [fabric, setFabric] = useState<FabricId>("ecru");
  const [practicalOn, setPracticalOn] = useState(true);
  const [view, setView] = useState<ViewId>("overview");
  const [command, setCommand] = useState<CameraCommand>(() => viewCommand("overview", 0));
  const [activeMaterial, setActiveMaterial] = useState<MaterialId | null>(null);
  const [rotateMode, setRotateMode] = useState(false);

  // Device capability + lazy-load trigger
  useEffect(() => {
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    setCoarse(isCoarse);
    const lowPower = isCoarse || window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
    setQuality(lowPower ? "low" : "high");
    const el = frameRef.current;
    if (!el) return;

    // Three.js (~170 KB) loads only once the visitor engages with the page (scroll, tap, key) or
    // arrives already scrolled (e.g. via #experience) — not on every page view. This keeps it out
    // of the initial load; the poster covers the frame until the scene is ready.
    let engaged = window.scrollY > 0;
    let isNear = false;
    const maybeLoad = () => engaged && isNear && setNear(true);
    const engage = () => {
      engaged = true;
      maybeLoad();
    };
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "wheel"] as const;
    events.forEach((ev) => window.addEventListener(ev, engage, { passive: true, once: true }));
    const nearObs = new IntersectionObserver(
      ([e]) => {
        isNear = e.isIntersecting;
        maybeLoad();
      },
      { rootMargin: "600px 0px" },
    );
    const viewObs = new IntersectionObserver(
      ([e]) => {
        setOnScreen(e.isIntersecting);
        if (e.intersectionRatio > 0.35) setAssemble(true);
      },
      { threshold: [0, 0.35] },
    );
    nearObs.observe(el);
    viewObs.observe(el);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, engage));
      nearObs.disconnect();
      viewObs.disconnect();
    };
  }, []);

  useEffect(() => {
    if (near && status === "idle") setStatus(canUseWebGL() ? "loading" : "fallback");
  }, [near, status]);

  const goTo = useCallback((id: ViewId) => {
    setView(id);
    setCommand((c) => viewCommand(id, c.nonce + 1));
  }, []);

  const nudge = (dir: 1 | -1) => setCommand((c) => ({ kind: "nudge", azimuth: dir * 0.42, nonce: c.nonce + 1 }));

  const reset = () => {
    setMood("midnight");
    setFabric("ecru");
    setPracticalOn(true);
    setActiveMaterial(null);
    goTo("overview");
  };

  const onReady = useCallback(() => setStatus("ready"), []);
  const onFail = useCallback(() => setStatus("fallback"), []);
  const onInteract = useCallback(() => setView((v) => (v === "exploded" ? v : "overview")), []);

  const exploded = view === "exploded";
  const is3D = status === "ready";
  const fallback = status === "fallback";
  const interactive = !coarse || rotateMode;
  const material = materials.find((m) => m.id === activeMaterial) ?? null;

  return (
    <section id="experience" aria-labelledby="experience-heading" className="relative bg-obsidian pt-24 md:pt-36">
      {/* Header — real HTML text so the experience is indexable (PRD NFR SEO) */}
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={transition.scene}
        className="px-safe mx-auto mb-12 grid max-w-frame gap-gutter-lg md:mb-16 md:grid-cols-12 md:items-end"
      >
        <div className="md:col-span-7">
          <div className="mb-gutter-lg flex items-center gap-gutter-md">
            <span aria-hidden="true" className="h-px w-10 bg-champagne-brass" />
            <p className="eyebrow">{experienceCopy.eyebrow}</p>
          </div>
          <h2
            id="experience-heading"
            className="font-display text-headline-lg-mobile font-light text-travertine md:text-headline-lg"
          >
            {experienceCopy.heading}
          </h2>
        </div>
        <p className="max-w-sm text-body-lg text-on-surface-variant md:col-span-4 md:col-start-9">
          {experienceCopy.intro}
        </p>
      </motion.div>

      {/* Viewport */}
      <div className="relative">
        <div
          ref={frameRef}
          className="relative h-[68svh] min-h-[460px] w-full overflow-hidden border-y border-champagne-brass/15 bg-obsidian lg:h-[88svh] lg:max-h-[960px] lg:min-h-[640px]"
        >
          {/* Poster: shown while loading and as the no-WebGL fallback */}
          <AnimatePresence>
            {!is3D && (
              <motion.div
                key="poster"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 1.2, ease: ease.scene }}
                className="absolute inset-0"
              >
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  sizes="100vw"
                  className="object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-obsidian/40" />
                <div className="absolute inset-0 grid place-items-center">
                  {fallback ? (
                    <p className="max-w-sm px-6 text-center text-body-md text-travertine" role="status">
                      This device can&rsquo;t display the interactive villa, so here is the concept render. Materials
                      below remain explorable.
                    </p>
                  ) : (
                    <div className="flex flex-col items-center gap-gutter-md" role="status" aria-live="polite">
                      <span className="font-display text-[28px] font-light tracking-[0.32em] text-travertine">
                        NIVASA
                      </span>
                      <span className="meta">Crafted Homes · Villa 01</span>
                      <span className="relative mt-2 block h-px w-40 overflow-hidden bg-travertine/15">
                        <motion.span
                          className="absolute inset-y-0 left-0 w-1/3 bg-champagne-brass"
                          animate={reduced ? undefined : { x: ["-100%", "300%"] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: ease.hover }}
                        />
                      </span>
                      <span className="sr-only">Preparing the 3D villa</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {(status === "loading" || status === "ready") && (
            <div className="absolute inset-0">
              <ThreeErrorBoundary fallback={null} onError={onFail}>
                <VillaCanvas
                  mood={mood}
                  sofaColor={fabrics.find((f) => f.id === fabric)!.color}
                  practicalOn={practicalOn}
                  exploded={exploded}
                  command={command}
                  activeMaterial={activeMaterial}
                  onSelectMaterial={(id) => setActiveMaterial((cur) => (cur === id ? null : id))}
                  running={onScreen}
                  interactive={interactive}
                  assemble={assemble && is3D}
                  reduced={reduced}
                  quality={quality}
                  onReady={onReady}
                  onInteract={onInteract}
                />
              </ThreeErrorBoundary>
            </div>
          )}

          {/* Top HUD */}
          <div className="px-safe pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 bg-gradient-to-b from-obsidian/70 to-transparent pb-10 pt-gutter-lg">
            <div>
              <p className="eyebrow">{exploded ? "04 · Exploded Section" : "07 · Your Room, Your Mood"}</p>
              <p className="meta mt-2">{exploded ? "Every layer, considered." : moods[mood].note}</p>
            </div>
            {is3D &&
              (coarse ? (
                <button
                  type="button"
                  onClick={() => setRotateMode((r) => !r)}
                  aria-pressed={rotateMode}
                  className={cn(
                    "pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-label-sm uppercase transition-colors duration-hover-ease",
                    rotateMode
                      ? "border-champagne-brass bg-champagne-brass text-obsidian"
                      : "border-travertine/40 bg-obsidian/60 text-travertine",
                  )}
                >
                  <Hand size={14} strokeWidth={1.5} aria-hidden="true" />
                  {rotateMode ? "Rotating · tap to scroll" : "Tap to rotate"}
                </button>
              ) : (
                <p className="meta hidden md:block">{experienceCopy.orbitHint}</p>
              ))}
          </div>

          {/* Material detail panel (desktop overlay) */}
          <div className="pointer-events-none absolute right-0 top-24 z-30 hidden w-[360px] pr-[var(--page-margin)] lg:block">
            <MaterialPanel material={material} onClose={() => setActiveMaterial(null)} reduced={reduced} />
          </div>

          <p className="meta pointer-events-none absolute bottom-gutter-md right-[var(--page-margin)] hidden text-ash-linen/80 lg:block">
            {experienceCopy.conceptNote}
          </p>
        </div>

        {/* Controls — overlay the viewport on desktop, sit beneath it on smaller screens */}
        <div className="px-safe relative z-30 mx-auto max-w-frame py-gutter-xl lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:max-w-none lg:bg-gradient-to-t lg:from-obsidian/90 lg:via-obsidian/60 lg:to-transparent lg:pb-12 lg:pt-24">
          <div className="grid gap-gutter-xl lg:pointer-events-auto lg:grid-cols-[1fr_auto_auto] lg:items-end lg:gap-12">
            {/* Moods */}
            <fieldset disabled={!is3D} className="min-w-0 disabled:opacity-50">
              <legend className="mb-gutter-md font-display text-title-md font-light text-travertine md:text-[28px] md:leading-[34px]">
                Choose your atmosphere.
              </legend>
              <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Room mood">
                {moodOrder.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={mood === id}
                    onClick={() => setMood(id)}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full border px-5 text-label-sm uppercase transition-colors duration-hover-ease ease-hover-ease",
                      mood === id
                        ? "border-champagne-brass bg-champagne-brass text-obsidian"
                        : "border-outline-variant bg-surface-low/80 text-on-surface-variant hover:border-champagne-brass hover:text-travertine",
                    )}
                  >
                    {moods[id].label}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Sofa fabric */}
            <fieldset disabled={!is3D} className="disabled:opacity-50">
              <legend className="meta mb-gutter-md">
                Sofa · <span className="text-travertine">{fabrics.find((f) => f.id === fabric)!.label}</span>
              </legend>
              <div className="flex gap-gutter-sm" role="group" aria-label="Sofa fabric">
                {fabrics.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={fabric === f.id}
                    aria-label={f.label}
                    title={f.label}
                    onClick={() => setFabric(f.id)}
                    className={cn(
                      "grid h-11 w-11 place-items-center rounded-full border transition-colors duration-hover-ease",
                      fabric === f.id ? "border-champagne-brass" : "border-transparent hover:border-travertine/40",
                    )}
                  >
                    <span className="h-7 w-7 rounded-full border border-obsidian/40" style={{ background: f.color }} />
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Camera + light controls */}
            <div>
              <p className="meta mb-gutter-md">View</p>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {viewOrder.map((id) => (
                  <ControlButton key={id} pressed={view === id} disabled={!is3D} onClick={() => goTo(id)}>
                    {views[id].label}
                  </ControlButton>
                ))}
                <ControlButton
                  pressed={exploded}
                  disabled={!is3D}
                  onClick={() => goTo(exploded ? "overview" : "exploded")}
                  icon={<Layers size={14} strokeWidth={1.5} aria-hidden="true" />}
                >
                  Exploded
                </ControlButton>
                <IconButton label="Turn room left" disabled={!is3D} onClick={() => nudge(-1)}>
                  <RotateCcw size={16} strokeWidth={1.5} />
                </IconButton>
                <IconButton label="Turn room right" disabled={!is3D} onClick={() => nudge(1)}>
                  <RotateCw size={16} strokeWidth={1.5} />
                </IconButton>
                <IconButton
                  label={practicalOn ? "Turn practical lights off" : "Turn practical lights on"}
                  pressed={practicalOn}
                  disabled={!is3D}
                  onClick={() => setPracticalOn((v) => !v)}
                >
                  <Lightbulb size={16} strokeWidth={1.5} />
                </IconButton>
                <IconButton label="Reset the room" disabled={!is3D} onClick={reset}>
                  <Undo2 size={16} strokeWidth={1.5} />
                </IconButton>
              </div>
            </div>
          </div>

          {/* Materials list — works with or without WebGL */}
          <div className="mt-gutter-xl flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm lg:pointer-events-auto">
            <span className="meta">Materials</span>
            {materials.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={activeMaterial === m.id}
                onClick={() => setActiveMaterial((cur) => (cur === m.id ? null : m.id))}
                className={cn(
                  "group relative inline-flex min-h-11 items-center text-label-sm uppercase transition-colors duration-hover-ease",
                  activeMaterial === m.id ? "text-champagne-brass" : "text-travertine hover:text-champagne-brass",
                )}
              >
                {m.name}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-2 left-0 h-px w-full origin-left bg-champagne-brass transition-transform duration-hover-ease ease-hover-ease",
                    activeMaterial === m.id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </button>
            ))}
          </div>

          {/* Material panel (mobile / tablet) */}
          <div className="mt-gutter-lg lg:hidden">
            <MaterialPanel material={material} onClose={() => setActiveMaterial(null)} reduced={reduced} />
          </div>
          <p className="meta mt-gutter-lg text-ash-linen/80 lg:hidden">{experienceCopy.conceptNote}</p>
        </div>
      </div>
    </section>
  );
}

function MaterialPanel({
  material,
  onClose,
  reduced,
}: {
  material: (typeof materials)[number] | null;
  onClose: () => void;
  reduced: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      {material && (
        <motion.aside
          key={material.id}
          aria-live="polite"
          aria-label={`${material.name} details`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
          transition={transition.hover}
          className="pointer-events-auto border border-champagne-brass/30 bg-obsidian/85 p-gutter-lg backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow">{material.layer}</p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close material details"
              className="-mr-3 -mt-3 grid h-11 w-11 shrink-0 place-items-center text-ash-linen transition-colors hover:text-champagne-brass"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
          <h3 className="mt-gutter-sm font-display text-[28px] font-light leading-[34px] text-travertine">
            {material.name}
          </h3>
          <p className="mt-gutter-md text-body-md text-on-surface-variant">{material.description}</p>
          <div className="mt-gutter-lg h-px bg-champagne-brass/25" />
          <p className="meta mt-gutter-md">{material.finish}</p>
          <p className="mt-gutter-sm text-[12px] leading-[18px] text-ash-linen/80">
            Concept specification — final selection confirmed with the studio.
          </p>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function ControlButton({
  pressed,
  disabled,
  onClick,
  icon,
  children,
}: {
  pressed: boolean;
  disabled?: boolean;
  onClick: () => void;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 border px-4 text-label-sm uppercase transition-colors duration-hover-ease ease-hover-ease disabled:opacity-50",
        pressed
          ? "border-champagne-brass text-champagne-brass"
          : "border-outline-variant bg-obsidian/40 text-on-surface-variant hover:border-travertine/60 hover:text-travertine",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function IconButton({
  label,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid h-11 w-11 place-items-center rounded-full border transition-colors duration-hover-ease ease-hover-ease disabled:opacity-50",
        pressed
          ? "border-champagne-brass text-champagne-brass"
          : "border-outline-variant bg-obsidian/40 text-on-surface-variant hover:border-travertine/60 hover:text-travertine",
      )}
    >
      {children}
    </button>
  );
}
