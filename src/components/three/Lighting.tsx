"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { Mood } from "@/data/experience";
import { glow } from "./Furniture";
import { useMats } from "./materials";
import { skyUniforms } from "./Room";

/**
 * Mood-driven lighting rig. Every value eases towards the selected mood so atmosphere
 * changes read as a slow, filmic dissolve (or snap instantly when motion is reduced).
 */
export function LightingRig({
  mood,
  practicalOn,
  reduced,
  quality,
}: {
  mood: Mood;
  practicalOn: boolean;
  reduced: boolean;
  quality: "high" | "low";
}) {
  const m = useMats();
  const gl = useThree((s) => s.gl);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hearth = useRef<THREE.PointLight>(null);
  const c = useMemo(() => new THREE.Color(), []);
  const v = useMemo(() => new THREE.Vector3(), []);

  // Sun shadow camera covers the room footprint.
  useEffect(() => {
    const s = sun.current;
    if (!s) return;
    const cam = s.shadow.camera;
    cam.left = -6;
    cam.right = 6;
    cam.top = 6;
    cam.bottom = -6;
    cam.near = 0.5;
    cam.far = 30;
    cam.updateProjectionMatrix();
    s.shadow.bias = -0.0004;
    s.shadow.normalBias = 0.02;
    s.target.position.set(0, 0.5, -0.5);
    s.target.updateMatrixWorld();
  }, []);

  useFrame((_, dt) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.2);
    const lerpN = (from: number, to: number) => from + (to - from) * k;

    skyUniforms.top.value.lerp(c.set(mood.sky.top), k);
    skyUniforms.bottom.value.lerp(c.set(mood.sky.bottom), k);

    if (hemi.current) {
      hemi.current.color.lerp(c.set(mood.hemi.sky), k);
      hemi.current.groundColor.lerp(c.set(mood.hemi.ground), k);
      hemi.current.intensity = lerpN(hemi.current.intensity, mood.hemi.intensity);
    }
    if (sun.current) {
      sun.current.color.lerp(c.set(mood.sun.color), k);
      sun.current.intensity = lerpN(sun.current.intensity, mood.sun.intensity);
      sun.current.position.lerp(v.set(...mood.sun.position), k);
    }

    const practicalTarget = practicalOn ? mood.practical : 0.04;
    glow.level = lerpN(glow.level, practicalTarget);
    m.bulb.emissiveIntensity = 0.4 + glow.level * 2.4;
    m.shade.emissiveIntensity = glow.level * 0.9;
    m.fire.emissiveIntensity = 0.2 + glow.level * 1.6;
    if (hearth.current) hearth.current.intensity = glow.level * 1.4 * (0.92 + Math.random() * 0.08);

    gl.toneMappingExposure = lerpN(gl.toneMappingExposure, mood.exposure);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#a9b7c0", "#3a3631", 1]} />
      <directionalLight
        ref={sun}
        position={[-9, 6, 2]}
        intensity={1.4}
        castShadow
        shadow-mapSize-width={quality === "high" ? 2048 : 1024}
        shadow-mapSize-height={quality === "high" ? 2048 : 1024}
      />
      <pointLight ref={hearth} position={[1.35, 0.6, -2.6]} color="#ff9a4a" distance={3.5} decay={2} />
      {/* Procedural studio environment for brass and stone reflections — no HDR download */}
      <Environment resolution={quality === "high" ? 256 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#f3e6d0"
          position={[0, 6, 0]}
          rotation-x={Math.PI / 2}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#cfd8de"
          position={[-8, 2, 0]}
          rotation-y={Math.PI / 2}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#c9a86a"
          position={[6, 2, 4]}
          rotation-y={-Math.PI / 2.5}
          scale={[6, 2, 1]}
        />
      </Environment>
    </>
  );
}
