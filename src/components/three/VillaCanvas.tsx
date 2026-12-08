"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as THREE from "three";
import {
  explodedOffsets,
  materials,
  moods,
  type LayerKey,
  type MaterialId,
  type MoodId,
} from "@/data/experience";
import { CameraRig, type CameraCommand } from "./CameraRig";
import {
  Armchair,
  CoffeeTable,
  Console,
  FloorLamp,
  OliveTree,
  Pendant,
  SideTableLamp,
  SnakePlant,
  Sofa,
} from "./Furniture";
import {
  HotspotAnchor,
  HotspotPin,
  HotspotProjector,
  useHotspotRegistry,
} from "./Hotspot";
import { Layer, Placed } from "./Layer";
import { LightingRig } from "./Lighting";
import { MaterialsProvider } from "./materials";
import { CeilingLayer, FloorLayer, WallsLayer } from "./Room";

export type VillaCanvasProps = {
  mood: MoodId;
  sofaColor: string;
  practicalOn: boolean;
  exploded: boolean;
  command: CameraCommand;
  activeMaterial: MaterialId | null;
  onSelectMaterial: (id: MaterialId) => void;
  /** Render loop runs only while the section is on screen. */
  running: boolean;
  /** Orbit-by-drag allowed (on touch devices this is opt-in so the page can scroll). */
  interactive: boolean;
  assemble: boolean;
  reduced: boolean;
  quality: "high" | "low";
  onReady: () => void;
  onInteract: () => void;
};

/** Default export so it can be loaded with next/dynamic (ssr: false). */
export default function VillaCanvas(p: VillaCanvasProps) {
  const mood = moods[p.mood];
  const offset = (k: LayerKey) => (p.exploded ? explodedOffsets[k] : 0);
  const hotspots = useHotspotRegistry();
  const pins = (k: LayerKey) =>
    materials
      .filter((m) => m.layerKey === k)
      .map((m) => <HotspotAnchor key={m.id} info={m} registry={hotspots} />);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows={p.quality === "high" ? "soft" : true}
        dpr={p.quality === "high" ? [1, 1.75] : [1, 1.25]}
        frameloop={p.running ? "always" : "never"}
        camera={{ fov: 38, near: 0.1, far: 80, position: [2.3, 4.6, 10.6] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0E0D0B", 1);
          p.onReady();
        }}
        // Let the page scroll vertically over the canvas unless the visitor opted into rotating.
        style={{ touchAction: p.interactive ? "none" : "pan-y" }}
        aria-hidden="true"
      >
        <AdaptiveDpr pixelated={false} />
        <Suspense fallback={null}>
          <MaterialsProvider quality={p.quality}>
            <LightingRig
              mood={mood}
              practicalOn={p.practicalOn}
              reduced={p.reduced}
              quality={p.quality}
            />

            <Layer offset={offset("floor")} reduced={p.reduced}>
              <FloorLayer />
              {pins("floor")}
            </Layer>

            <Layer offset={offset("furniture")} reduced={p.reduced}>
              {[
                <Sofa key="sofa" color={p.sofaColor} reduced={p.reduced} />,
                <CoffeeTable key="table" />,
                <Armchair key="chair" />,
                <SideTableLamp key="side" />,
                <Console key="console" />,
                <FloorLamp key="lamp" />,
                <OliveTree key="olive" reduced={p.reduced} />,
                <SnakePlant key="snake" />,
              ].map((piece, i) => (
                <Placed
                  key={piece.key}
                  index={i}
                  active={p.assemble}
                  reduced={p.reduced}
                >
                  {piece}
                </Placed>
              ))}
              {pins("furniture")}
            </Layer>

            <Layer offset={offset("walls")} reduced={p.reduced}>
              <WallsLayer foliage={mood.foliage} />
              {pins("walls")}
            </Layer>

            <Layer offset={offset("ceiling")} reduced={p.reduced}>
              <CeilingLayer />
              <Pendant />
              {pins("ceiling")}
            </Layer>
          </MaterialsProvider>
        </Suspense>

        <CameraRig
          command={p.command}
          reduced={p.reduced}
          enabled={p.interactive}
          onInteract={p.onInteract}
        />
        <HotspotProjector registry={hotspots} />
      </Canvas>

      {/* Hotspot pins: real DOM buttons over the canvas, positioned by <HotspotProjector> */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {materials.map((m) => (
          <HotspotPin
            key={m.id}
            info={m}
            active={p.activeMaterial === m.id}
            showLabel={p.exploded || p.activeMaterial === m.id}
            onSelect={p.onSelectMaterial}
            registry={hotspots}
          />
        ))}
      </div>
    </div>
  );
}
