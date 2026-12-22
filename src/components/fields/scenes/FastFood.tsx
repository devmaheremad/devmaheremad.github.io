"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { lumpy, Motes, noise, pulse, seeded, Steam, Studio, surface, Swarm, turned, useLoop, useParts, useStage, W } from "../kit";

// The burger: every layer floats, turns its own way, comes apart and closes again.
const GOLD = "#c9772a";
const SEEDS = (() => {
  const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const n = 170;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / n) * 0.62;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    // On the dome of the bun: an ellipsoid 1.42 wide and 0.86 high.
    const p = new THREE.Vector3(dir.x * 1.425, dir.y * 0.865, dir.z * 1.425);
    const normal = new THREE.Vector3(dir.x / 1.42, dir.y / 0.86, dir.z / 1.42).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(up, normal);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(up, i * 1.9));
    out.push({ p, q });
  }
  return out;
})();
const FRIES = (() => {
  const r = seeded(9);
  return Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2, r: 2.35 + r() * 0.75, y: (r() - 0.5) * 2.2, s: 0.75 + r() * 0.5, t: r() * 6, k: r() > 0.5 ? 1 : -1 }));
})();

function lettuce(seed: number) {
  const g = new THREE.RingGeometry(0.05, 1.62, 220, 26);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const edge = THREE.MathUtils.smoothstep(r, 0.85, 1.62);
    const frill = Math.sin(a * 13 + seed) * 0.12 + Math.sin(a * 31 + seed * 2) * 0.07 + noise(x * 2.4, seed, z * 2.4) * 0.16;
    const k = 1 + edge * 0.07 * Math.sin(a * 7 + seed);
    p.setXYZ(i, x * k, frill * edge - edge * 0.13, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function cheese() {
  const g = new RoundedBoxGeometry(2.34, 0.075, 2.34, 6, 0.035);
  const fine = new THREE.BoxGeometry(2.34, 0.075, 2.34, 60, 1, 60);
  g.dispose();
  const p = fine.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const r = Math.max(0, Math.hypot(x, z) - 1.12);
    p.setY(i, p.getY(i) - r * r * 1.5 - r * 0.18 + noise(x * 2, 1, z * 2) * 0.02);
  }
  fine.computeVertexNormals();
  return fine;
}

// Height of each layer closed, and how far it travels when the burger opens.
const LAYERS = [
  { id: "heel", y: -0.98, up: -0.75, turn: 1 },
  { id: "leaf", y: -0.66, up: -0.48, turn: -1 },
  { id: "patty", y: -0.42, up: -0.2, turn: 1 },
  { id: "cheese", y: -0.17, up: 0.06, turn: 1 },
  { id: "tomato", y: -0.04, up: 0.34, turn: -1 },
  { id: "onion", y: 0.1, up: 0.62, turn: 1 },
  { id: "leaf2", y: 0.22, up: 0.86, turn: -1 },
  { id: "crown", y: 0.24, up: 1.2, turn: 1 },
] as const;

export default function FastFood() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const root = useRef<THREE.Group>(null!);
  const layers = useRef<(THREE.Group | null)[]>([]);
  const parts = useParts(() => ({
    crown: lumpy(turned([[0.001, 0.86], [0.55, 0.8], [1.05, 0.58], [1.36, 0.24], [1.4, 0.05], [1.28, -0.03], [0.6, -0.02], [0.001, -0.02]], 128, 90), 0.035, 1.7, 3),
    heel: lumpy(turned([[0.001, 0.17], [1.1, 0.17], [1.34, 0.13], [1.41, -0.02], [1.3, -0.17], [1, -0.2], [0.001, -0.2]], 128, 80), 0.03, 1.8, 8),
    patty: lumpy(turned([[0.001, 0.17], [1.1, 0.165], [1.4, 0.08], [1.43, -0.04], [1.3, -0.16], [0.9, -0.18], [0.001, -0.18]], 160, 100), 0.13, 4.4, 5),
    leaf: [lettuce(1), lettuce(5)],
    cheese: cheese(),
    tomato: turned([[0.001, 0.06], [0.58, 0.06], [0.68, 0.045], [0.7, 0], [0.68, -0.045], [0.58, -0.06], [0.001, -0.06]], 80, 50),
    ring: [0.62, 0.48, 0.34].map((r) => new THREE.TorusGeometry(r, 0.045, 14, 80)),
    seed: new THREE.SphereGeometry(1, 14, 10),
    fry: new RoundedBoxGeometry(0.15, 1.05, 0.15, 4, 0.03),
    bread: surface({ color: GOLD, roughness: 0.42, grain: 2.6, relief: 0.35, tint: "#7c3710", tintAmount: 0.75, tintRange: [0.4, 0.75], clearcoat: 0.65, clearcoatRoughness: 0.28 }),
    crumb: surface({ color: "#e9c48a", roughness: 0.75, grain: 7, relief: 1.1, tint: "#b9763a", tintAmount: 0.6 }),
    beef: surface({ color: "#6d3017", roughness: 0.58, grain: 5.4, relief: 2.4, tint: "#1e0a04", tintAmount: 0.92, tintRange: [0.38, 0.64], patches: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    green: surface({ color: "#6fb52a", roughness: 0.4, grain: 3, relief: 0.6, tint: "#2d6b12", tintAmount: 0.75, tintRange: [0.4, 0.7], side: THREE.DoubleSide, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
    cheddar: surface({ color: "#ffa616", roughness: 0.34, grain: 3, tint: "#f07c06", tintAmount: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    red: surface({ color: "#d4240f", roughness: 0.22, grain: 5.5, relief: 0.35, tint: "#ff7a52", tintAmount: 0.6, tintRange: [0.5, 0.72], clearcoat: 1, clearcoatRoughness: 0.05 }),
    onion: surface({ color: "#eed6ea", roughness: 0.25, grain: 5, tint: "#8f2f75", tintAmount: 0.7, clearcoat: 1, clearcoatRoughness: 0.1 }),
    sesame: new THREE.MeshPhysicalMaterial({ color: "#f6e6c0", roughness: 0.45, clearcoat: 0.4 }),
    potato: surface({ color: "#f0b63c", roughness: 0.5, grain: 5, relief: 0.8, tint: "#a85c12", tintAmount: 0.7, tintRange: [0.55, 0.85], clearcoat: 0.35 }),
  }));
  useLoop((t, open) => {
    const spread = 0.12 + 0.3 * pulse(t) + 0.72 * open;
    root.current.rotation.y = W * t;
    root.current.rotation.z = 0.1 + Math.sin(W * t) * 0.05;
    root.current.rotation.x = 0.16;
    root.current.scale.setScalar(1.02 - 0.24 * open);
    LAYERS.forEach((l, i) => {
      const g = layers.current[i];
      if (!g) return;
      g.position.y = l.y + l.up * spread * 1.35 + Math.sin(W * t * 2 + i * 0.9) * 0.025;
      g.rotation.y = l.turn * Math.sin(W * t + i * 0.7) * 0.35 * (0.4 + open);
      g.rotation.z = Math.sin(W * t * 2 + i) * 0.03 * (0.5 + open);
    });
  });
  const content = (id: (typeof LAYERS)[number]["id"]) => {
    switch (id) {
      case "heel":
        return <mesh geometry={parts.heel} material={parts.bread} castShadow receiveShadow />;
      case "leaf":
      case "leaf2":
        return <mesh geometry={parts.leaf[id === "leaf" ? 0 : 1]} material={parts.green} castShadow receiveShadow />;
      case "patty":
        return <mesh geometry={parts.patty} material={parts.beef} castShadow receiveShadow />;
      case "cheese":
        return <mesh geometry={parts.cheese} material={parts.cheddar} rotation-y={0.5} castShadow receiveShadow />;
      case "tomato":
        return [0, 1, 2].map((k) => (
          <mesh key={k} geometry={parts.tomato} material={parts.red} position={[Math.cos(k * 2.094) * 0.62, k * 0.035, Math.sin(k * 2.094) * 0.62]} rotation={[0.05, k, 0.04]} castShadow receiveShadow />
        ));
      case "onion":
        return [0, 1, 2].map((k) =>
          parts.ring.map((g, n) => (
            <mesh key={`${k}${n}`} geometry={g} material={parts.onion} position={[Math.cos(k * 2.094 + 1) * 0.62, k * 0.03, Math.sin(k * 2.094 + 1) * 0.62]} rotation-x={Math.PI / 2} castShadow />
          )),
        );
      default:
        return (
          <>
            <mesh geometry={parts.crown} material={parts.bread} castShadow receiveShadow />
            <mesh position-y={-0.025} rotation-x={Math.PI / 2} material={parts.crumb}>
              <circleGeometry args={[1.26, 64]} />
            </mesh>
            <Swarm
              count={SEEDS.length}
              geometry={parts.seed}
              material={parts.sesame}
              shadow={false}
              place={(o, i) => {
                o.position.copy(SEEDS[i].p);
                o.quaternion.copy(SEEDS[i].q);
                o.scale.set(0.028, 0.016, 0.052);
              }}
            />
          </>
        );
    }
  };
  return (
    <Studio colors={["#ff5a36", "#ffc24a"]} sunAt={[3, 6, 5]} floor={-2.2}>
      <group ref={root}>
        {LAYERS.map((l, i) => (
          <group
            key={l.id}
            ref={(g) => {
              layers.current[i] = g;
            }}
          >
            {content(l.id)}
          </group>
        ))}
      </group>
      <Swarm
        count={FRIES.length}
        geometry={parts.fry}
        material={parts.potato}
        place={(o, i, t, open) => {
          const f = FRIES[i];
          const a = f.a - W * t;
          const r = f.r + open * 0.35;
          o.position.set(Math.cos(a) * r, f.y + Math.sin(W * t * 2 + f.t) * 0.16, Math.sin(a) * r);
          o.rotation.set(f.t + f.k * W * t, f.t * 2, f.t + W * t);
          o.scale.setScalar(f.s);
        }}
      />
      <Motes count={70} color={dark ? "#ffd9a0" : "#a8713a"} size={0.035} area={[6, 5, 4]} opacity={0.7} />
      <Steam position={[0, 0.6, 0]} width={2.4} height={2.8} color={dark ? "#e8ded2" : "#8d877d"} opacity={dark ? 0.16 : 0.2} />
    </Studio>
  );
}
