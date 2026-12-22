"use client";

import { useRef } from "react";
import * as THREE from "three";
import { Motes, seeded, Studio, surface, Swarm, useLoop, useParts, useStage, W } from "../kit";

// Care: a glass cross in the middle, the double helix winding around it, a heartbeat running through, capsules in orbit.
const RUNGS = 30;
const H = 5.4;
const TURNS = 1.5;
const RAD = 1.55;
const CAPS = (() => {
  const r = seeded(17);
  return Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * Math.PI * 2, r: 2.45 + r() * 0.45, y: (r() - 0.5) * 3.2, x: r() * 6, z: r() * 6, k: r() > 0.5 ? 1 : -1, s: 0.8 + r() * 0.45 }));
})();

const strandPoint = (k: number, s: number) => {
  const a = k * TURNS * Math.PI * 2 + s * Math.PI;
  return new THREE.Vector3(Math.cos(a) * RAD, (k - 0.5) * H, Math.sin(a) * RAD);
};

function cross() {
  const [a, b, r] = [0.36, 1.06, 0.16];
  const s = new THREE.Shape();
  s.moveTo(-a + r, b);
  s.lineTo(a - r, b).quadraticCurveTo(a, b, a, b - r);
  s.lineTo(a, a).lineTo(b - r, a).quadraticCurveTo(b, a, b, a - r);
  s.lineTo(b, -a + r).quadraticCurveTo(b, -a, b - r, -a);
  s.lineTo(a, -a).lineTo(a, -b + r).quadraticCurveTo(a, -b, a - r, -b);
  s.lineTo(-a + r, -b).quadraticCurveTo(-a, -b, -a, -b + r);
  s.lineTo(-a, -a).lineTo(-b + r, -a).quadraticCurveTo(-b, -a, -b, -a + r);
  s.lineTo(-b, a - r).quadraticCurveTo(-b, a, -b + r, a);
  s.lineTo(-a, a).lineTo(-a, b - r).quadraticCurveTo(-a, b, -a + r, b);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.1, bevelSegments: 12, curveSegments: 20 });
  g.center();
  return g;
}

/** One heartbeat after another along a line, for a light to run through. */
function beat() {
  const pts: THREE.Vector3[] = [];
  const shape: [number, number][] = [[0, 0], [0.18, 0], [0.24, 0.1], [0.3, 0], [0.4, 0], [0.44, -0.16], [0.5, 0.95], [0.56, -0.42], [0.6, 0], [0.72, 0], [0.8, 0.18], [0.88, 0], [1, 0]];
  for (let n = 0; n < 3; n++) for (const [x, y] of n ? shape.slice(1) : shape) pts.push(new THREE.Vector3((n + x - 1.5) * 2.3, y * 0.85, 0));
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 900, 0.022, 10);
}

export default function Clinics() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const helix = useRef<THREE.Group>(null!);
  const mark = useRef<THREE.Group>(null!);
  const parts = useParts(() => {
    const curve = (s: number) => new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => strandPoint(i / 79, s)));
    const line = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uColor: { value: new THREE.Color(dark ? "#5ef0d8" : "#0a8f7c") } },
      vertexShader: "varying float vX; void main(){ vX = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      // The light leaves a tail behind it and comes in again on the other side.
      fragmentShader: `uniform float uT; uniform vec3 uColor; varying float vX;
        void main(){ float d = fract(uT - vX); float a = pow(1. - d, 5.) * smoothstep(0., .01, d) ; float ends = smoothstep(0., .08, vX) * smoothstep(1., .92, vX);
        gl_FragColor = vec4(mix(uColor, vec3(1.), pow(1. - d, 24.)), (a + .1) * ends);
        #include <colorspace_fragment>
        }`,
    });
    return {
      cross: cross(),
      strand: [new THREE.TubeGeometry(curve(0), 260, 0.085, 20), new THREE.TubeGeometry(curve(1), 260, 0.085, 20)],
      ball: new THREE.SphereGeometry(0.175, 40, 28),
      rod: new THREE.CylinderGeometry(0.034, 0.034, 1, 16),
      half: new THREE.CapsuleGeometry(0.17, 0.42, 16, 36),
      beat: beat(),
      line,
      glass: surface({ color: "#2fe3cb", roughness: 0.1, grain: 2, tint: "#0a9db0", tintAmount: 0.55, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.8, iridescenceIOR: 1.5, emissive: new THREE.Color("#0fbfa8"), emissiveIntensity: dark ? 0.28 : 0.1 }),
      mint: surface({ color: "#22c7b0", roughness: 0.16, grain: 3, tint: "#0b7f8f", tintAmount: 0.6, clearcoat: 1, clearcoatRoughness: 0.04 }),
      pearl: surface({ color: dark ? "#f2f6fb" : "#ffffff", roughness: 0.18, grain: 3, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0.6 }),
      rodMat: new THREE.MeshPhysicalMaterial({ color: "#cfe3ee", metalness: 0.9, roughness: 0.2 }),
      coral: surface({ color: "#ff6b5e", roughness: 0.2, grain: 3, clearcoat: 1, clearcoatRoughness: 0.05 }),
    };
  });
  // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
  useLoop((t, open) => {
    helix.current.rotation.y = W * t;
    helix.current.scale.setScalar(1 + open * 0.22);
    mark.current.rotation.y = -W * t + Math.sin(W * t) * 0.3;
    mark.current.position.y = Math.sin(W * t * 2) * 0.09;
    mark.current.scale.setScalar(0.92 + Math.max(0, Math.sin(W * t * 12)) ** 8 * 0.05 + open * 0.1);
    // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
    parts.line.uniforms.uT.value = ((t / 12) * 4) % 1;
  });
  return (
    <Studio colors={["#4fe3cf", "#8fc7ff"]} sunAt={[3, 5, 5]} floor={-3.1} shadow={0.3}>
      <group rotation-z={0.2}>
        <group ref={mark}>
          <mesh geometry={parts.cross} material={parts.glass} castShadow />
        </group>
        <group ref={helix}>
          {parts.strand.map((g, i) => (
            <mesh key={i} geometry={g} material={i ? parts.pearl : parts.mint} castShadow receiveShadow />
          ))}
          {[0, 1].map((s) => (
            <Swarm
              key={s}
              count={RUNGS}
              geometry={parts.ball}
              material={s ? parts.pearl : parts.mint}
              place={(o, i, t) => {
                o.position.copy(strandPoint((i + 0.5) / RUNGS, s));
                o.scale.setScalar(1 + 0.22 * Math.sin(W * t * 3 - i * 0.6));
              }}
            />
          ))}
          {/* Rungs from each strand toward the middle, kept short so the cross stays free. */}
          {[0, 1].map((s) => (
            <Swarm
              key={`r${s}`}
              count={RUNGS}
              geometry={parts.rod}
              material={parts.rodMat}
              place={(o, i) => {
                const p = strandPoint((i + 0.5) / RUNGS, s);
                const far = Math.abs(p.y) > 1.5;
                const len = far ? RAD : 0.42;
                o.position.set(p.x * (1 - len / 2 / RAD), p.y, p.z * (1 - len / 2 / RAD));
                o.rotation.set(0, -Math.atan2(p.z, p.x), Math.PI / 2);
                o.scale.set(1, len, 1);
              }}
            />
          ))}
        </group>
      </group>
      <mesh geometry={parts.beat} material={parts.line} position={[0, 0, 0]} renderOrder={4} />
      {[0, 1].map((side) => (
        <Swarm
          key={side}
          count={CAPS.length}
          geometry={parts.half}
          material={side ? parts.pearl : parts.coral}
          place={(o, i, t, open) => {
            const c = CAPS[i];
            const a = c.a - W * t;
            const r = c.r + open * 0.4;
            o.position.set(Math.cos(a) * r, c.y + Math.sin(W * t * 2 + c.x) * 0.18, Math.sin(a) * r);
            o.rotation.set(c.x + c.k * W * t, c.z, c.z + W * t);
            // Two shells on one capsule: the pale one is a little wider and covers the lower half.
            o.scale.set(c.s * (side ? 1.05 : 1), c.s * (side ? 0.52 : 1), c.s * (side ? 1.05 : 1));
            if (side) o.translateY(-0.17 * c.s);
          }}
        />
      ))}
      <Motes count={110} color={dark ? "#a8fff0" : "#2a9d8f"} size={0.035} area={[6, 6, 4]} opacity={0.7} />
    </Studio>
  );
}
