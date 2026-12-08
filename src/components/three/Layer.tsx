"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A vertical layer of the villa. Damps towards `offset` (used by the exploded section view).
 */
export function Layer({ offset, reduced, children }: { offset: number; reduced: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.y = reduced ? offset : THREE.MathUtils.damp(g.position.y, offset, 3.2, dt);
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * "Designed. Crafted. Placed." (Stitch scene 03) — a piece descends into position once
 * `active` becomes true, staggered by `index`. Renders in place when motion is reduced.
 */
export function Placed({
  index,
  active,
  reduced,
  children,
}: {
  index: number;
  active: boolean;
  reduced: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const DROP = 2.2;

  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    if (reduced) {
      g.position.y = 0;
      g.visible = true;
      return;
    }
    if (!active) {
      g.position.y = DROP;
      g.visible = false; // not floating in mid-air before the assembly begins
      return;
    }
    g.visible = true;
    if (start.current === null) start.current = clock.elapsedTime + index * 0.14;
    if (clock.elapsedTime < start.current) return;
    g.position.y = THREE.MathUtils.damp(g.position.y, 0, 4.5, dt);
  });

  return (
    <group ref={ref} position={[0, reduced ? 0 : DROP, 0]}>
      {children}
    </group>
  );
}
