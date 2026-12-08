"use client";

import { Html } from "@react-three/drei";
import type { MaterialInfo } from "@/data/experience";
import { cn } from "@/lib/utils";

/**
 * Champagne-brass hotspot pin (full pill, per the design system). Real DOM button, so it is
 * focusable and announced; the same materials are also listed in the HUD for keyboard users.
 */
export function Hotspot({
  info,
  active,
  showLabel,
  onSelect,
}: {
  info: MaterialInfo;
  active: boolean;
  showLabel: boolean;
  onSelect: (id: MaterialInfo["id"]) => void;
}) {
  return (
    <Html position={info.hotspot} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <div className="flex items-center gap-3" style={{ pointerEvents: "auto" }}>
        <button
          type="button"
          onClick={() => onSelect(info.id)}
          aria-label={`${info.name} — material details`}
          aria-pressed={active}
          className={cn(
            "relative grid h-11 w-11 place-items-center rounded-full transition-transform duration-hover-ease ease-hover-ease hover:scale-110",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute h-7 w-7 rounded-full border bg-obsidian/40 backdrop-blur-sm transition-colors duration-hover-ease",
              active ? "border-champagne-brass bg-champagne-brass/25" : "border-champagne-brass/80",
            )}
          />
          <span aria-hidden="true" className="relative h-2 w-2 rounded-full bg-champagne-brass" />
          {!active && (
            <span
              aria-hidden="true"
              className="absolute h-7 w-7 animate-ping rounded-full border border-champagne-brass/50 [animation-duration:2.4s] motion-reduce:hidden"
            />
          )}
        </button>
        {showLabel && (
          <span className="whitespace-nowrap border-l border-champagne-brass/60 bg-obsidian/70 px-3 py-1.5 text-label-sm uppercase text-travertine backdrop-blur-sm">
            {info.layer}
          </span>
        )}
      </div>
    </Html>
  );
}
