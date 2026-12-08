"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMats } from "./materials";

/**
 * Villa 01 architecture — a 7 m × 6 m living room drawn as a cutaway: walls are single-sided
 * planes facing inward, so the camera can orbit outside the room and still see in, while
 * still casting shadows (three.js renders their back faces into the shadow map).
 *
 * Axes: x — window wall (−3.5) to plaster wall (+3.5); z — back wall (−3) to open front (+3).
 */
const W = 7;
const D = 6;
const H = 3.2;
const X0 = -W / 2;
const X1 = W / 2;
const Z0 = -D / 2;

/** Window opening in the left wall (z range) — floor-to-ceiling glazing. */
const WIN_Z0 = -2.4;
const WIN_Z1 = 1.8;
const WIN_H = 2.85;

export function FloorLayer() {
  const m = useMats();
  return (
    <group>
      {/* Structural slab with a visible edge — the "floating cutaway" base */}
      <mesh position={[0, -0.18, 0]} receiveShadow material={m.slabEdge}>
        <boxGeometry args={[W + 0.4, 0.36, D + 0.4]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} receiveShadow material={m.travertine}>
        <planeGeometry args={[W, D]} />
      </mesh>
      {/* Linen rug */}
      <mesh position={[0.15, 0.008, 0.35]} receiveShadow material={m.rug}>
        <boxGeometry args={[3.9, 0.016, 2.9]} />
      </mesh>
    </group>
  );
}

export function WallsLayer({ foliage }: { foliage: string }) {
  const m = useMats();
  return (
    <group>
      {/* Back wall — walnut panelling */}
      <mesh position={[0, H / 2, Z0]} receiveShadow castShadow material={m.walnutWall}>
        <planeGeometry args={[W, H]} />
      </mesh>
      {/* Hearth recess in the walnut wall */}
      <group position={[1.35, 0, Z0 + 0.02]}>
        <mesh position={[0, 0.72, 0]} material={m.stoneDark}>
          <boxGeometry args={[1.5, 0.62, 0.04]} />
        </mesh>
        <mesh position={[0, 0.52, 0.03]} material={m.fire}>
          <boxGeometry args={[1.2, 0.08, 0.02]} />
        </mesh>
        <mesh position={[0, 0.38, 0.12]} receiveShadow material={m.travertineSolid}>
          <boxGeometry args={[1.9, 0.06, 0.26]} />
        </mesh>
      </group>

      {/* Right wall — lime plaster with artwork and a walnut console */}
      <mesh position={[X1, H / 2, 0]} rotation-y={-Math.PI / 2} receiveShadow castShadow material={m.plaster}>
        <planeGeometry args={[D, H]} />
      </mesh>
      <group position={[X1 - 0.03, 1.72, -0.5]}>
        <mesh material={m.walnut}>
          <boxGeometry args={[0.04, 1.08, 1.48]} />
        </mesh>
        <mesh position={[-0.025, 0, 0]} rotation-y={-Math.PI / 2} material={m.art}>
          <planeGeometry args={[1.36, 0.96]} />
        </mesh>
      </group>

      <WindowWall foliage={foliage} />

      {/* Wall caps — give the cutaway its architectural thickness */}
      <mesh position={[0, H + 0.05, Z0 - 0.1]} material={m.slabEdge}>
        <boxGeometry args={[W + 0.4, 0.1, 0.2]} />
      </mesh>
      <mesh position={[X1 + 0.1, H + 0.05, 0]} material={m.slabEdge}>
        <boxGeometry args={[0.2, 0.1, D + 0.2]} />
      </mesh>
      <mesh position={[X0 - 0.1, H + 0.05, 0]} material={m.slabEdge}>
        <boxGeometry args={[0.2, 0.1, D + 0.2]} />
      </mesh>
    </group>
  );
}

function WindowWall({ foliage }: { foliage: string }) {
  const m = useMats();
  const plaster = m.plaster;
  const solidBack = WIN_Z0 - Z0; // wall between back corner and window
  const solidFront = D / 2 - WIN_Z1;
  const mullions = [WIN_Z0, -1.0, 0.4, WIN_Z1];

  return (
    <group>
      {/* Solid wall segments around the opening (facing into the room) */}
      <mesh
        position={[X0, H / 2, Z0 + solidBack / 2]}
        rotation-y={Math.PI / 2}
        castShadow
        receiveShadow
        material={plaster}
      >
        <planeGeometry args={[solidBack, H]} />
      </mesh>
      <mesh
        position={[X0, H / 2, WIN_Z1 + solidFront / 2]}
        rotation-y={Math.PI / 2}
        castShadow
        receiveShadow
        material={plaster}
      >
        <planeGeometry args={[solidFront, H]} />
      </mesh>
      <mesh
        position={[X0, WIN_H + (H - WIN_H) / 2, (WIN_Z0 + WIN_Z1) / 2]}
        rotation-y={Math.PI / 2}
        castShadow
        receiveShadow
        material={plaster}
      >
        <planeGeometry args={[WIN_Z1 - WIN_Z0, H - WIN_H]} />
      </mesh>

      {/* Bronze glazing frame */}
      {mullions.map((z) => (
        <mesh key={z} position={[X0, WIN_H / 2, z]} castShadow material={m.bronze}>
          <boxGeometry args={[0.08, WIN_H, 0.06]} />
        </mesh>
      ))}
      <mesh position={[X0, WIN_H, (WIN_Z0 + WIN_Z1) / 2]} castShadow material={m.bronze}>
        <boxGeometry args={[0.1, 0.08, WIN_Z1 - WIN_Z0]} />
      </mesh>
      <mesh position={[X0, 0.02, (WIN_Z0 + WIN_Z1) / 2]} material={m.bronze}>
        <boxGeometry args={[0.12, 0.04, WIN_Z1 - WIN_Z0]} />
      </mesh>
      <mesh position={[X0 - 0.02, WIN_H / 2, (WIN_Z0 + WIN_Z1) / 2]} rotation-y={Math.PI / 2} material={m.glass}>
        <planeGeometry args={[WIN_Z1 - WIN_Z0, WIN_H]} />
      </mesh>

      {/* Sheer linen drapes, gathered at the window edges */}
      {[WIN_Z0 + 0.35, WIN_Z1 - 0.35].map((z) => (
        <mesh
          key={z}
          position={[X0 + 0.18, WIN_H / 2 + 0.05, z]}
          rotation-y={Math.PI / 2}
          castShadow
          material={m.drape}
        >
          <planeGeometry args={[0.6, WIN_H - 0.1, 12, 1]} />
        </mesh>
      ))}

      <WindowView foliage={foliage} />
    </group>
  );
}

/**
 * View beyond the glazing: one plane just outside the window carrying a gradient sky and a
 * painted garden tree line. Sized and placed so it is only ever seen *through* the window —
 * nothing floats in the void around the cutaway. Colours are eased by the lighting rig.
 */
export const skyUniforms = {
  top: { value: new THREE.Color("#5f6e78") },
  bottom: { value: new THREE.Color("#a7b2b3") },
  foliage: { value: new THREE.Color("#1d241c") },
};

function WindowView({ foliage }: { foliage: string }) {
  const target = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    skyUniforms.foliage.value.lerp(target.set(foliage), 1 - Math.exp(-dt * 2.5));
  });
  // Spans the window plus margin, but stays inside the wall footprint (z −3 … +2.4) so it never
  // shows past the wall edges.
  const width = 5.4;
  return (
    <mesh position={[X0 - 0.4, (WIN_H - 0.4) / 2, (WIN_Z0 + WIN_Z1) / 2]} rotation-y={Math.PI / 2}>
      <planeGeometry args={[width, WIN_H + 0.4]} />
      <shaderMaterial
        uniforms={skyUniforms}
        toneMapped={false}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 bottom; uniform vec3 foliage; varying vec2 vUv;
          float n(float x){ return sin(x*6.1)*0.5 + sin(x*13.7+1.3)*0.25 + sin(x*29.3+2.1)*0.12; }
          void main(){
            vec3 sky = mix(bottom, top, smoothstep(0.25, 1.0, vUv.y));
            float ridge = 0.42 + n(vUv.x) * 0.08 + n(vUv.x*2.7+4.0) * 0.05;   // canopy line
            float near  = 0.22 + n(vUv.x*1.7+9.0) * 0.05;                       // shrubs
            float tree  = smoothstep(ridge + 0.012, ridge - 0.012, vUv.y);
            float shrub = smoothstep(near + 0.01, near - 0.01, vUv.y);
            vec3 c = mix(sky, foliage * 1.35, tree * 0.92);
            c = mix(c, foliage, shrub);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  );
}

export function CeilingLayer() {
  const m = useMats();
  const beams = Array.from({ length: 9 }, (_, i) => X0 + 0.35 + i * ((W - 0.7) / 8));
  return (
    <group>
      {beams.map((x) => (
        <mesh key={x} position={[x, H - 0.11, 0]} castShadow material={m.walnut}>
          <boxGeometry args={[0.14, 0.22, D]} />
        </mesh>
      ))}
      {/* Perimeter ring beam */}
      <mesh position={[0, H + 0.02, Z0 + 0.05]} castShadow material={m.walnut}>
        <boxGeometry args={[W, 0.18, 0.14]} />
      </mesh>
    </group>
  );
}

export const roomDims = { W, D, H, X0, X1, Z0, WIN_Z0, WIN_Z1, WIN_H };
