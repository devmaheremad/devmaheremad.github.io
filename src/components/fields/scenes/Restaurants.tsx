"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { lumpy, Motes, noise, seeded, Steam, Studio, surface, Swarm, useFlow, useLoop, useParts, useStage, W } from "../kit";

// The grill: skewers that never stop turning over live coals. Taken apart, the pieces spread along the steel.
const PIECES = ["meat", "pepper", "meat", "onion", "tomato", "meat", "pepper", "meat"] as const;
const SKEWERS = [
  { z: -1.0, kind: "mix", turn: 1, from: 0.4 },
  { z: 0, kind: "kofta", turn: -1, from: 2.2 },
  { z: 1.0, kind: "mix", turn: 1, from: 3.4 },
] as const;
const COALS = 170;
const COAL_AT = (() => {
  const r = seeded(5);
  return Array.from({ length: COALS }, () => {
    const x = (r() - 0.5) * 5;
    const z = (r() - 0.5) * 2.7;
    return { x, y: -0.84 + r() * 0.26 + noise(x, 0, z) * 0.12, z, s: 0.19 + r() * 0.15, a: r() * 6, b: r() * 6 };
  });
})();

function kofta() {
  const g = new THREE.CapsuleGeometry(0.31, 0.86, 24, 48);
  g.rotateZ(Math.PI / 2);
  const p = g.attributes.position;
  // Finger marks pressed along the meat.
  for (let i = 0; i < p.count; i++) {
    const k = 1 + 0.085 * Math.sin(p.getX(i) * 15);
    p.setXYZ(i, p.getX(i), p.getY(i) * k, p.getZ(i) * k);
  }
  return lumpy(g, 0.05, 4, 3);
}

function pepperPiece(seed: number) {
  const g = new RoundedBoxGeometry(0.16, 0.72, 0.68, 8, 0.07);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const z = p.getZ(i);
    p.setX(i, p.getX(i) + (y * y + z * z) * 0.42 - 0.08);
  }
  return lumpy(g, 0.03, 3, seed);
}

export default function Restaurants() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const group = useRef<THREE.Group>(null!);
  const rods = useRef<(THREE.Group | null)[]>([]);
  const fire = useRef<THREE.PointLight>(null!);
  const parts = useParts(() => ({
    meat: [1, 2, 3].map((s) => lumpy(new RoundedBoxGeometry(0.6, 0.72, 0.7, 14, 0.15), 0.12, 2.6, s * 9)),
    kofta: kofta(),
    pepper: [pepperPiece(2), pepperPiece(7)],
    onion: [0.4, 0.34, 0.27].map((r) => new THREE.SphereGeometry(r, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42)),
    tomato: lumpy(new THREE.SphereGeometry(0.37, 48, 32), 0.03, 1.6, 4, 0.8),
    coal: lumpy(new THREE.IcosahedronGeometry(1, 4), 0.34, 1.5, 6),
    steel: surface({ color: "#d9dde2", metalness: 1, roughness: 0.22, grain: 40, patches: 0.2 }),
    wood: surface({ color: "#6d4022", roughness: 0.55, grain: 5, tint: "#2c170a", tintAmount: 0.8, relief: 0.4, clearcoat: 0.4 }),
    iron: surface({ color: "#16161a", metalness: 0.7, roughness: 0.55, grain: 9, relief: 0.5, patches: 0.4 }),
    seared: surface({ color: "#a2502a", roughness: 0.46, grain: 4.2, relief: 1.7, tint: "#230b04", tintAmount: 0.94, tintRange: [0.42, 0.66], patches: 0.4, clearcoat: 0.75, clearcoatRoughness: 0.22 }),
    green: surface({ color: "#3f8f22", roughness: 0.3, grain: 3.2, relief: 0.25, tint: "#182a08", tintAmount: 0.85, tintRange: [0.55, 0.8], clearcoat: 1, clearcoatRoughness: 0.12 }),
    purple: surface({ color: "#d8a9c9", roughness: 0.34, grain: 6, tint: "#7c2159", tintAmount: 0.75, side: THREE.DoubleSide, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    red: surface({ color: "#c81f10", roughness: 0.26, grain: 2.6, relief: 0.12, tint: "#4a0a04", tintAmount: 0.75, tintRange: [0.58, 0.82], clearcoat: 1, clearcoatRoughness: 0.08 }),
    ember: surface({ color: "#1b1715", roughness: 0.95, grain: 2.6, relief: 1.6, tint: "#6d6964", tintAmount: 0.45, tintRange: [0.5, 0.75], heat: "#ff4a0c" }),
  }));
  useFlow(parts.ember);
  useLoop((t, open) => {
    group.current.rotation.y = -0.5 + Math.sin(W * t) * 0.16;
    group.current.position.y = 0.15 + Math.sin(W * t) * 0.05;
    SKEWERS.forEach((s, i) => {
      const rod = rods.current[i];
      if (!rod) return;
      rod.rotation.x = s.from + s.turn * W * t * 2;
      rod.position.y = 0.42 + open * (0.35 + i * 0.35) + Math.sin(W * t * 2 + i * 2) * 0.03;
      rod.position.z = s.z * (1 + open * 0.25);
      rod.children.forEach((piece) => {
        const home = piece.userData.x as number | undefined;
        if (home !== undefined) piece.position.x = home * (1 + open * 0.42);
      });
    });
    fire.current.intensity = 26 + Math.sin(W * t * 7) * 4 + Math.sin(W * t * 11 + 1) * 3;
  });
  const piece = (kind: (typeof PIECES)[number], i: number, row: number) => {
    if (kind === "meat") return <mesh geometry={parts.meat[(i + row) % 3]} material={parts.seared} rotation={[i * 1.3, 0, 0]} castShadow receiveShadow />;
    if (kind === "pepper") return <mesh geometry={parts.pepper[i % 2]} material={parts.green} rotation={[i, 0, 0]} castShadow receiveShadow />;
    if (kind === "tomato") return <mesh geometry={parts.tomato} material={parts.red} rotation={[0.4, 0.3, 1.2]} castShadow receiveShadow />;
    return (
      <group rotation={[i, 0, -Math.PI / 2]}>
        {parts.onion.map((g, k) => (
          <mesh key={k} geometry={g} material={parts.purple} position-y={-0.2 - k * 0.02} castShadow receiveShadow />
        ))}
      </group>
    );
  };
  return (
    <Studio colors={["#ff8a3c", "#ffd9a0"]} sunAt={[-3, 6, 4]} sun={dark ? 2 : 2.6} floor={-1.55} shadow={0.6}>
      <group ref={group} rotation-x={0.12}>
        {SKEWERS.map((s, row) => (
          <group
            key={row}
            ref={(g) => {
              rods.current[row] = g;
            }}
            position={[0, 0.42, s.z]}
          >
            <mesh material={parts.steel} castShadow>
              <boxGeometry args={[6.6, 0.11, 0.035]} />
            </mesh>
            <mesh material={parts.steel} position-x={-3.42} rotation-z={Math.PI / 2}>
              <coneGeometry args={[0.055, 0.26, 4]} />
            </mesh>
            <mesh material={parts.wood} position-x={3.55} rotation-z={Math.PI / 2} castShadow>
              <capsuleGeometry args={[0.13, 0.6, 12, 24]} />
            </mesh>
            {s.kind === "kofta"
              ? [-1.72, -0.58, 0.58, 1.72].map((x, i) => (
                  <group key={x} userData={{ x }} position-x={x}>
                    <mesh geometry={parts.kofta} material={parts.seared} rotation-x={i * 1.7} castShadow receiveShadow />
                  </group>
                ))
              : PIECES.map((kind, i) => {
                  const x = (i - (PIECES.length - 1) / 2) * 0.6;
                  return (
                    <group key={i} userData={{ x }} position-x={x}>
                      {piece(kind, i, row)}
                    </group>
                  );
                })}
          </group>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} material={parts.iron} position={[0, -0.75, s * 1.72]} castShadow receiveShadow>
            <boxGeometry args={[5.9, 0.72, 0.09]} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} material={parts.iron} position={[s * 2.95, -0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.09, 0.98, 3.5]} />
          </mesh>
        ))}
        <mesh material={parts.iron} position-y={-1.12} receiveShadow>
          <boxGeometry args={[5.9, 0.08, 3.5]} />
        </mesh>
        <Swarm
          count={COALS}
          geometry={parts.coal}
          material={parts.ember}
          place={(o, i) => {
            const c = COAL_AT[i];
            o.position.set(c.x, c.y, c.z);
            o.rotation.set(c.a, c.b, 0);
            o.scale.setScalar(c.s);
          }}
        />
        <pointLight ref={fire} position={[0, -0.55, 0]} color="#ff6a1f" distance={6} decay={1.6} />
        <Motes count={190} color={dark ? "#ffa040" : "#e8590c"} size={0.075} area={[5, 4.6, 2.8]} center={[0, 1.4, 0]} turns={2} glow={dark} />
        <Steam position={[-1, 0.7, -0.4]} width={2.6} height={3.2} color={dark ? "#cfc8c0" : "#8d877d"} opacity={dark ? 0.2 : 0.26} />
        <Steam position={[1.2, 0.6, 0.3]} width={2.2} height={2.8} color={dark ? "#cfc8c0" : "#8d877d"} opacity={dark ? 0.16 : 0.22} />
      </group>
    </Studio>
  );
}
