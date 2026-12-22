"use client";

import { useRef } from "react";
import * as THREE from "three";
import { lumpy, Motes, noise, seeded, Studio, surface, Swarm, useFlow, useLoop, useParts, useStage, W } from "../kit";

// A small resort on its own island: the pool moves, the palms sway, and a moon (a sun on the light theme) goes round it.
const PALMS = [
  { at: [-2.35, 0, 1.05], h: 2.1, lean: 0.35, turn: 0.4 },
  { at: [-2.0, 0, -1.5], h: 2.6, lean: -0.25, turn: 2 },
  { at: [2.55, 0, -0.6], h: 2.35, lean: 0.3, turn: 3.6 },
  { at: [2.3, 0, 1.55], h: 1.6, lean: -0.35, turn: 5 },
] as const;
const LEAVES = 11;

function island() {
  const g = new THREE.CylinderGeometry(3.45, 2.2, 0.9, 140, 14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const low = THREE.MathUtils.smoothstep(-y, -0.3, 0.45);
    const n = noise(x * 1.1, y * 1.5, z * 1.1) * 0.55 * low + noise(x * 3, y * 3, z * 3) * 0.14 * low;
    const k = 1 + n * 0.35;
    p.setXYZ(i, x * k, y - low * Math.abs(noise(x * 1.4, 3, z * 1.4)) * 1.3, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** One palm leaf: a long blade, folded along its rib, cut into strips and bent down by its weight. */
function palmLeaf() {
  const g = new THREE.PlaneGeometry(1.5, 0.52, 60, 8).translate(0.75, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const k = x / 1.5;
    const side = p.getY(i) / 0.26;
    const wide = Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.06)) ** 0.7 * 0.26;
    const cut = 1 - 0.42 * Math.abs(side) * (0.5 + 0.5 * Math.sin(x * 64));
    p.setXYZ(i, x * (1 - 0.1 * k), 0.24 * k - 0.62 * k * k - Math.abs(side) * 0.09, side * wide * cut + side * 0.012);
  }
  g.computeVertexNormals();
  return g;
}

function trunk(h: number, lean: number) {
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.35, h * 0.35, 0), new THREE.Vector3(lean * 0.8, h * 0.7, 0), new THREE.Vector3(lean * 1.5, h, 0)]);
  const g = new THREE.TubeGeometry(curve, 70, 0.075, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const c = curve.getPoint(THREE.MathUtils.clamp(y / h, 0, 1));
    const k = (1.35 - (y / h) * 0.6) * (1 + 0.13 * Math.abs(Math.sin(y * 17)));
    p.setX(i, c.x + (p.getX(i) - c.x) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

const LAMPS = (() => {
  const r = seeded(3);
  return Array.from({ length: 16 }, (_, i) => ({ x: -1.62 + (i % 8) * 0.47, z: i < 8 ? 1.72 : -0.02, f: r() * 6 }));
})();

export default function Hotels() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const isle = useRef<THREE.Group>(null!);
  const sky = useRef<THREE.Group>(null!);
  const crowns = useRef<(THREE.Group | null)[]>([]);
  const parts = useParts(() => ({
    island: island(),
    leaf: palmLeaf(),
    trunks: PALMS.map((p) => trunk(p.h, p.lean)),
    bush: lumpy(new THREE.IcosahedronGeometry(0.24, 5), 0.12, 5, 2),
    lamp: new THREE.SphereGeometry(0.035, 16, 12),
    moon: lumpy(new THREE.IcosahedronGeometry(0.42, 12), 0.012, 4, 9),
    sand: surface({ color: "#e6c790", roughness: 0.95, grain: 5, relief: 0.9, tint: "#7f5c38", tintAmount: 0.7, tintRange: [0.45, 0.85] }),
    stone: surface({ color: "#efe9df", roughness: 0.7, grain: 9, relief: 0.35, tint: "#c8bda9", tintAmount: 0.5 }),
    deck: surface({ color: "#8a5a34", roughness: 0.6, grain: 5, relief: 0.6, tint: "#4a2a14", tintAmount: 0.7, clearcoat: 0.3 }),
    wall: surface({ color: "#fbf8f2", roughness: 0.8, grain: 14, relief: 0.2 }),
    window: new THREE.MeshPhysicalMaterial({ color: dark ? "#ffcf8a" : "#8fc3d8", roughness: 0.08, metalness: 0.1, clearcoat: 1, emissive: new THREE.Color("#ffb45c"), emissiveIntensity: dark ? 1.15 : 0.12 }),
    water: surface({ color: "#17a7bd", roughness: 0.05, grain: 3.4, relief: 0.75, tint: "#a5f3f0", tintAmount: 0.75, tintRange: [0.56, 0.74], flow: 0.55, clearcoat: 1, clearcoatRoughness: 0.02, emissive: new THREE.Color("#0bb7cc"), emissiveIntensity: dark ? 0.4 : 0.05 }),
    bark: surface({ color: "#8b6a48", roughness: 0.9, grain: 9, relief: 1, tint: "#4b3520", tintAmount: 0.6 }),
    green: surface({ color: "#4c9a3a", roughness: 0.48, grain: 6, tint: "#1d5a26", tintAmount: 0.7, side: THREE.DoubleSide, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
    cloth: surface({ color: "#fff7ea", roughness: 0.8, grain: 20, relief: 0.2 }),
    coral: surface({ color: "#ff7a59", roughness: 0.7, grain: 14, side: THREE.DoubleSide }),
    light: new THREE.MeshBasicMaterial({ color: "#ffd591" }),
    orb: dark
      ? surface({ color: "#fdf6e3", roughness: 0.8, grain: 6, tint: "#b9b1a0", tintAmount: 0.6, emissive: new THREE.Color("#fff3d6"), emissiveIntensity: 0.55 })
      : surface({ color: "#ffd166", roughness: 0.7, grain: 4, emissive: new THREE.Color("#ffb703"), emissiveIntensity: 0.8 }),
  }));
  useFlow(parts.water);
  useLoop((t, open) => {
    isle.current.rotation.y = W * t;
    isle.current.position.y = -0.75 + Math.sin(W * t * 2) * 0.05;
    sky.current.rotation.y = -W * t;
    sky.current.rotation.z = 0.35 + open * 0.1;
    crowns.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.x = Math.sin(W * t * 3 + i * 1.7) * 0.07;
      g.rotation.z = Math.sin(W * t * 2 + i) * 0.08;
    });
  });
  const box = (args: [number, number, number], at: [number, number, number], mat: THREE.Material, key?: string) => (
    <mesh key={key} position={at} material={mat} castShadow receiveShadow>
      <boxGeometry args={args} />
    </mesh>
  );
  return (
    <Studio colors={dark ? ["#6fa8ff", "#ffb26b"] : ["#bfe6ff", "#ffe0b0"]} sunAt={[4, 6, 4]} sun={dark ? 0.75 : 3} fill={dark ? 0.42 : 1} sunColor={dark ? "#bcd2ff" : "#fff1d6"} floor={null}>
      <group ref={isle}>
        <mesh geometry={parts.island} material={parts.sand} position-y={-0.45} castShadow receiveShadow />
        {/* Terrace and pool */}
        {box([4.5, 0.1, 2.05], [0.15, 0.03, 0.82], parts.stone)}
        <mesh position={[0.15, 0.092, 0.85]} rotation-x={-Math.PI / 2} material={parts.water} receiveShadow>
          <planeGeometry args={[3.7, 1.25, 1, 1]} />
        </mesh>
        {[0.2, 1.5].map((z) => box([3.86, 0.06, 0.08], [0.15, 0.11, z], parts.stone, `e${z}`))}
        {[-1.74, 2.04].map((x) => box([0.08, 0.06, 1.38], [x, 0.11, 0.85], parts.stone, `w${x}`))}
        {/* The villa: two floors set apart, glass to the pool */}
        {box([3.5, 0.92, 1.35], [0.1, 0.5, -0.95], parts.wall)}
        {box([3.8, 0.09, 1.75], [0.1, 1.0, -0.85], parts.deck)}
        {box([2.1, 0.8, 1.2], [0.75, 1.45, -1.0], parts.wall)}
        {box([2.45, 0.08, 1.6], [0.75, 1.89, -0.92], parts.deck)}
        {[-1.2, -0.42, 0.36, 1.14].map((x) => box([0.68, 0.66, 0.03], [x + 0.13, 0.46, -0.268], parts.window, `g${x}`))}
        {[0.1, 0.75, 1.4].map((x) => box([0.55, 0.56, 0.03], [x, 1.42, -0.392], parts.window, `u${x}`))}
        {[-1.55, 1.85].map((x) => box([0.06, 0.96, 0.06], [x, 0.52, -0.05], parts.deck, `p${x}`))}
        {/* Loungers and parasols by the water */}
        {[-1.05, 0.15, 1.35].map((x) => (
          <group key={x} position={[x, 0.08, 1.98]}>
            {box([0.3, 0.05, 0.56], [0, 0.12, 0], parts.cloth)}
            <mesh position={[0, 0.2, -0.26]} rotation-x={-0.7} material={parts.cloth} castShadow>
              <boxGeometry args={[0.3, 0.05, 0.28]} />
            </mesh>
            <mesh position={[0.3, 0.45, 0]} material={parts.stone} castShadow>
              <cylinderGeometry args={[0.013, 0.013, 0.9, 10]} />
            </mesh>
            <mesh position={[0.3, 0.9, 0]} material={parts.coral} castShadow>
              <coneGeometry args={[0.42, 0.2, 12, 1, true]} />
            </mesh>
          </group>
        ))}
        {PALMS.map((p, i) => (
          <group key={i} position={[p.at[0], -0.02, p.at[2]]} rotation-y={p.turn}>
            <mesh geometry={parts.trunks[i]} material={parts.bark} castShadow receiveShadow />
            <group
              position={[p.lean * 1.5, p.h, 0]}
              ref={(g) => {
                crowns.current[i] = g;
              }}
            >
              {Array.from({ length: LEAVES }, (_, n) => (
                <mesh key={n} geometry={parts.leaf} material={parts.green} rotation={[0, (n / LEAVES) * Math.PI * 2, (n % 3) * 0.17 - 0.06]} scale={0.78 + (n % 4) * 0.07} castShadow />
              ))}
            </group>
          </group>
        ))}
        {[[-1.75, -0.35], [2.05, -0.95], [-2.6, 0.1], [2.75, 0.55], [-1.1, 2.55], [1.9, 2.35]].map(([x, z], i) => (
          <mesh key={i} geometry={parts.bush} material={parts.green} position={[x, 0.08, z]} scale={0.8 + (i % 3) * 0.3} rotation-y={i} castShadow receiveShadow />
        ))}
        {dark && (
          <Swarm
            count={LAMPS.length}
            geometry={parts.lamp}
            material={parts.light}
            shadow={false}
            place={(o, i, t) => {
              o.position.set(LAMPS[i].x, 0.16, LAMPS[i].z);
              o.scale.setScalar(1 + 0.25 * Math.sin(W * t * 4 + LAMPS[i].f));
            }}
          />
        )}
        <pointLight position={[0.2, 0.75, 0.4]} color="#ffb45c" intensity={dark ? 7 : 0} distance={4.5} />
        <pointLight position={[0.15, 0.3, 0.9]} color="#3fe0ee" intensity={dark ? 5 : 0} distance={3.6} />
      </group>
      <group ref={sky}>
        <mesh geometry={parts.moon} material={parts.orb} position={[3.5, 1.9, 0]} />
        {!dark && <pointLight position={[3.5, 1.9, 0]} color="#ffd166" intensity={6} distance={7} />}
      </group>
      <Motes count={130} color={dark ? "#ffe2a8" : "#d49a4a"} size={0.03} area={[7.5, 4, 6]} center={[0, 0.7, 0]} opacity={0.8} glow={dark} />
    </Studio>
  );
}
