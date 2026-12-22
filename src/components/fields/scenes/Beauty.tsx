"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Motes, seeded, Studio, surface, Swarm, turned, useLoop, useParts, useStage, W } from "../kit";

// Beauty: silk that never settles, a scent bottle, a lipstick that rises and turns, pearls drifting by.
const PEARLS = (() => {
  const r = seeded(41);
  return Array.from({ length: 46 }, (_, i) => ({ a: (i / 46) * Math.PI * 2, r: 1.9 + r() * 1.3, y: (r() - 0.45) * 2.6, f: r() * 6, s: 0.05 + r() ** 2 * 0.13 }));
})();

/** Silk: the sheet is folded in the vertex shader, and its normals are taken from the same folds. */
function silk(color: string, sheen: string) {
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(sheen), sheenRoughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.35, anisotropy: 0.6 });
  const uniforms = { uTime: { value: 0 }, uPhase: { value: 0 }, uOpen: { value: 0 } };
  mat.userData.uniforms = uniforms;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uTime, uPhase, uOpen;
        vec3 fold(vec2 p){
          float u = p.x, v = p.y; float a = u * .92 + uPhase + uTime;
          float r = 2.5 + .28 * sin(u * 2. + uTime * 2. + uPhase) + uOpen * .35;
          // The ring of silk runs low in front of the bottle and high behind it, so it never hides it.
          vec3 at = vec3(cos(a) * r, -1.02 * sin(a) + .3 * cos(a) + .16 * sin(u * 1.4 - uTime + uPhase), sin(a) * r);
          float roll = .9 * sin(u * 1.1 + uTime + uPhase) + .5;
          float crease = .16 * sin(v * 5. + u * 3. + uTime * 2.) + .09 * sin(v * 9. - u * 5. + uTime * 3.) + .05 * sin(v * 15. + u * 8. - uTime * 2.);
          vec3 up = vec3(cos(a) * sin(roll), cos(roll), sin(a) * sin(roll));
          vec3 out1 = vec3(cos(a) * cos(roll), -sin(roll), sin(a) * cos(roll));
          return at + up * v + out1 * crease;
        }`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 fP = fold(position.xy); vec3 fU = fold(position.xy + vec2(.01, 0.)) - fP; vec3 fV = fold(position.xy + vec2(0., .01)) - fP;
        vec3 objectNormal = normalize(cross(fU, fV));
        #ifdef USE_TANGENT
          vec3 objectTangent = normalize(fU);
        #endif`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = fP;");
  };
  mat.customProgramCacheKey = () => "field-silk";
  return mat;
}

function bullet() {
  const g = new THREE.CylinderGeometry(0.2, 0.2, 0.95, 64, 40);
  const p = g.attributes.position;
  // The slanted tip of a new lipstick.
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y <= 0) continue;
    const x = p.getX(i);
    const cut = 0.475 - (x + 0.2) * 1.05;
    p.setY(i, y > cut ? cut + (y - cut) * 0.04 : y);
  }
  g.computeVertexNormals();
  return g;
}

export default function Beauty() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const bottle = useRef<THREE.Group>(null!);
  const stick = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Group>(null!);
  const cap = useRef<THREE.Group>(null!);
  const parts = useParts(() => {
    const sheet = () => new THREE.PlaneGeometry(4.4, 1.05, 260, 48);
    const silks = [silk("#d6336c", "#ffc2d6"), silk("#f2c4ae", "#fff0e2")];
    silks[1].userData.uniforms.uPhase.value = Math.PI;
    return {
      sheet: sheet(),
      silks,
      glassBox: new RoundedBoxGeometry(1.3, 1.6, 0.72, 10, 0.17),
      scent: new RoundedBoxGeometry(1.08, 1.12, 0.5, 8, 0.12),
      neck: turned([[0.001, 0.2], [0.2, 0.2], [0.22, 0.16], [0.22, -0.02], [0.27, -0.05], [0.27, -0.12], [0.001, -0.12]], 80, 60),
      capTop: turned([[0.001, 0.62], [0.24, 0.62], [0.3, 0.57], [0.31, 0.08], [0.29, 0.02], [0.001, 0.02]], 96, 60),
      bullet: bullet(),
      sleeve: turned([[0.225, 0.3], [0.245, 0.3], [0.25, 0.27], [0.25, -0.42], [0.225, -0.42]], 80, 40),
      base: turned([[0.001, -0.1], [0.3, -0.1], [0.325, -0.14], [0.33, -0.95], [0.31, -1], [0.001, -1]], 96, 60),
      pearl: new THREE.SphereGeometry(1, 40, 28),
      glass: new THREE.MeshPhysicalMaterial({ color: "#fff4f6", roughness: 0.02, transmission: 1, thickness: 0.55, ior: 1.46, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.FrontSide }),
      liquid: new THREE.MeshPhysicalMaterial({ color: "#ff8fab", roughness: 0.06, metalness: 0, clearcoat: 1, emissive: new THREE.Color("#ff5c8a"), emissiveIntensity: 0.16 }),
      gold: surface({ color: "#f3bd74", metalness: 1, roughness: 0.16, grain: 30, patches: 0.08 }),
      wax: surface({ color: "#c2123f", roughness: 0.34, grain: 3, tint: "#8d0b2c", tintAmount: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      lacquer: surface({ color: "#1a1014", roughness: 0.12, grain: 3, clearcoat: 1, clearcoatRoughness: 0.03 }),
      nacre: new THREE.MeshPhysicalMaterial({ color: "#fff6f1", roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 1, iridescenceIOR: 1.6, sheen: 0.6, sheenColor: new THREE.Color("#ffd3df") }),
    };
  });
  useLoop((t, open) => {
    parts.silks.forEach((m) => {
      m.userData.uniforms.uTime.value = W * t;
      m.userData.uniforms.uOpen.value = open;
    });
    bottle.current.rotation.y = W * t;
    bottle.current.position.set(-0.74 - open * 0.35, -0.02 + Math.sin(W * t * 2) * 0.07, 0);
    bottle.current.rotation.z = 0.08 + Math.sin(W * t) * 0.05;
    cap.current.position.y = 1.0 + (0.5 - 0.5 * Math.cos(W * t)) * 0.2 + open * 0.55;
    cap.current.rotation.y = -W * t * 2;
    stick.current.position.set(1.02 + open * 0.35, 0.05 + Math.sin(W * t * 2 + 1.5) * 0.08, 0.45);
    stick.current.rotation.y = -W * t;
    stick.current.rotation.z = -0.2 + Math.sin(W * t + 1) * 0.06;
    core.current.position.y = 0.05 + (0.5 - 0.5 * Math.cos(W * t * 2)) * 0.34 + open * 0.12;
    core.current.rotation.y = W * t * 2;
  });
  return (
    <Studio colors={["#ff86b0", "#ffd3b0"]} sunAt={[3, 6, 5]} floor={-1.75}>
      <group rotation-x={0.1}>
        {parts.silks.map((m, i) => (
          <mesh key={i} geometry={parts.sheet} material={m} castShadow receiveShadow frustumCulled={false} />
        ))}
        <group ref={bottle} scale={1.32}>
          <mesh geometry={parts.scent} material={parts.liquid} position-y={-0.14} />
          <mesh geometry={parts.glassBox} material={parts.glass} castShadow />
          <mesh geometry={parts.neck} material={parts.gold} position-y={0.9} castShadow />
          <group ref={cap}>
            <mesh geometry={parts.capTop} material={parts.gold} castShadow />
          </group>
          <mesh position={[0, -0.1, 0.366]} material={parts.gold}>
            <torusGeometry args={[0.24, 0.012, 12, 80]} />
          </mesh>
        </group>
        <group ref={stick} scale={1.28}>
          <mesh geometry={parts.base} material={parts.lacquer} castShadow receiveShadow />
          <mesh geometry={parts.base} material={parts.gold} scale={[1.02, 0.1, 1.02]} position-y={-0.09} castShadow />
          <group ref={core}>
            <mesh geometry={parts.sleeve} material={parts.gold} castShadow />
            <mesh geometry={parts.bullet} material={parts.wax} position-y={0.5} castShadow receiveShadow />
          </group>
        </group>
        <Swarm
          count={PEARLS.length}
          geometry={parts.pearl}
          material={parts.nacre}
          place={(o, i, t, open) => {
            const p = PEARLS[i];
            const a = p.a + W * t;
            const r = p.r + open * 0.4;
            o.position.set(Math.cos(a) * r, p.y + Math.sin(W * t * 2 + p.f) * 0.2, Math.sin(a) * r);
            o.scale.setScalar(p.s);
          }}
        />
      </group>
      <Motes count={90} color={dark ? "#ffd7e2" : "#c06a84"} size={0.032} area={[7, 5, 4]} opacity={0.75} />
    </Studio>
  );
}
