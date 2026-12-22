"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Motes, seeded, Studio, surface, Swarm, turned, useLoop, useParts, useStage, W } from "../kit";

// Strength: a loaded bar turning in the air. Its plates slide off and lock back on, and iron circles around it.
const PLATES = [
  { r: 1.32, w: 0.24, color: 0 },
  { r: 1.12, w: 0.2, color: 1 },
  { r: 0.86, w: 0.17, color: 2 },
] as const;
const BELLS = (() => {
  const r = seeded(13);
  return Array.from({ length: 6 }, (_, i) => ({ a: (i / 6) * Math.PI * 2, y: (r() - 0.5) * 2.4, x: r() * 6, z: r() * 6, k: r() > 0.5 ? 1 : -1 }));
})();

/** A bumper plate: raised rim, a groove, and a steel hub in the middle. */
function plate(r: number, w: number) {
  const h = w / 2;
  const g = turned([[0.3, h * 0.7], [0.36, h * 0.72], [0.4, h * 0.55], [r * 0.62, h * 0.55], [r * 0.7, h * 0.62], [r * 0.74, h * 0.98], [r * 0.95, h], [r, h * 0.72], [r, -h * 0.72], [r * 0.95, -h], [r * 0.74, -h * 0.98], [r * 0.7, -h * 0.62], [r * 0.62, -h * 0.55], [0.4, -h * 0.55], [0.36, -h * 0.72], [0.3, -h * 0.7]], 160, 200);
  g.rotateZ(Math.PI / 2);
  return g;
}

export default function Gyms() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const bar = useRef<THREE.Group>(null!);
  const roll = useRef<THREE.Group>(null!);
  const plates = useRef<(THREE.Group | null)[]>([]);
  const parts = useParts(() => ({
    plates: PLATES.map((p) => plate(p.r, p.w)),
    rings: PLATES.map((p) => new THREE.TorusGeometry(p.r * 0.845, 0.028, 12, 160).rotateY(Math.PI / 2)),
    hub: turned([[0.12, 0.14], [0.27, 0.14], [0.31, 0.1], [0.31, -0.1], [0.27, -0.14], [0.12, -0.14]], 80, 60).rotateZ(Math.PI / 2),
    collar: turned([[0.11, 0.14], [0.2, 0.14], [0.23, 0.1], [0.23, -0.1], [0.2, -0.14], [0.11, -0.14]], 60, 40).rotateZ(Math.PI / 2),
    ball: turned([[0.001, 0.46], [0.26, 0.4], [0.5, 0.16], [0.54, -0.08], [0.42, -0.36], [0.3, -0.46], [0.001, -0.46]], 96, 70),
    grip: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.27, 0.3, 0),
        new THREE.Vector3(-0.35, 0.62, 0),
        new THREE.Vector3(-0.22, 0.86, 0),
        new THREE.Vector3(0.22, 0.86, 0),
        new THREE.Vector3(0.35, 0.62, 0),
        new THREE.Vector3(0.27, 0.3, 0),
      ]),
      80,
      0.082,
      20,
    ),
    head: new THREE.CylinderGeometry(0.36, 0.36, 0.44, 6).rotateZ(Math.PI / 2),
    handle: new THREE.CapsuleGeometry(0.085, 0.56, 10, 24).rotateZ(Math.PI / 2),
    chrome: surface({ color: "#e8ecf2", metalness: 1, roughness: 0.1, grain: 60, patches: 0.08 }),
    knurl: surface({ color: "#b9c0ca", metalness: 1, roughness: 0.38, grain: 34, relief: 1.6 }),
    rubber: surface({ color: dark ? "#3a3d45" : "#26282e", roughness: 0.62, grain: 22, relief: 0.8, patches: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    // The colours lifters know from competition plates.
    bumpers: ["#d81e2c", "#1f4fe0", "#f5c518"].map((c) => surface({ color: c, roughness: 0.42, grain: 18, relief: 0.35, patches: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.22 })),
    paint: ["#f4f6f9", "#f4f6f9", "#23252b"].map((c) => surface({ color: c, roughness: 0.3, grain: 6, clearcoat: 1, clearcoatRoughness: 0.08 })),
  }));
  useLoop((t, open) => {
    bar.current.rotation.set(0.16 + Math.sin(W * t) * 0.07, 0.5 + W * t, 0.2 + Math.sin(W * t * 2) * 0.05);
    bar.current.position.y = Math.sin(W * t * 2) * 0.08;
    roll.current.rotation.x = W * t * 2;
    // One after another the plates leave the bar and come back, the outer ones first.
    PLATES.forEach((_, i) => {
      for (const side of [0, 1]) {
        const g = plates.current[i * 2 + side];
        if (!g) return;
        const wave = Math.max(0, Math.sin(W * t * 2 - i * 0.5 - side * 0.9)) ** 2;
        const travel = (0.16 * wave + open * (0.42 + i * 0.38)) * (i + 0.6);
        g.position.x = (side ? 1 : -1) * (1.62 + i * 0.27 + travel);
        g.rotation.x = (side ? 1 : -1) * travel * 2.2;
      }
    });
  });
  const kettlebell = (i: number) => (
    <>
      <mesh geometry={parts.ball} material={parts.bumpers[(i / 2) % 3]} castShadow receiveShadow />
      <mesh geometry={parts.grip} material={parts.chrome} castShadow />
    </>
  );
  const dumbbell = (i: number) => (
    <>
      <mesh geometry={parts.handle} material={parts.knurl} castShadow />
      {[-0.46, 0.46].map((x) => (
        <group key={x} position-x={x}>
          <mesh geometry={parts.head} material={parts.bumpers[i % 3]} castShadow receiveShadow />
          <mesh rotation-y={Math.PI / 2} position-x={Math.sign(x) * 0.222} material={parts.paint[i % 3]}>
            <ringGeometry args={[0.13, 0.19, 48]} />
          </mesh>
        </group>
      ))}
    </>
  );
  const orbit = useRef<(THREE.Group | null)[]>([]);
  useLoop((t, open) => {
    BELLS.forEach((b, i) => {
      const g = orbit.current[i];
      if (!g) return;
      const a = b.a - W * t;
      const r = 2.75 + open * 0.35;
      g.position.set(Math.cos(a) * r, b.y + Math.sin(W * t * 2 + b.x) * 0.18, Math.sin(a) * r);
      g.rotation.set(b.x + b.k * W * t, b.z, b.z + W * t);
    });
  });
  return (
    <Studio colors={["#d9ff5a", "#7fb4ff"]} sunAt={[-3, 6, 5]} sun={3.8} fill={2} floor={-2.2}>
      <group ref={bar}>
        <group ref={roll}>
          <mesh material={parts.knurl} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 2.9, 40]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh material={parts.chrome} rotation-z={Math.PI / 2} position-x={s * 2.35} castShadow>
                <cylinderGeometry args={[0.118, 0.118, 1.9, 48]} />
              </mesh>
              <mesh geometry={parts.collar} material={parts.chrome} position-x={s * 1.42} castShadow />
              <mesh geometry={parts.collar} material={parts.paint[0]} position-x={s * 3.2} scale={[0.6, 0.85, 0.85]} castShadow />
            </group>
          ))}
          {PLATES.flatMap((p, i) =>
            [0, 1].map((side) => (
              <group
                key={`${i}${side}`}
                ref={(g) => {
                  plates.current[i * 2 + side] = g;
                }}
              >
                <mesh geometry={parts.plates[i]} material={parts.bumpers[i]} castShadow receiveShadow />
                <mesh geometry={parts.hub} material={parts.chrome} scale={[p.w / 0.24, 1, 1]} castShadow />
                {[-1, 1].map((f) => (
                  <mesh key={f} geometry={parts.rings[i]} material={parts.paint[p.color]} position-x={(f * p.w) / 2 - f * 0.012} />
                ))}
                <Swarm
                  count={5}
                  geometry={boltShape}
                  material={parts.chrome}
                  shadow={false}
                  place={(o, n) => {
                    const a = (n / 5) * Math.PI * 2;
                    const s = side ? 1 : -1;
                    o.position.set(s * p.w * 0.3, Math.cos(a) * p.r * 0.5, Math.sin(a) * p.r * 0.5);
                    o.rotation.set(0, 0, Math.PI / 2);
                    o.scale.setScalar(p.r * 0.75);
                  }}
                />
              </group>
            )),
          )}
        </group>
      </group>
      {BELLS.map((_, i) => (
        <group
          key={i}
          scale={0.62}
          ref={(g) => {
            orbit.current[i] = g;
          }}
        >
          {i % 2 ? dumbbell(i) : kettlebell(i)}
        </group>
      ))}
      <Motes count={200} color={dark ? "#ffffff" : "#7b7f88"} size={0.04} area={[7, 5, 4]} sway={0.6} opacity={0.6} />
    </Studio>
  );
}

const boltShape = new RoundedBoxGeometry(0.09, 0.05, 0.09, 3, 0.02);
