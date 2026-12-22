"use client";

import { useRef } from "react";
import * as THREE from "three";
import { lumpy, Motes, noise, seeded, Studio, surface, Swarm, turned, useLoop, useParts, useStage, W } from "../kit";

// The cake: it turns on its stand, a slice slides out and goes back, and macarons keep circling it.
const R = 1.3;
const CUT = 0.86;
const LAYERS = [
  { y: 0.16, h: 0.32, mat: "sponge" },
  { y: 0.375, h: 0.11, mat: "cream" },
  { y: 0.59, h: 0.32, mat: "sponge" },
  { y: 0.805, h: 0.11, mat: "berry" },
  { y: 1.02, h: 0.32, mat: "sponge" },
] as const;
const TOP = 1.18;
const PASTEL = ["#f7a8b8", "#a8d8b9", "#f6d186", "#c3b1e1", "#f4b183", "#9fd3e6"];
const MACARONS = (() => {
  const r = seeded(31);
  return Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2, r: 2.35 + r() * 0.6, y: (r() - 0.4) * 2, x: r() * 6, z: r() * 6, k: r() > 0.5 ? 1 : -1, s: 0.85 + r() * 0.35 }));
})();

/** Chocolate poured over a wedge of the cake: flat on top, round at the edge, then drops of different lengths. */
function ganache(from: number, arc: number) {
  const around = Math.ceil(arc * 60);
  const down = 34;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= around; i++) {
    const a = from + (arc * i) / around;
    const drop = Math.max(0.08, 0.32 + 0.24 * Math.sin(a * 11 + 0.6) + 0.17 * Math.sin(a * 17 + 2) + 0.1 * Math.sin(a * 5));
    for (let j = 0; j <= down; j++) {
      const k = j / down;
      let r: number;
      let y: number;
      if (k < 0.3) {
        r = (R + 0.01) * (k / 0.3);
        y = TOP + 0.065 + noise(Math.cos(a) * r * 1.6, 2, Math.sin(a) * r * 1.6) * 0.018;
      } else if (k < 0.5) {
        const e = ((k - 0.3) / 0.2) * (Math.PI / 2);
        r = R + 0.01 + Math.sin(e) * 0.06;
        y = TOP + 0.065 - (1 - Math.cos(e)) * 0.07;
      } else {
        const e = (k - 0.5) / 0.5;
        r = R + 0.07 + Math.sin(e * Math.PI) * 0.022 - Math.pow(e, 6) * 0.075;
        y = TOP - 0.005 - e * drop;
      }
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      if (i < around && j < down) {
        const p = i * (down + 1) + j;
        idx.push(p, p + 1, p + down + 1, p + 1, p + down + 2, p + down + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx.reverse());
  g.computeVertexNormals();
  return g;
}

function macaronShell() {
  const g = turned([[0.001, 0.2], [0.18, 0.185], [0.3, 0.12], [0.345, 0.045], [0.35, 0.03], [0.375, 0.02], [0.37, -0.01], [0.34, -0.02], [0.001, -0.02]], 90, 60);
  const p = g.attributes.position;
  // The ruffled foot.
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > 0.036 || y < -0.015) continue;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.035 * Math.sin(a * 46) + 0.03 * Math.sin(a * 19 + 1);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

const strawberry = () => lumpy(turned([[0.001, 0.2], [0.13, 0.19], [0.215, 0.1], [0.21, -0.03], [0.13, -0.2], [0.05, -0.29], [0.001, -0.31]], 60, 50), 0.02, 5, 2);
const PIPS = (() => {
  const up = new THREE.Vector3(0, 1, 0);
  return Array.from({ length: 64 }, (_, i) => {
    const k = (i + 1.5) / 66;
    const y = 0.15 - k * 0.42;
    const r = y > -0.03 ? 0.213 : THREE.MathUtils.lerp(0.21, 0.06, (-0.03 - y) / 0.25);
    const a = i * 2.39996;
    const p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    return { p, q: new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(Math.cos(a), y < -0.05 ? -0.5 : 0.1, Math.sin(a)).normalize()) };
  });
})();
const BERRIES = Array.from({ length: 8 }, (_, i) => ({ a: 1.15 + (i / 8) * 5.1, tilt: 0.35 + (i % 3) * 0.12 }));

export default function Sweets() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const cake = useRef<THREE.Group>(null!);
  const slice = useRef<THREE.Group>(null!);
  const parts = useParts(() => {
    const wedge = (from: number, arc: number, h: number) => {
      // CylinderGeometry starts its angle at +z and turns the other way round from atan2(z, x).
      const g = new THREE.CylinderGeometry(R, R, h, 120, 1, false, Math.PI / 2 - from - arc, arc);
      return g;
    };
    return {
      body: LAYERS.map((l) => wedge(CUT / 2, Math.PI * 2 - CUT, l.h)),
      piece: LAYERS.map((l) => wedge(-CUT / 2, CUT, l.h)),
      side: LAYERS.map((l) => new THREE.PlaneGeometry(R, l.h, 20, 4).translate(R / 2, 0, 0)),
      pourBody: ganache(CUT / 2, Math.PI * 2 - CUT),
      pourPiece: ganache(-CUT / 2, CUT),
      shell: macaronShell(),
      filling: new THREE.CylinderGeometry(0.31, 0.31, 0.09, 48),
      berry: strawberry(),
      pip: new THREE.SphereGeometry(1, 8, 6),
      leaf: new THREE.ConeGeometry(0.05, 0.2, 5).translate(0, 0.1, 0),
      stand: turned([[0.001, 0], [1.7, 0], [1.86, 0.02], [1.9, -0.03], [1.84, -0.09], [0.5, -0.12], [0.2, -0.24], [0.15, -0.6], [0.26, -0.86], [0.8, -0.98], [0.92, -1.04], [0.9, -1.08], [0.001, -1.08]], 160, 160),
      sponge: surface({ color: "#e9b566", roughness: 0.85, grain: 8, relief: 1.6, tint: "#a86524", tintAmount: 0.6, side: THREE.DoubleSide }),
      cream: surface({ color: "#fff3df", roughness: 0.5, grain: 5, relief: 0.4, side: THREE.DoubleSide, clearcoat: 0.3 }),
      jam: surface({ color: "#d3123f", roughness: 0.25, grain: 7, relief: 0.7, tint: "#6d0620", tintAmount: 0.7, side: THREE.DoubleSide, clearcoat: 1 }),
      chocolate: surface({ color: "#3a1709", roughness: 0.4, envMapIntensity: 0.22, specularIntensity: 0.45, grain: 2, tint: "#1c0803", tintAmount: 0.5, side: THREE.DoubleSide, clearcoat: 0.22, clearcoatRoughness: 0.12 }),
      red: surface({ color: "#d8142a", roughness: 0.28, grain: 7, relief: 0.35, tint: "#7c0614", tintAmount: 0.6, tintRange: [0.5, 0.8], clearcoat: 1, clearcoatRoughness: 0.1 }),
      green: surface({ color: "#4f9a2a", roughness: 0.5, grain: 9, tint: "#24570f", tintAmount: 0.6 }),
      gold: new THREE.MeshPhysicalMaterial({ color: "#f0b95c", metalness: 1, roughness: 0.2 }),
      almond: surface({ color: "#ffffff", roughness: 0.5, grain: 14, relief: 0.25, clearcoat: 0.25 }),
      porcelain: surface({ color: dark ? "#f3e3df" : "#e8c9c4", roughness: 0.18, grain: 3, clearcoat: 1, clearcoatRoughness: 0.05 }),
    };
  });
  const matOf = { sponge: parts.sponge, cream: parts.cream, berry: parts.jam };
  useLoop((t, open) => {
    cake.current.rotation.y = -W * t + 0.4;
    cake.current.position.y = -0.75 + Math.sin(W * t * 2) * 0.025;
    // The slice travels out of the cake along its own middle line (+x) and turns a little.
    const out = 0.12 + 0.1 * Math.sin(W * t * 2) + open * 1.05;
    slice.current.position.set(out, Math.sin(Math.min(1, out) * Math.PI) * 0.12, 0);
    slice.current.rotation.z = -0.05 * open;
  });
  const wedgeMeshes = (which: "body" | "piece") => {
    const [a, b] = which === "body" ? [CUT / 2, -CUT / 2] : [-CUT / 2, CUT / 2];
    return LAYERS.map((l, i) => (
      <group key={i} position-y={l.y}>
        <mesh geometry={parts[which][i]} material={matOf[l.mat]} castShadow receiveShadow />
        <mesh geometry={parts.side[i]} material={matOf[l.mat]} rotation-y={-a} receiveShadow castShadow />
        <mesh geometry={parts.side[i]} material={matOf[l.mat]} rotation-y={-b} receiveShadow castShadow />
      </group>
    ));
  };
  const placedBerry = ({ a, tilt, r = 0.98 }: { a: number; tilt: number; r?: number }, key?: number) => (
    <group key={key} position={[Math.cos(a) * r, TOP + 0.34, Math.sin(a) * r]} rotation={[Math.sin(a) * tilt, a, -Math.cos(a) * tilt]}>
      <mesh geometry={parts.berry} material={parts.red} castShadow receiveShadow />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <mesh key={k} geometry={parts.leaf} material={parts.green} position-y={0.19} rotation={[0, (k * Math.PI) / 3, 1.35]} scale={[0.6, 1, 1]} castShadow />
      ))}
      <Swarm
        count={PIPS.length}
        geometry={parts.pip}
        material={parts.gold}
        shadow={false}
        place={(o, i) => {
          o.position.copy(PIPS[i].p);
          o.quaternion.copy(PIPS[i].q);
          o.scale.set(0.008, 0.007, 0.013);
        }}
      />
    </group>
  );
  return (
    <Studio colors={["#ff7ea8", "#ffd9a0"]} sunAt={[3, 6, 4]} floor={-1.85}>
      <group rotation-x={0.08}>
        <group ref={cake}>
          <mesh geometry={parts.stand} material={parts.porcelain} castShadow receiveShadow />
          <mesh position-y={0.012} rotation-x={Math.PI / 2} material={parts.gold}>
            <torusGeometry args={[1.86, 0.018, 12, 180]} />
          </mesh>
          {wedgeMeshes("body")}
          <mesh geometry={parts.pourBody} material={parts.chocolate} castShadow receiveShadow />
          {BERRIES.map((b, i) => placedBerry(b, i))}
          <group ref={slice}>
            {wedgeMeshes("piece")}
            <mesh geometry={parts.pourPiece} material={parts.chocolate} castShadow receiveShadow />
            {placedBerry({ a: 0, tilt: 0.4, r: 0.9 })}
          </group>
        </group>
        {[0.075, -0.075].map((dy, side) => (
          <Swarm
            key={side}
            count={MACARONS.length}
            geometry={parts.shell}
            material={parts.almond}
            colors={PASTEL}
            place={(o, i, t, open) => macaron(o, i, t, open, dy, side === 1)}
          />
        ))}
        <Swarm count={MACARONS.length} geometry={parts.filling} material={parts.cream} place={(o, i, t, open) => macaron(o, i, t, open, 0, false)} />
      </group>
      <Motes count={150} color={dark ? "#fff1f4" : "#c98a94"} size={0.035} area={[6, 5, 4.5]} turns={-1} opacity={0.85} />
    </Studio>
  );
}

const offset = new THREE.Vector3();
function macaron(o: THREE.Object3D, i: number, t: number, open: number, dy: number, flip: boolean) {
  const m = MACARONS[i];
  const a = m.a + W * t;
  const r = m.r + open * 0.3;
  o.rotation.set(m.x + m.k * W * t, m.z, m.z + W * t);
  offset.set(0, dy * m.s, 0).applyEuler(o.rotation);
  o.position.set(Math.cos(a) * r, m.y + Math.sin(W * t * 2 + m.x) * 0.14, Math.sin(a) * r).add(offset);
  if (flip) o.rotateX(Math.PI);
  o.scale.setScalar(m.s);
}
