"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { fabrics, heroCamera, heroMood } from "@/data/experience";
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
import { LightingRig } from "./Lighting";
import { MaterialsProvider } from "./materials";
import { CeilingLayer, FloorLayer, WallsLayer } from "./Room";

export type HeroSceneProps = {
  /** Render loop runs only while the hero is on screen and the tab is visible. */
  running: boolean;
  quality: "high" | "low";
  /** Called once the scene has drawn its first frames, so it can fade in over the poster. */
  onReady: () => void;
};

/** The hero runs at about 30 frames a second: the camera moves slowly, so 60 adds cost, not quality. */
const HERO_FPS = 30;

/**
 * The live villa behind the hero copy: the camera drifts on a slow arc around the lounge,
 * and the cursor tilts the view slightly. Not interactive otherwise (pointer-events: none),
 * so the hero's links and the page scroll are never captured.
 */
export default function HeroScene({ running, quality, onReady }: HeroSceneProps) {
  // No frame is drawn until every shader has compiled in the background (see <Precompile>);
  // drawing first would make the browser wait for the GPU compiler on the main thread.
  const [compiled, setCompiled] = useState(false);
  const live = running && compiled;
  return (
    // Lighter than the 3D section: no shadow maps, capped resolution, smaller textures, 30 fps.
    <Canvas
      shadows={false}
      dpr={quality === "high" ? [1, 1.25] : 1}
      frameloop={live ? "demand" : "never"}
      camera={{ fov: 36, near: 0.1, far: 80, position: [2, 2.2, 7] }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => gl.setClearColor("#0E0D0B", 1)}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <MaterialsProvider quality="low">
          <LightingRig mood={heroMood} practicalOn reduced={false} quality="low" />
          <FloorLayer />
          <WallsLayer foliage={heroMood.foliage} />
          <LandscapeOnly>
            <CeilingLayer />
          </LandscapeOnly>
          <Pendant />
          <Sofa color={fabrics[0].color} reduced={false} />
          <CoffeeTable />
          <Armchair />
          <SideTableLamp />
          <Console />
          <FloorLamp />
          <OliveTree reduced={false} />
          <SnakePlant />
          <ReadySignal onReady={onReady} />
          <Precompile onDone={() => setCompiled(true)} />
        </MaterialsProvider>
      </Suspense>
      <DriftCamera />
      {live && <FrameCap fps={HERO_FPS} />}
    </Canvas>
  );
}

/**
 * On a phone the camera looks down into the room from above the ceiling, so the beams would
 * hide it: they are drawn only in landscape, where the camera is below them.
 */
function LandscapeOnly({ children }: { children: React.ReactNode }) {
  const landscape = useThree((s) => s.size.width / Math.max(1, s.size.height) >= 1.1);
  return landscape ? <>{children}</> : null;
}

/**
 * Compiles every material's shaders before the first frame, without blocking the page: three's
 * compileAsync uses KHR_parallel_shader_compile, so the GPU driver compiles in the background and
 * the main thread only polls for completion. (A plain first render waits for each program to link,
 * which was the single biggest block of main-thread time on page load.) Runs after the room and
 * the environment map have mounted, so the compiled programs match what the first frame needs.
 */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let alive = true;
    const finish = () => alive && done.current();
    // If anything goes wrong, fall back to compiling on the first frame as before.
    gl.compileAsync(scene, camera).then(finish, finish);
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  return null;
}

/** Requests a frame at a fixed rate (the canvas renders on demand). */
function FrameCap({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const step = 1000 / fps;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last >= step - 2) {
        last = now;
        invalidate();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fps, invalidate]);
  return null;
}

/** Fires after a few rendered frames — once materials and shadows have compiled. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    if (++frames.current >= 3) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

function DriftCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const pointer = useRef({ x: 0, y: 0 });
  const tilt = useRef({ x: 0, y: 0 });
  const time = useRef(heroCamera.period * 0.3);
  const tmp = useMemo(
    () => ({ sph: new THREE.Spherical(), pos: new THREE.Vector3(), target: new THREE.Vector3(), right: new THREE.Vector3() }),
    [],
  );

  // Cursor position over the whole window (the canvas itself ignores pointer events).
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const portrait = aspect < 1.1;
  useEffect(() => {
    camera.fov = portrait ? 46 : 36;
    camera.updateProjectionMatrix();
  }, [camera, portrait]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1); // no jump after the loop was paused
    time.current += dt * heroCamera.speed;
    const t = time.current;
    const k = 1 - Math.exp(-dt * 1.8);
    tilt.current.x += (pointer.current.x - tilt.current.x) * k;
    tilt.current.y += (pointer.current.y - tilt.current.y) * k;

    const [a0, a1] = heroCamera.azimuth;
    // Ease in and out at each end of the arc (cosine), like a camera on a slider.
    const sweep = 0.5 - 0.5 * Math.cos((t / heroCamera.period) * Math.PI * 2);
    const azimuth = a0 + (a1 - a0) * sweep - tilt.current.x * heroCamera.tilt.azimuth;
    const polar = (portrait ? heroCamera.polarPortrait : heroCamera.polar) + tilt.current.y * heroCamera.tilt.polar;
    const radius =
      (heroCamera.radius + Math.sin((t / heroCamera.dollyPeriod) * Math.PI * 2) * heroCamera.dolly) *
      (portrait ? THREE.MathUtils.clamp(0.95 / aspect, 1.1, 1.5) : 1);

    tmp.target.set(...heroCamera.target);
    if (portrait) tmp.target.y -= 1.9; // lifts the room into the upper part of a phone screen
    tmp.sph.set(radius, polar, azimuth);
    tmp.pos.setFromSpherical(tmp.sph).add(tmp.target);

    // Landscape: shift the aim left so the room sits right of the headline, not behind it.
    if (!portrait) {
      tmp.right.subVectors(tmp.target, tmp.pos).cross(camera.up).normalize();
      const shift = THREE.MathUtils.clamp((aspect - 1.1) * 1.4, 0, 1.6);
      tmp.target.addScaledVector(tmp.right, -shift);
      tmp.pos.addScaledVector(tmp.right, -shift);
    }

    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.target);
  });

  return null;
}
