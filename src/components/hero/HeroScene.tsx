"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, Text } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import type { Theme } from "@/lib/theme";

type Power = MutableRefObject<number>;
type TransmissionMat = THREE.MeshPhysicalMaterial & {
  chromaticAberration: number;
  distortion: number;
  temporalDistortion: number;
};

const FONT = "/fonts/syne-800.woff";

// The scene's colours per theme: the same tokens as globals.css. On paper the glass is clear and the sparks darker.
const PALETTE = {
  dark: { bg: "#07070a", name: "#ecebe6", role: "#4cc3ff", sparks: "#b69cff", sparkOpacity: 0.7, glass: "#eef6ff" },
  light: { bg: "#f3f1ea", name: "#111116", role: "#0570b0", sparks: "#6b47d6", sparkOpacity: 0.45, glass: "#ffffff" },
} satisfies Record<Theme, Record<string, string | number>>;
type Palette = (typeof PALETTE)[Theme];

// The outline of a stroked polyline with round caps and mitred joints, as a flat shape to extrude.
function stroke(pts: [number, number][], width: number) {
  const h = width / 2;
  const n = pts.length;
  const seg = pts.slice(0, -1).map(([x0, y0], i) => {
    const [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    return { nx: -(y1 - y0) / len, ny: (x1 - x0) / len };
  });
  // The point at vertex i, offset to one side (s = 1 left, -1 right); at a joint, where the two offset edges meet.
  const side = (i: number, s: number): [number, number] => {
    const [x, y] = pts[i];
    if (i === 0 || i === n - 1) {
      const e = seg[Math.min(i, n - 2)];
      return [x + e.nx * h * s, y + e.ny * h * s];
    }
    const a = seg[i - 1];
    const b = seg[i];
    const ml = Math.hypot(a.nx + b.nx, a.ny + b.ny);
    const mx = (a.nx + b.nx) / ml;
    const my = (a.ny + b.ny) / ml;
    const k = h / (mx * a.nx + my * a.ny);
    return [x + mx * k * s, y + my * k * s];
  };
  const shape = new THREE.Shape();
  shape.moveTo(...side(0, 1));
  for (let i = 1; i < n; i++) shape.lineTo(...side(i, 1));
  const end = seg[n - 2];
  const endAngle = Math.atan2(end.ny, end.nx);
  shape.absarc(pts[n - 1][0], pts[n - 1][1], h, endAngle, endAngle - Math.PI, true);
  for (let i = n - 2; i >= 0; i--) shape.lineTo(...side(i, -1));
  const startAngle = Math.atan2(-seg[0].ny, -seg[0].nx);
  shape.absarc(pts[0][0], pts[0][1], h, startAngle, startAngle - Math.PI, true);
  return shape;
}

// "</>", the mark of the trade, as one piece of thick bevelled glass. The slash sits a little in front of the two
// brackets, so the three parts shift against each other as it turns. Smooth normals over the bevels, sharp corners
// kept (creased normals), so the light runs along the edges like on cut glass.
function codeMark() {
  const extrude = { depth: 0.34, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.07, bevelSegments: 10, curveSegments: 28 };
  const W = 0.26;
  const X = 1.36;
  const lt = new THREE.ExtrudeGeometry(stroke([[0.42 - X, 0.72], [-0.42 - X, 0], [0.42 - X, -0.72]], W), extrude);
  const gt = new THREE.ExtrudeGeometry(stroke([[X - 0.42, 0.72], [X + 0.42, 0], [X - 0.42, -0.72]], W), extrude);
  const slash = new THREE.ExtrudeGeometry(stroke([[-0.28, -0.86], [0.28, 0.86]], W), extrude);
  slash.translate(0, 0, 0.24);
  const merged = mergeGeometries([lt, slash, gt]);
  [lt, slash, gt].forEach((g) => g.dispose());
  merged.deleteAttribute("uv");
  const mark = toCreasedNormals(merged, Math.PI / 4);
  merged.dispose();
  mark.center();
  return mark;
}

// The code mark floats in front of the name and refracts the text behind it. It sways gently and leans toward the
// pointer; pressing and holding "overdrives" it: it turns on its axis, swells, and the glass splits the light
// (chromatic aberration, distortion). On release it settles back to face the visitor. With reduced motion the sway
// is much smaller and the mark does not breathe.
function Core({ power, pal }: { power: Power; pal: Palette }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const mat = useRef<TransmissionMat>(null!);
  const spin = useRef(0);
  const geo = useMemo(() => codeMark(), []);
  useEffect(() => () => geo.dispose(), [geo]);
  // The scene only mounts in the browser (ssr: false), so matchMedia is there.
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const { viewport } = useThree();
  const narrow = viewport.aspect < 1;
  const base = narrow ? viewport.width / 6.2 : Math.min(0.6, viewport.width / 11);

  useFrame((state, dt) => {
    const p = power.current;
    const t = state.clock.elapsedTime;
    const m = mesh.current;
    const sway = calm ? 0.3 : 1;
    // Holding turns it; letting go eases it back to the nearest full turn, so it never rests mirrored.
    if (p > 0.04) spin.current += dt * p * p * 7;
    else spin.current = THREE.MathUtils.damp(spin.current, Math.round(spin.current / (Math.PI * 2)) * Math.PI * 2, 2.2, dt);
    const ry = Math.sin(t * 0.42) * 0.36 * sway + state.pointer.x * 0.32 * sway;
    const rx = Math.sin(t * 0.29) * 0.1 * sway - state.pointer.y * 0.2 * sway;
    m.rotation.y = THREE.MathUtils.damp(m.rotation.y - spin.current, ry, 3, dt) + spin.current;
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, rx, 3, dt);
    m.position.x = THREE.MathUtils.damp(m.position.x, state.pointer.x * 0.4 * sway, 2.6, dt);
    m.position.y = THREE.MathUtils.damp(m.position.y, state.pointer.y * 0.25 * sway + Math.sin(t * 0.8) * 0.04 * sway, 2.6, dt);
    const breathe = calm ? 0 : Math.sin(t * 1.2) * 0.012;
    m.scale.setScalar(base * (1 + breathe + p * 0.18));
    if (mat.current) {
      mat.current.chromaticAberration = 0.06 + p * 1.1;
      mat.current.distortion = 0.22 + p * 1.3;
      mat.current.temporalDistortion = 0.05 + p * 0.6;
    }
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <MeshTransmissionMaterial
        ref={mat as never}
        backside
        backsideThickness={0.5}
        samples={6}
        resolution={768}
        thickness={1.3}
        roughness={0.02}
        ior={1.42}
        anisotropicBlur={0.12}
        chromaticAberration={0.06}
        distortion={0.22}
        distortionScale={0.4}
        temporalDistortion={0.05}
        color={pal.glass}
      />
    </mesh>
  );
}

function Backdrop({ power, pal }: { power: Power; pal: Palette }) {
  const { viewport } = useThree();
  const group = useRef<THREE.Group>(null!);
  // MAHER in Syne 800 is 6.1 em wide (ink, with the -0.04 em spacing). The text sits 8.4 units from the camera and the
  // viewport is measured 6 units away, so the visible width at the text is 1.4 x viewport.width. Portrait screens use
  // width / 5, so the name fills about 87% of the screen width and stays inside both edges (RESP-01).
  const size = viewport.aspect < 1 ? viewport.width / 5 : Math.min(viewport.width / 5.2, viewport.height / 2.4);
  useFrame((state, dt) => {
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, -state.pointer.x * 0.25, 2, dt);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, -state.pointer.y * 0.12, 2, dt);
    const s = 1 + power.current * 0.04;
    group.current.scale.setScalar(s);
  });
  return (
    <group ref={group} position={[0, 0, -2.4]}>
      <Text font={FONT} fontSize={size} letterSpacing={-0.04} color={pal.name} anchorX="center" anchorY="middle" position={[0, size * 0.42, 0]}>
        MAHER
      </Text>
      <Text font={FONT} fontSize={size * 0.42} letterSpacing={0.02} color={pal.role} anchorX="center" anchorY="middle" position={[0, -size * 0.42, 0]}>
        FRONTEND
      </Text>
    </group>
  );
}

// Seeded positions, computed once when the module loads, so rendering stays pure.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SPARK_POSITIONS = (() => {
  const rand = seeded(7);
  const n = 420;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rand() - 0.5) * 16;
    pos[i * 3 + 1] = (rand() - 0.5) * 9;
    pos[i * 3 + 2] = -1 - rand() * 6;
  }
  return pos;
})();

function Sparks({ power, pal }: { power: Power; pal: Palette }) {
  const points = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(SPARK_POSITIONS, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    points.current.rotation.z += dt * (0.01 + power.current * 0.25);
  });
  return (
    <points ref={points} geometry={geo}>
      <pointsMaterial size={0.018} color={pal.sparks} transparent opacity={pal.sparkOpacity} sizeAttenuation />
    </points>
  );
}

export default function HeroScene({ power, active, theme }: { power: Power; active: boolean; theme: Theme }) {
  const pal = PALETTE[theme];
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 6], fov: 34 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={[pal.bg]} />
      <Backdrop power={power} pal={pal} />
      <Sparks power={power} pal={pal} />
      <Core power={power} pal={pal} />
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="ring" color="#4cc3ff" intensity={8} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={4} />
          <Lightformer form="ring" color="#b69cff" intensity={8} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
        </group>
      </Environment>
    </Canvas>
  );
}
