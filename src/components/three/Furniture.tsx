"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useMats } from "./materials";

/** Shared practical-light level (0 → off). Written by the lighting rig, read by each fixture. */
export const glow = { level: 0.5 };

function PracticalLight({ base, ...props }: { base: number } & ThreeElements["pointLight"]) {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (ref.current) ref.current.intensity = base * glow.level;
  });
  return <pointLight ref={ref} color="#ffc27a" decay={2} {...props} />;
}

// ------------------------------------------------------------------ Sofa
export function Sofa({ color, reduced }: { color: string; reduced: boolean }) {
  const m = useMats();
  const target = useMemo(() => new THREE.Color(color), [color]);
  useFrame((_, dt) => {
    if (reduced) m.sofa.color.copy(target);
    else m.sofa.color.lerp(target, 1 - Math.exp(-dt * 4));
  });

  const L = 2.9;
  return (
    <group position={[0.1, 0, -1.5]}>
      {/* plinth (recessed, dark) */}
      <mesh position={[0, 0.04, 0]} material={m.stoneDark}>
        <boxGeometry args={[L - 0.2, 0.08, 0.86]} />
      </mesh>
      <RoundedBox
        args={[L, 0.26, 1.02]}
        radius={0.06}
        smoothness={3}
        position={[0, 0.21, 0]}
        castShadow
        receiveShadow
        material={m.sofa}
      />
      {/* seat cushions */}
      {[-L / 4 - 0.005, L / 4 + 0.005].map((x) => (
        <RoundedBox
          key={x}
          args={[L / 2 - 0.25, 0.17, 0.82]}
          radius={0.07}
          smoothness={4}
          position={[x, 0.42, 0.08]}
          castShadow
          receiveShadow
          material={m.sofa}
        />
      ))}
      {/* back */}
      <RoundedBox
        args={[L, 0.46, 0.26]}
        radius={0.1}
        smoothness={4}
        position={[0, 0.56, -0.38]}
        castShadow
        receiveShadow
        material={m.sofa}
      />
      {/* rounded arms */}
      {[-L / 2 + 0.12, L / 2 - 0.12].map((x) => (
        <RoundedBox
          key={x}
          args={[0.26, 0.5, 1.02]}
          radius={0.11}
          smoothness={4}
          position={[x, 0.4, 0]}
          castShadow
          receiveShadow
          material={m.sofa}
        />
      ))}
      {/* scatter cushions */}
      <RoundedBox
        args={[0.48, 0.44, 0.14]}
        radius={0.06}
        smoothness={3}
        position={[-0.95, 0.68, -0.2]}
        rotation={[-0.25, 0.25, 0.05]}
        castShadow
        material={m.cushionOlive}
      />
      <RoundedBox
        args={[0.44, 0.4, 0.13]}
        radius={0.06}
        smoothness={3}
        position={[-0.5, 0.66, -0.22]}
        rotation={[-0.22, 0.05, -0.04]}
        castShadow
        material={m.cushionSand}
      />
      <RoundedBox
        args={[0.46, 0.42, 0.14]}
        radius={0.06}
        smoothness={3}
        position={[0.98, 0.67, -0.2]}
        rotation={[-0.25, -0.3, -0.05]}
        castShadow
        material={m.cushionSand}
      />
      {/* draped throw over the right arm */}
      <mesh position={[1.28, 0.58, 0.18]} rotation={[0, 0, -0.35]} castShadow material={m.drape}>
        <boxGeometry args={[0.36, 0.02, 0.7]} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ Armchair
export function Armchair() {
  const m = useMats();
  return (
    <group position={[-1.8, 0, 1.05]} rotation-y={2.35}>
      <RoundedBox
        args={[0.86, 0.36, 0.82]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.24, 0]}
        castShadow
        receiveShadow
        material={m.armchair}
      />
      <RoundedBox
        args={[0.86, 0.52, 0.2]}
        radius={0.1}
        smoothness={4}
        position={[0, 0.58, -0.33]}
        rotation-x={-0.12}
        castShadow
        material={m.armchair}
      />
      {[-0.4, 0.4].map((x) => (
        <RoundedBox
          key={x}
          args={[0.14, 0.38, 0.78]}
          radius={0.06}
          smoothness={3}
          position={[x, 0.48, 0]}
          castShadow
          material={m.armchair}
        />
      ))}
      {/* walnut legs */}
      {[
        [-0.34, -0.3],
        [0.34, -0.3],
        [-0.34, 0.3],
        [0.34, 0.3],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.03, z]} material={m.walnut}>
          <cylinderGeometry args={[0.025, 0.02, 0.06, 10]} />
        </mesh>
      ))}
    </group>
  );
}

// ------------------------------------------------------------------ Coffee table + objects
export function CoffeeTable() {
  const m = useMats();
  const vase = useMemo(() => {
    const pts = [
      [0.0, 0],
      [0.09, 0.0],
      [0.13, 0.08],
      [0.14, 0.18],
      [0.1, 0.3],
      [0.05, 0.36],
      [0.055, 0.4],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  return (
    <group position={[0.15, 0, 0.5]}>
      {/* brass drum */}
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow material={m.brass}>
        <cylinderGeometry args={[0.5, 0.5, 0.32, 64, 1, true]} />
      </mesh>
      {/* travertine top */}
      <mesh position={[0, 0.355, 0]} castShadow receiveShadow material={m.travertineSolid}>
        <cylinderGeometry args={[0.56, 0.56, 0.05, 64]} />
      </mesh>
      {/* clay vase with dried pampas */}
      <group position={[0.18, 0.38, -0.08]}>
        <mesh geometry={vase} castShadow material={m.clay} />
        {[
          [0.05, 0.25],
          [-0.12, -0.2],
          [0.16, 0.1],
          [-0.04, -0.05],
        ].map(([rz, rx], i) => (
          <group key={i} position={[0, 0.38, 0]} rotation={[rx, i * 1.3, rz]}>
            <mesh position={[0, 0.3, 0]} material={m.pampas}>
              <cylinderGeometry args={[0.004, 0.004, 0.6, 5]} />
            </mesh>
            <mesh position={[0, 0.62, 0]} scale={[0.045, 0.16, 0.045]} material={m.pampas}>
              <sphereGeometry args={[1, 10, 10]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* books */}
      <mesh position={[-0.2, 0.395, 0.1]} rotation-y={0.3} castShadow material={m.booksLight}>
        <boxGeometry args={[0.32, 0.03, 0.24]} />
      </mesh>
      <mesh position={[-0.2, 0.42, 0.1]} rotation-y={0.45} castShadow material={m.books}>
        <boxGeometry args={[0.28, 0.025, 0.21]} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ Side table + lamp
export function SideTableLamp() {
  const m = useMats();
  return (
    <group position={[1.95, 0, -1.55]}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={m.walnut}>
        <cylinderGeometry args={[0.24, 0.24, 0.5, 40]} />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow material={m.brass}>
        <cylinderGeometry args={[0.012, 0.05, 0.16, 16]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} material={m.shade}>
        <cylinderGeometry args={[0.11, 0.17, 0.2, 32, 1, true]} />
      </mesh>
      <PracticalLight base={1.6} position={[0, 0.72, 0]} distance={4.5} />
    </group>
  );
}

// ------------------------------------------------------------------ Floor lamp (reading corner)
export function FloorLamp() {
  const m = useMats();
  return (
    <group position={[-2.75, 0, 1.75]}>
      <mesh position={[0, 0.015, 0]} material={m.brass}>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 32]} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow material={m.brass}>
        <cylinderGeometry args={[0.012, 0.012, 1.5, 10]} />
      </mesh>
      <mesh position={[0, 1.52, 0]} material={m.shade}>
        <sphereGeometry args={[0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <PracticalLight base={1.4} position={[0, 1.42, 0]} distance={4} />
    </group>
  );
}

// ------------------------------------------------------------------ Console under the artwork
export function Console() {
  const m = useMats();
  return (
    <group position={[3.22, 0, -0.5]}>
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow material={m.walnut}>
        <boxGeometry args={[0.42, 0.72, 1.9]} />
      </mesh>
      <mesh position={[0, 0.79, 0.45]} castShadow material={m.stoneDark}>
        <cylinderGeometry args={[0.13, 0.07, 0.12, 32]} />
      </mesh>
      <mesh position={[0, 0.8, -0.5]} castShadow material={m.booksLight}>
        <boxGeometry args={[0.26, 0.14, 0.2]} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ Pendant (brass sputnik)
export function Pendant() {
  const m = useMats();
  const arms = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2);
  return (
    <group position={[0.15, 0, 0.5]}>
      <mesh position={[0, 2.82, 0]} material={m.brass}>
        <cylinderGeometry args={[0.008, 0.008, 0.64, 8]} />
      </mesh>
      <mesh position={[0, 2.48, 0]} material={m.brass}>
        <sphereGeometry args={[0.05, 20, 16]} />
      </mesh>
      {arms.map((a, i) => {
        const reach = 0.5 + (i % 2) * 0.12;
        const drop = i % 2 ? -0.08 : 0.04;
        return (
          <group key={a} position={[0, 2.48, 0]} rotation-y={a}>
            <mesh position={[reach / 2, drop / 2, 0]} rotation-z={Math.atan2(drop, reach)} material={m.brass}>
              <boxGeometry args={[reach, 0.012, 0.012]} />
            </mesh>
            <group position={[reach, drop, 0]}>
              <mesh position={[0, 0.02, 0]} material={m.brass}>
                <coneGeometry args={[0.1, 0.07, 28, 1, true]} />
              </mesh>
              <mesh position={[0, -0.02, 0]} material={m.bulb}>
                <sphereGeometry args={[0.035, 16, 12]} />
              </mesh>
            </group>
          </group>
        );
      })}
      <PracticalLight base={3.2} position={[0, 2.35, 0]} distance={7} castShadow={false} />
    </group>
  );
}

// ------------------------------------------------------------------ Plants
function useInstances(count: number, fill: (i: number, o: THREE.Object3D) => void) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      fill(i, o);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, fill]);
  return ref;
}

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

export function OliveTree({ reduced }: { reduced: boolean }) {
  const m = useMats();
  const sway = useRef<THREE.Group>(null);
  const clusters: [number, number, number][] = [
    [0, 2.15, 0],
    [0.35, 1.85, 0.2],
    [-0.3, 1.9, -0.15],
    [0.1, 2.45, -0.1],
  ];
  const COUNT = 520;
  const fill = useMemo(
    () => (i: number, o: THREE.Object3D) => {
      const c = clusters[i % clusters.length];
      const r = 0.42 * Math.cbrt(seeded(i + 1));
      const th = seeded(i + 2) * Math.PI * 2;
      const ph = Math.acos(2 * seeded(i + 3) - 1);
      o.position.set(
        c[0] + r * Math.sin(ph) * Math.cos(th),
        c[1] + r * Math.cos(ph) * 0.7,
        c[2] + r * Math.sin(ph) * Math.sin(th),
      );
      o.rotation.set(seeded(i + 4) * 3, seeded(i + 5) * 3, seeded(i + 6) * 3);
      o.scale.set(0.025, 0.09, 0.012);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const leaves = useInstances(COUNT, fill);

  useFrame(({ clock }) => {
    if (!sway.current || reduced) return;
    const t = clock.elapsedTime;
    sway.current.rotation.z = Math.sin(t * 0.6) * 0.012;
    sway.current.rotation.x = Math.sin(t * 0.45 + 1) * 0.01;
  });

  return (
    <group position={[-2.75, 0, -2.4]}>
      <mesh position={[0, 0.27, 0]} castShadow receiveShadow material={m.clay}>
        <cylinderGeometry args={[0.32, 0.26, 0.54, 40]} />
      </mesh>
      <group ref={sway}>
        {[
          [0, 0.95, 0, 0.05, 0.85, 0.06],
          [0.12, 1.55, 0.05, 0.035, 0.6, -0.35],
          [-0.1, 1.6, -0.05, 0.03, 0.55, 0.4],
        ].map(([x, y, z, r, h, rz], i) => (
          <mesh key={i} position={[x, y, z]} rotation-z={rz} castShadow material={m.bark}>
            <cylinderGeometry args={[r * 0.7, r, h, 10]} />
          </mesh>
        ))}
        <instancedMesh ref={leaves} args={[undefined, undefined, COUNT]} castShadow material={m.foliage}>
          <sphereGeometry args={[1, 6, 6]} />
        </instancedMesh>
      </group>
    </group>
  );
}

export function SnakePlant() {
  const m = useMats();
  const COUNT = 22;
  const fill = useMemo(
    () => (i: number, o: THREE.Object3D) => {
      const a = seeded(i + 11) * Math.PI * 2;
      const r = 0.05 + seeded(i + 12) * 0.12;
      const h = 0.7 + seeded(i + 13) * 0.6;
      o.position.set(Math.cos(a) * r, 0.5 + h / 2, Math.sin(a) * r);
      o.rotation.set((seeded(i + 14) - 0.5) * 0.3, a, (seeded(i + 15) - 0.5) * 0.3);
      o.scale.set(0.05, h, 0.008);
    },
    [],
  );
  const blades = useInstances(COUNT, fill);
  return (
    <group position={[2.85, 0, -2.45]}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={m.stoneDark}>
        <cylinderGeometry args={[0.24, 0.2, 0.5, 36]} />
      </mesh>
      <instancedMesh ref={blades} args={[undefined, undefined, COUNT]} castShadow material={m.leafDark}>
        <coneGeometry args={[1, 1, 4]} />
      </instancedMesh>
    </group>
  );
}
