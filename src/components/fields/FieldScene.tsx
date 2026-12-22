"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import type { FieldSlug } from "@/content/fields";
import type { Theme } from "@/lib/theme";
import { StageContext, useStage, type StageState } from "./kit";
import { filmHeight, sideOf, VIEWS } from "./views";

// Each scene is its own chunk: a visitor downloads the one of the page they opened.
const SCENES = {
  restaurants: lazy(() => import("./scenes/Restaurants")),
  "fast-food": lazy(() => import("./scenes/FastFood")),
  cafes: lazy(() => import("./scenes/Cafes")),
  sweets: lazy(() => import("./scenes/Sweets")),
  clinics: lazy(() => import("./scenes/Clinics")),
  beauty: lazy(() => import("./scenes/Beauty")),
  gyms: lazy(() => import("./scenes/Gyms")),
  hotels: lazy(() => import("./scenes/Hotels")),
  shops: lazy(() => import("./scenes/Shops")),
} satisfies Record<FieldSlug, unknown>;

const FOV = 30;
const TAN = Math.tan((FOV * Math.PI) / 360) * 2;

export type SceneInput = {
  /** The screen of the story in view: 0 the opening, 5 the last one, fractions in between. */
  step: MutableRefObject<number>;
  /** The pointer, -1 to 1 on both axes. */
  pointer: MutableRefObject<{ x: number; y: number }>;
  /** How fast the loop runs: 1, slower with reduced motion, 0 when the visitor holds it. */
  speed: MutableRefObject<number>;
  /** Only while the stand-in films are made (scripts/film): the moment to draw, in seconds. The scene then stands in the middle. */
  film?: MutableRefObject<number>;
};

function Rig({ slug, input, stage, rtl, onFirstFrame }: { slug: FieldSlug; input: SceneInput; stage: Omit<StageState, "theme" | "quality">; rtl: boolean; onFirstFrame: () => void }) {
  const { camera } = useThree();
  const now = useRef({ turn: 0, rise: 0, near: 1, y: 0, side: 1, ready: false, frames: 0 });
  const light = useStage().theme === "light";
  /* eslint-disable react-hooks/immutability -- the renderer and the scene's clock live outside React and change once per frame */
  useFrame(({ size, gl }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const move = Math.min(rawDt, 0.4);
    gl.toneMappingExposure = light ? 0.86 : 1.05;
    const { fit, views } = VIEWS[slug];
    const s = now.current;
    stage.time.current = input.film ? input.film.current : stage.time.current + dt * input.speed.current;

    // Each view holds while its text is read, and the move to the next one happens between two screens.
    const at = THREE.MathUtils.clamp(input.step.current, 0, views.length - 1);
    const i = Math.min(views.length - 2, Math.floor(at));
    const k = THREE.MathUtils.smootherstep(at - i, 0.12, 0.88);
    const mix = (a: number, b: number) => a + (b - a) * k;
    const [a, b] = [views[i], views[i + 1]];
    const portrait = size.width / size.height < 1;

    const target = {
      turn: mix(a.turn, b.turn) + input.pointer.current.x * 0.16,
      rise: mix(a.rise, b.rise) + input.pointer.current.y * 0.08,
      // Closer, but never so close that the scene reaches the text beside it.
      near: mix(a.near, b.near) < 1 && !portrait ? 1 - (1 - mix(a.near, b.near)) * 0.65 : mix(a.near, b.near),
      y: mix(a.y ?? 0, b.y ?? 0),
      side: mix(sideOf(i), sideOf(i + 1)),
    };
    const ease = s.ready ? 3.2 : 1000;
    s.turn = THREE.MathUtils.damp(s.turn, target.turn, ease, move);
    s.rise = THREE.MathUtils.damp(s.rise, target.rise, ease, move);
    s.near = THREE.MathUtils.damp(s.near, target.near, ease, move);
    s.y = THREE.MathUtils.damp(s.y, target.y, ease, move);
    s.side = THREE.MathUtils.damp(s.side, target.side, ease, move);
    stage.open.current = THREE.MathUtils.damp(stage.open.current, mix(a.open, b.open), ease, move);
    stage.progress.current = at / (views.length - 1);
    s.ready = true;

    // Far enough back for the whole scene to fit beside the text, or above it on a phone.
    const aspect = size.width / size.height;
    const roomX = portrait ? 1.06 : 0.6;
    const roomY = portrait ? 0.56 : 0.9;
    const distance = Math.max(fit[0] / (TAN * aspect * roomX), fit[1] / (TAN * roomY)) * s.near;
    const cam = camera as THREE.PerspectiveCamera;
    if (input.film) {
      const far = filmHeight(slug) / TAN;
      cam.position.set(Math.sin(s.turn) * Math.cos(s.rise) * far, Math.sin(s.rise) * far + s.y, Math.cos(s.turn) * Math.cos(s.rise) * far);
      cam.lookAt(0, s.y, 0);
      s.frames++;
      return onFirstFrame();
    }
    cam.position.set(Math.sin(s.turn) * Math.cos(s.rise) * distance, Math.sin(s.rise) * distance + s.y, Math.cos(s.turn) * Math.cos(s.rise) * distance);
    cam.lookAt(0, s.y, 0);
    const shiftX = portrait ? 0 : s.side * (rtl ? -1 : 1) * 0.215;
    // The last screen has its text under the scene, so the scene moves up.
    const shiftY = portrait ? 0.19 : at > views.length - 2 ? Math.max(0, 1 - Math.abs(s.side)) * 0.12 : 0;
    cam.setViewOffset(size.width, size.height, -shiftX * size.width, shiftY * size.height, size.width, size.height);

    if (s.frames++ === 2) onFirstFrame();
  }, -1);
  return null;
}

/** Tells the page when even the lightest version stutters (a machine without a real graphics card). */
function Watch({ lowest, onTooSlow }: { lowest: boolean; onTooSlow: () => void }) {
  const seen = useRef({ time: 0, frames: 0, done: false });
  useFrame((_, dt) => {
    const s = seen.current;
    if (!lowest || s.done) return;
    // A tab coming back from the background reports one very long frame: skip it.
    if (dt > 1.5) return;
    s.time += dt;
    s.frames += 1;
    if (s.time < 3) return;
    if (s.frames / s.time < 16) {
      s.done = true;
      onTooSlow();
    }
    s.time = 0;
    s.frames = 0;
  });
  return null;
}

export default function FieldScene({
  slug,
  input,
  theme,
  active,
  rtl,
  onFirstFrame,
  onTooSlow,
  children,
}: {
  slug: FieldSlug;
  input: SceneInput;
  theme: Theme;
  active: boolean;
  rtl: boolean;
  onFirstFrame: () => void;
  onTooSlow: () => void;
  children?: ReactNode;
}) {
  // The scene only mounts in the browser (ssr: false), so window is there.
  const [phone] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const [factor, setFactor] = useState(phone ? 0.6 : 0.8);
  const quality = input.film ? 2 : factor > 0.65 ? 2 : factor > 0.3 ? 1 : 0;
  // Up to two real pixels per CSS pixel: on a 4K screen that is the panel's full resolution.
  const dpr = THREE.MathUtils.lerp(0.7, Math.min(window.devicePixelRatio || 1, 2), Math.min(1, factor * 1.25));
  const time = useRef(0);
  const progress = useRef(0);
  const open = useRef(0);
  const stage = useMemo<StageState>(() => ({ time, progress, open, theme, quality }), [theme, quality]);
  const Scene = SCENES[slug];
  useEffect(() => () => THREE.Cache.clear(), []);
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={input.film ? 1 : dpr}
      shadows="percentage"
      camera={{ fov: FOV, near: 0.1, far: 80, position: [0, 0, 12] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!input.film }}
      aria-hidden
    >
      <PerformanceMonitor factor={factor} step={0.2} flipflops={4} onChange={({ factor: f }) => setFactor(Math.round(f * 10) / 10)} />
      <StageContext value={stage}>
        <Suspense fallback={null}>
          <Rig slug={slug} input={input} stage={{ time, progress, open }} rtl={rtl} onFirstFrame={onFirstFrame} />
          <Scene key={theme} />
          <Watch lowest={factor <= 0.2} onTooSlow={onTooSlow} />
          {children}
        </Suspense>
      </StageContext>
    </Canvas>
  );
}
