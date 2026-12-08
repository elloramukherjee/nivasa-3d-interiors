"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import {
  artworkTexture,
  boucleTexture,
  linenTexture,
  plasterTexture,
  travertineTexture,
  walnutTexture,
} from "./textures";

/**
 * One shared set of materials for the whole villa. Shared instances keep draw state small,
 * and let mood/fabric changes animate a single material instead of many.
 */
function createMaterials(quality: "high" | "low") {
  const size = quality === "high" ? 1024 : 512;
  const travertine = travertineTexture(size);
  const walnutWall = walnutTexture(size, 7);
  walnutWall.repeat.set(2, 1);
  const walnutWood = walnutTexture(512, 1);
  const boucle = boucleTexture(512);
  const linen = linenTexture(512);
  const plaster = plasterTexture(512);
  const art = artworkTexture(512);

  const m = {
    travertine: new THREE.MeshStandardMaterial({ map: travertine, roughness: 0.62, color: "#f2ebe0" }),
    travertineSolid: new THREE.MeshStandardMaterial({ map: travertine, roughness: 0.5, color: "#efe6d8" }),
    walnutWall: new THREE.MeshStandardMaterial({ map: walnutWall, roughness: 0.55, color: "#ffffff" }),
    walnut: new THREE.MeshStandardMaterial({ map: walnutWood, roughness: 0.5, color: "#d8c4b4" }),
    plaster: new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.95, color: "#ffffff" }),
    concrete: new THREE.MeshStandardMaterial({ color: "#3d3833", roughness: 0.9 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: "#2c2824", roughness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: "#2a241e", roughness: 0.45, metalness: 0.6 }),
    brass: new THREE.MeshStandardMaterial({ color: "#c9a86a", roughness: 0.32, metalness: 1 }),
    sofa: new THREE.MeshPhysicalMaterial({
      map: boucle,
      color: "#E6DCCB",
      roughness: 0.92,
      sheen: 0.6,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color("#ffffff"),
    }),
    armchair: new THREE.MeshPhysicalMaterial({ map: boucle, color: "#a69f91", roughness: 0.95, sheen: 0.4 }),
    cushionOlive: new THREE.MeshStandardMaterial({ map: linen, color: "#6c6a42", roughness: 0.95 }),
    cushionSand: new THREE.MeshStandardMaterial({ map: linen, color: "#c9b896", roughness: 0.95 }),
    rug: new THREE.MeshStandardMaterial({ map: linen, color: "#cfc5b2", roughness: 1 }),
    drape: new THREE.MeshStandardMaterial({
      map: linen,
      color: "#efe9de",
      roughness: 1,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
    clay: new THREE.MeshStandardMaterial({ color: "#8f6f55", roughness: 0.92 }),
    stoneDark: new THREE.MeshStandardMaterial({ color: "#2b2a27", roughness: 0.8 }),
    pampas: new THREE.MeshStandardMaterial({ color: "#dccaa5", roughness: 1 }),
    foliage: new THREE.MeshStandardMaterial({ color: "#69704b", roughness: 0.85 }),
    leafDark: new THREE.MeshStandardMaterial({ color: "#3d5638", roughness: 0.8 }),
    bark: new THREE.MeshStandardMaterial({ color: "#5d5246", roughness: 1 }),
    books: new THREE.MeshStandardMaterial({ color: "#7d6b58", roughness: 0.9 }),
    booksLight: new THREE.MeshStandardMaterial({ color: "#d9d0c0", roughness: 0.9 }),
    art: new THREE.MeshStandardMaterial({ map: art, roughness: 0.9 }),
    glass: new THREE.MeshStandardMaterial({
      color: "#9fb2bb",
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    }),
    // Emissive practicals — intensity animated by the lighting rig
    bulb: new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: "#ffcf87", emissiveIntensity: 2 }),
    shade: new THREE.MeshStandardMaterial({
      color: "#efe4cf",
      emissive: "#ffc477",
      emissiveIntensity: 0.6,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
    fire: new THREE.MeshStandardMaterial({ color: "#2a1508", emissive: "#ff8a3a", emissiveIntensity: 1.5 }),
  };
  return m;
}

export type SceneMaterials = ReturnType<typeof createMaterials>;

const Ctx = createContext<SceneMaterials | null>(null);

/**
 * Per-canvas animated state (practical-light level, window-sky colours). Kept per canvas, not
 * module-wide, so the hero scene and the 3D section can run different moods side by side.
 */
function createSceneState() {
  return {
    glow: { level: 0.5 },
    sky: {
      top: { value: new THREE.Color("#5f6e78") },
      bottom: { value: new THREE.Color("#a7b2b3") },
      foliage: { value: new THREE.Color("#1d241c") },
    },
  };
}
export type SceneState = ReturnType<typeof createSceneState>;
const StateCtx = createContext<SceneState | null>(null);

export function useSceneState() {
  const s = useContext(StateCtx);
  if (!s) throw new Error("useSceneState must be used inside <MaterialsProvider>");
  return s;
}

export function MaterialsProvider({ quality, children }: { quality: "high" | "low"; children: ReactNode }) {
  const mats = useMemo(() => createMaterials(quality), [quality]);
  const state = useMemo(createSceneState, []);
  useEffect(
    () => () => {
      // Free GPU memory when the canvas unmounts
      Object.values(mats).forEach((mat) => {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      });
    },
    [mats],
  );
  return (
    <Ctx.Provider value={mats}>
      <StateCtx.Provider value={state}>{children}</StateCtx.Provider>
    </Ctx.Provider>
  );
}

export function useMats() {
  const m = useContext(Ctx);
  if (!m) throw new Error("useMats must be used inside <MaterialsProvider>");
  return m;
}
