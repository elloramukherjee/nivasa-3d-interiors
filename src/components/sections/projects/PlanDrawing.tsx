"use client";

import { useId } from "react";
import { motion, useReducedMotion, type MotionProps } from "framer-motion";
import type { Plan } from "@/data/projects";
import { ease } from "@/lib/motion";

/**
 * Architectural plan in champagne-brass linework that draws itself when it scrolls into view.
 * Decorative: the project text carries the meaning, so the SVG is hidden from assistive tech.
 */
export function PlanDrawing({ plan, animate = true }: { plan: Plan; animate?: boolean }) {
  const reduced = useReducedMotion();
  const gridId = useId();
  const still = reduced || !animate;

  const draw = (delay: number, duration = 1.6): MotionProps & { pathLength?: number; strokeDasharray?: string } =>
    still
      ? {}
      : {
          // Path length is normalised to 1 via the SVG attribute, so a 1-unit dash offset hides the line.
          pathLength: 1,
          strokeDasharray: "1 1",
          initial: { strokeDashoffset: 1, opacity: 0 },
          whileInView: { strokeDashoffset: 0, opacity: 1 },
          viewport: { once: true, margin: "-10% 0px" },
          transition: { strokeDashoffset: { duration, ease: ease.scene, delay }, opacity: { duration: 0.2, delay } },
        };

  const fade = (delay: number): MotionProps =>
    still
      ? {}
      : {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, margin: "-10% 0px" },
          transition: { duration: 0.8, delay },
        };

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 H0 V20" stroke="#C9A86A" strokeOpacity="0.07" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#${gridId})`} />

      {plan.walls.map((d, i) => (
        <motion.path key={`w${i}`} d={d} stroke="#C9A86A" strokeWidth="3" strokeLinecap="square" {...draw(i * 0.12, 1.8)} />
      ))}
      {plan.dashed?.map((d, i) => (
        <motion.path key={`g${i}`} d={d} stroke="#C9A86A" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="4 3" {...fade(0.9 + i * 0.05)} />
      ))}
      {plan.lines.map((d, i) => (
        <motion.path key={`l${i}`} d={d} stroke="#E8DFD0" strokeOpacity="0.55" strokeWidth="0.9" {...draw(0.7 + i * 0.04, 1)} />
      ))}
      {plan.rects?.map(([x, y, w, h], i) => (
        <motion.rect key={`r${i}`} x={x} y={y} width={w} height={h} stroke="#E8DFD0" strokeOpacity="0.45" strokeWidth="0.8" {...fade(1.1 + i * 0.08)} />
      ))}
      {plan.circles?.map(([cx, cy, r], i) => (
        <motion.circle key={`c${i}`} cx={cx} cy={cy} r={r} stroke="#E8DFD0" strokeOpacity="0.45" strokeWidth="0.8" {...fade(1.2 + i * 0.08)} />
      ))}

      {/* North arrow + scale bar */}
      <motion.g {...fade(1.5)} stroke="#B8B2A7" strokeWidth="0.8">
        <circle cx="372" cy="28" r="10" strokeOpacity="0.6" />
        <path d="M372 20 L376 32 L372 29 L368 32 Z" fill="#B8B2A7" fillOpacity="0.7" stroke="none" />
        <path d="M300 286 H360 M300 282 V290 M330 284 V288 M360 282 V290" strokeOpacity="0.7" />
      </motion.g>
    </svg>
  );
}
