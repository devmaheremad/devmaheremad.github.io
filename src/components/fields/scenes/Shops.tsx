"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Motes, Studio, surface, turned, useLoop, useParts, useStage, W } from "../kit";

// The shop window: a turning table of bags and gift boxes whose lids keep lifting, with goods circling above.
const GOODS = ["phones", "glasses", "watch", "phones", "glasses", "watch"] as const;

/** A paper bag: open at the top, its sides folded inward along the middle. */
function bag(w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d, 12, 24, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const up = y / h + 0.5;
    if (Math.abs(Math.abs(x) - w / 2) < 1e-4) p.setX(i, x - Math.sign(x) * (1 - Math.abs(z) / (d / 2)) * up * 0.16);
    p.setZ(i, z * (1 - up * 0.2));
  }
  // Remove the top face so the bag is open.
  const keep: number[] = [];
  const index = g.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const t = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    if (!t.every((n) => p.getY(n) > h / 2 - 1e-4)) keep.push(...t);
  }
  g.setIndex(keep);
  g.computeVertexNormals();
  return g;
}

function bow() {
  const loop = (s: number) =>
    new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * 0.22, 0.2, 0.08), new THREE.Vector3(s * 0.4, 0.14, 0), new THREE.Vector3(s * 0.24, 0.02, -0.08)], true);
  return [1, -1].map((s) => {
    const g = new THREE.TubeGeometry(loop(s), 70, 0.055, 10, true);
    g.scale(1, 1, 1.6);
    return g;
  });
}

export default function Shops() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const table = useRef<THREE.Group>(null!);
  const lids = useRef<(THREE.Group | null)[]>([]);
  const bags = useRef<(THREE.Group | null)[]>([]);
  const goods = useRef<(THREE.Group | null)[]>([]);
  const parts = useParts(() => {
    const paper = (color: string, tint: string) => surface({ color, roughness: 0.5, grain: 9, relief: 0.06, tint, tintAmount: 0.22, side: THREE.DoubleSide, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    const lens = new THREE.Shape();
    lens.absellipse(0, 0, 0.29, 0.24, 0, Math.PI * 2);
    return {
      table: turned([[0.001, 0], [2.3, 0], [2.42, -0.03], [2.45, -0.12], [2.38, -0.22], [0.001, -0.24]], 180, 80),
      bags: [bag(1.05, 1.35, 0.55), bag(0.85, 1.05, 0.46)],
      handle: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, 0, 0), new THREE.Vector3(-0.19, 0.27, 0.02), new THREE.Vector3(0, 0.4, 0.03), new THREE.Vector3(0.19, 0.27, 0.02), new THREE.Vector3(0.2, 0, 0)]), 60, 0.018, 12),
      box: new RoundedBoxGeometry(0.92, 0.72, 0.92, 6, 0.04),
      lid: new RoundedBoxGeometry(1, 0.2, 1, 6, 0.04),
      bow: bow(),
      band: new THREE.TorusGeometry(0.46, 0.055, 20, 90, Math.PI),
      cup: turned([[0.001, 0.1], [0.2, 0.1], [0.27, 0.05], [0.28, -0.04], [0.22, -0.1], [0.001, -0.1]], 70, 50).rotateZ(Math.PI / 2),
      cushion: new THREE.TorusGeometry(0.2, 0.085, 20, 60).rotateY(Math.PI / 2),
      lens: new THREE.ExtrudeGeometry(lens, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 40 }),
      rim: new THREE.TorusGeometry(0.275, 0.028, 14, 80),
      arm: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.02, 0.01, -0.5), new THREE.Vector3(0.0, -0.02, -0.72), new THREE.Vector3(-0.03, -0.16, -0.86)]), 50, 0.024, 12),
      dial: turned([[0.001, 0.07], [0.27, 0.07], [0.33, 0.05], [0.34, 0], [0.32, -0.06], [0.001, -0.07]], 90, 60).rotateX(Math.PI / 2),
      strap: new THREE.TorusGeometry(0.44, 0.032, 12, 90),
      red: paper("#ff4d3d", "#c21f14"),
      cream: paper("#fff2df", "#e2c9a6"),
      ink: paper(dark ? "#3c2fd0" : "#2a2350", "#120c40"),
      satin: surface({ color: "#ffd166", roughness: 0.3, grain: 30, sheen: 1, sheenColor: new THREE.Color("#fff1c9"), clearcoat: 0.6 }),
      chrome: new THREE.MeshPhysicalMaterial({ color: "#eef1f6", metalness: 1, roughness: 0.12 }),
      gold: new THREE.MeshPhysicalMaterial({ color: "#f0bb63", metalness: 1, roughness: 0.18 }),
      soft: surface({ color: "#2a2b33", roughness: 0.8, grain: 24, relief: 0.6 }),
      leather: surface({ color: "#8a4a22", roughness: 0.55, grain: 14, relief: 0.5, tint: "#4a230d", tintAmount: 0.5, clearcoat: 0.3 }),
      shell: surface({ color: "#f6f1ea", roughness: 0.2, grain: 4, clearcoat: 1, clearcoatRoughness: 0.05 }),
      tinted: new THREE.MeshPhysicalMaterial({ color: "#5b3df5", roughness: 0.04, metalness: 0.35, clearcoat: 1, transparent: true, opacity: 0.78, iridescence: 1, iridescenceIOR: 1.7 }),
      face: new THREE.MeshPhysicalMaterial({ color: "#10131c", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }),
      floor: surface({ color: dark ? "#1b1c26" : "#dcd6ca", roughness: 0.42, envMapIntensity: 0.45, grain: 3, patches: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.12 }),
    };
  });
  const BAGS = [
    { at: [-1.25, 0.45], g: 0, m: parts.red, turn: 0.5 },
    { at: [0.1, -1.3], g: 0, m: parts.cream, turn: 2.9 },
    { at: [1.42, 0.35], g: 1, m: parts.ink, turn: -0.9 },
  ] as const;
  const BOXES = [
    { at: [0.05, 0.95], s: 1, m: parts.cream, l: parts.red },
    { at: [-1.05, -1.0], s: 0.82, m: parts.ink, l: parts.cream },
    { at: [1.3, -0.85], s: 0.74, m: parts.red, l: parts.ink },
  ] as const;
  useLoop((t, open) => {
    table.current.rotation.y = W * t;
    lids.current.forEach((g, i) => {
      if (!g) return;
      const lift = Math.max(0, Math.sin(W * t * 2 - i * 2.1)) ** 2 * 0.5 + open * (0.75 + i * 0.15);
      g.position.y = 0.76 + lift;
      g.rotation.z = lift * 0.32;
      g.rotation.y = lift * 0.9;
    });
    bags.current.forEach((g, i) => {
      if (!g) return;
      const hop = Math.max(0, Math.sin(W * t * 3 - i * 2.1)) ** 2;
      g.position.y = hop * 0.22 + open * 0.2;
      g.rotation.z = Math.sin(W * t * 3 - i * 2.1) * 0.05;
    });
    goods.current.forEach((g, i) => {
      if (!g) return;
      const a = (i / GOODS.length) * Math.PI * 2 - W * t;
      const r = 2.55 + open * 0.35;
      g.position.set(Math.cos(a) * r, 0.75 + Math.sin(W * t * 2 + i * 1.3) * 0.32 + (i % 2) * 0.5, Math.sin(a) * r);
      g.rotation.set(0.25 * Math.sin(W * t + i), W * t * (i % 2 ? 1 : -1) + i, 0.2 * Math.cos(W * t + i));
    });
  });
  const good = (kind: (typeof GOODS)[number]) => {
    if (kind === "phones")
      return (
        <>
          <mesh geometry={parts.band} material={parts.shell} castShadow />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.47, -0.1, 0]} scale={[s, 1, 1]}>
              <mesh geometry={parts.cup} material={parts.shell} castShadow />
              <mesh geometry={parts.cushion} material={parts.soft} position-x={-0.12} castShadow />
              <mesh position-x={0.105} rotation-y={Math.PI / 2} material={parts.gold}>
                <torusGeometry args={[0.15, 0.012, 10, 60]} />
              </mesh>
            </group>
          ))}
        </>
      );
    if (kind === "glasses")
      return (
        <>
          {[-1, 1].map((s) => (
            <group key={s} position-x={s * 0.33}>
              <mesh geometry={parts.lens} material={parts.tinted} castShadow />
              <mesh geometry={parts.rim} material={parts.gold} scale={[1.09, 0.92, 1]} castShadow />
              <mesh geometry={parts.arm} material={parts.gold} position={[s * 0.29, 0.06, 0]} scale={[s, 1, 1]} castShadow />
            </group>
          ))}
          <mesh position-y={0.06} rotation-z={Math.PI} material={parts.gold}>
            <torusGeometry args={[0.065, 0.018, 10, 30, Math.PI]} />
          </mesh>
        </>
      );
    return (
      <>
        <mesh geometry={parts.strap} material={parts.leather} rotation-y={Math.PI / 2} scale={[1, 1, 5]} position-z={-0.42} castShadow />
        <mesh geometry={parts.dial} material={parts.chrome} castShadow />
        <mesh position-z={0.073} material={parts.face}>
          <circleGeometry args={[0.265, 64]} />
        </mesh>
        {[0, 1].map((k) => (
          <mesh key={k} position={[k ? 0.05 : 0, k ? 0.03 : 0.07, 0.082]} rotation-z={k ? -1.05 : 0} material={parts.gold}>
            <boxGeometry args={[0.018, k ? 0.13 : 0.18, 0.008]} />
          </mesh>
        ))}
      </>
    );
  };
  return (
    <Studio colors={["#ff7a5c", "#8a7bff"]} sunAt={[3, 6, 5]} floor={-1.6}>
      <group position-y={-1.05} rotation-x={0.04}>
        <group ref={table}>
          <mesh geometry={parts.table} material={parts.floor} castShadow receiveShadow />
          <mesh position-y={-0.1} rotation-x={Math.PI / 2} material={parts.gold}>
            <torusGeometry args={[2.45, 0.025, 12, 200]} />
          </mesh>
          {BAGS.map((b, i) => (
            <group key={i} position={[b.at[0], 0, b.at[1]]} rotation-y={b.turn}>
              <group
                ref={(g) => {
                  bags.current[i] = g;
                }}
              >
                <mesh geometry={parts.bags[b.g]} material={b.m} position-y={b.g ? 0.53 : 0.68} castShadow receiveShadow />
                {[-1, 1].map((s) => (
                  <mesh key={s} geometry={parts.handle} material={parts.gold} position={[0, b.g ? 0.98 : 1.26, s * (b.g ? 0.185 : 0.225)]} castShadow />
                ))}
                <mesh position={[0, b.g ? 0.5 : 0.66, b.g ? 0.216 : 0.255]} rotation-x={b.g ? -0.045 : -0.042} material={parts.gold}>
                  <torusGeometry args={[b.g ? 0.15 : 0.2, 0.014, 10, 60]} />
                </mesh>
              </group>
            </group>
          ))}
          {BOXES.map((b, i) => (
            <group key={i} position={[b.at[0], 0, b.at[1]]} scale={b.s} rotation-y={i * 0.8 + 0.3}>
              <mesh geometry={parts.box} material={b.m} position-y={0.36} castShadow receiveShadow />
              <mesh position-y={0.36} material={parts.satin} castShadow>
                <boxGeometry args={[0.935, 0.68, 0.15]} />
              </mesh>
              <group
                ref={(g) => {
                  lids.current[i] = g;
                }}
              >
                <mesh geometry={parts.lid} material={b.l} castShadow receiveShadow />
                <mesh material={parts.satin}>
                  <boxGeometry args={[1.015, 0.212, 0.15]} />
                </mesh>
                <group position-y={0.1} rotation-y={Math.PI / 2}>
                  {parts.bow.map((g, n) => (
                    <mesh key={n} geometry={g} material={parts.satin} castShadow />
                  ))}
                </group>
              </group>
            </group>
          ))}
        </group>
        {GOODS.map((kind, i) => (
          <group
            key={i}
            scale={0.92}
            ref={(g) => {
              goods.current[i] = g;
            }}
          >
            {good(kind)}
          </group>
        ))}
      </group>
      <Motes count={110} color={dark ? "#ffd9b0" : "#a4705a"} size={0.035} area={[7, 5, 4]} opacity={0.7} />
    </Studio>
  );
}
