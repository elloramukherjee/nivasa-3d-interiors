"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { MaterialId, MaterialInfo } from "@/data/experience";
import { cn } from "@/lib/utils";

/**
 * Material hotspots. The pins are ordinary DOM buttons in an overlay above the canvas (focusable,
 * announced, styled with Tailwind); an invisible anchor inside the scene marks each pin's 3D
 * position, and <HotspotProjector> moves the pin to that point on screen every frame.
 *
 * (drei's <Html> did the same by creating a separate React root per pin, which React 19 warns
 * about when it is torn down mid-render. One React tree, no extra roots.)
 */
export type HotspotRegistry = {
  anchors: Map<MaterialId, THREE.Object3D>;
  pins: Map<MaterialId, HTMLElement>;
};

export function useHotspotRegistry(): HotspotRegistry {
  return useMemo(() => ({ anchors: new Map(), pins: new Map() }), []);
}

/** Scene side: marks the pin's position. Lives inside its layer, so it follows the exploded view. */
export function HotspotAnchor({ info, registry }: { info: MaterialInfo; registry: HotspotRegistry }) {
  return (
    <group
      position={info.hotspot}
      ref={(o) => {
        if (o) registry.anchors.set(info.id, o);
        else registry.anchors.delete(info.id);
      }}
    />
  );
}

/** Scene side: projects every anchor to screen space and positions its DOM pin. */
export function HotspotProjector({ registry }: { registry: HotspotRegistry }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    registry.pins.forEach((el, id) => {
      const anchor = registry.anchors.get(id);
      if (!anchor) return;
      anchor.getWorldPosition(v).project(camera);
      const behind = v.z > 1;
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-22px, -50%)`;
      el.style.visibility = behind ? "hidden" : "visible";
    });
  });

  return null;
}

/** DOM side: the pin itself, placed in the overlay above the canvas. */
export function HotspotPin({
  info,
  active,
  showLabel,
  onSelect,
  registry,
}: {
  info: MaterialInfo;
  active: boolean;
  showLabel: boolean;
  onSelect: (id: MaterialInfo["id"]) => void;
  registry: HotspotRegistry;
}) {
  return (
    <div
      ref={(el) => {
        if (el) registry.pins.set(info.id, el);
        else registry.pins.delete(info.id);
      }}
      // Hidden until the projector has placed it, so it never flashes at the top-left corner.
      style={{ visibility: "hidden", zIndex: 20 }}
      className="pointer-events-auto absolute left-0 top-0 flex items-center gap-3 will-change-transform"
    >
      <button
        type="button"
        onClick={() => onSelect(info.id)}
        aria-label={`${info.name} — material details`}
        aria-pressed={active}
        className="relative grid h-11 w-11 place-items-center rounded-full transition-transform duration-hover-ease ease-hover-ease hover:scale-110"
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
  );
}
