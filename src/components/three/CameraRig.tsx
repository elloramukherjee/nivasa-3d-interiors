"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { orbitLimits, type Vec3 } from "@/data/experience";

export type CameraCommand =
  { kind: "view"; position: Vec3; target: Vec3; nonce: number } | { kind: "nudge"; azimuth: number; nonce: number };

/**
 * Cinematic camera: eases to named views (900ms-feel scene cuts) and accepts button "nudges"
 * so the room can be turned without dragging (keyboard / accessibility alternative).
 * A user drag cancels any in-flight move. Scroll-wheel zoom stays off so the page scrolls.
 */
export function CameraRig({
  command,
  reduced,
  enabled,
  onInteract,
}: {
  command: CameraCommand;
  reduced: boolean;
  enabled: boolean;
  onInteract?: () => void;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const controls = useRef<OrbitControlsImpl>(null);
  const goal = useMemo(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3() }), []);
  const moving = useRef(false);
  const first = useRef(true);

  // Portrait framing: widen the lens a little and step back, so the whole room still reads
  // on a phone instead of being cropped at the sides. Landscape keeps the authored framing.
  const portrait = aspect < 1.1;
  const distanceScale = portrait ? THREE.MathUtils.clamp(1.02 / aspect, 1, 1.45) : 1;
  // No HUD overlays the canvas on phones, so centre the room a little lower in frame.
  const targetLift = portrait ? 0.55 : 0;
  useEffect(() => {
    camera.fov = portrait ? 42 : 38;
    camera.updateProjectionMatrix();
  }, [camera, portrait]);

  const handledNudge = useRef(-1);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    // A nudge is relative — apply it once, never again when the viewport reshapes.
    if (command.kind === "nudge") {
      if (handledNudge.current === command.nonce) return;
      handledNudge.current = command.nonce;
    }
    if (command.kind === "view") {
      goal.target.set(...command.target);
      goal.target.y += targetLift;
      goal.pos.set(...command.position).sub(goal.target).multiplyScalar(distanceScale).add(goal.target);
    } else {
      // Rotate the current camera around the current target, clamped to the orbit limits.
      const offset = camera.position.clone().sub(c.target);
      const sph = new THREE.Spherical().setFromVector3(offset);
      sph.theta = THREE.MathUtils.clamp(sph.theta + command.azimuth, orbitLimits.minAzimuth, orbitLimits.maxAzimuth);
      goal.target.copy(c.target);
      goal.pos.copy(new THREE.Vector3().setFromSpherical(sph).add(c.target));
    }
    if (reduced || first.current) {
      camera.position.copy(goal.pos);
      c.target.copy(goal.target);
      c.update();
      first.current = false;
      moving.current = false;
    } else {
      moving.current = true;
    }
    // command.nonce makes repeated presses of the same view re-trigger
  }, [command, camera, goal, reduced, distanceScale, targetLift]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const stop = () => {
      moving.current = false;
      onInteract?.();
    };
    c.addEventListener("start", stop);
    return () => c.removeEventListener("start", stop);
  }, [onInteract]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || !moving.current) return;
    const k = 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(goal.pos, k);
    c.target.lerp(goal.target, k);
    c.update();
    if (camera.position.distanceToSquared(goal.pos) < 1e-4 && c.target.distanceToSquared(goal.target) < 1e-4) {
      moving.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={enabled}
      enableZoom={false}
      enablePan={false}
      enableDamping={!reduced}
      dampingFactor={0.08}
      rotateSpeed={0.55}
      minPolarAngle={orbitLimits.minPolar}
      maxPolarAngle={orbitLimits.maxPolar}
      minAzimuthAngle={orbitLimits.minAzimuth}
      maxAzimuthAngle={orbitLimits.maxAzimuth}
      minDistance={orbitLimits.minDistance}
      maxDistance={orbitLimits.maxDistance}
    />
  );
}
