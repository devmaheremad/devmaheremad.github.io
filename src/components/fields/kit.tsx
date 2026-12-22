"use client";

// The shared studio of the field scenes: one clock, one light rig, one surface material and the particles. Every shape
// is built in code and every surface detail is computed in the shader, so the scenes load no models or textures and
// stay sharp at any resolution, 4K included.
import { createContext, useContext, useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import type { Theme } from "@/lib/theme";

// Everything moves in whole turns of one loop, so a scene comes back to its first frame without a seam.
export const LOOP = 12;
export const W = (Math.PI * 2) / LOOP;

export type StageState = {
  /** Seconds since the start, already slowed down or held by the visitor's settings. */
  time: MutableRefObject<number>;
  /** 0 at the first screen of the story, 1 at its last one. */
  progress: MutableRefObject<number>;
  /** How far the scene is taken apart, 0 to 1. */
  open: MutableRefObject<number>;
  theme: Theme;
  /** 2 on fast machines, 0 on slow ones. */
  quality: number;
};
export const StageContext = createContext<StageState | null>(null);
export function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("useStage needs the field stage around it");
  return stage;
}

/** Runs every frame with the loop's time and the smoothed opening of the scene. */
export function useLoop(run: (t: number, open: number, dt: number) => void) {
  const { time, open } = useStage();
  useFrame((_, dt) => run(time.current, open.current, Math.min(dt, 0.1)));
}

export const smooth = (x: number, a = 0, b = 1) => THREE.MathUtils.smoothstep(x, a, b);
/** 0 → 1 → 0 once per loop, with soft ends. */
export const pulse = (t: number, shift = 0, turns = 1) => 0.5 - 0.5 * Math.cos(W * turns * t + shift);

/** The same "random" numbers on every render. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const perlin = new ImprovedNoise();
export const noise = (x: number, y: number, z: number) => perlin.noise(x, y, z);

/** Pushes the points of a closed shape in and out from its centre and smooths the result: bread, meat, fruit, rock. */
export function lumpy(source: THREE.BufferGeometry, amount: number, scale: number, seed = 0, squash = 1) {
  source.deleteAttribute("uv");
  source.deleteAttribute("normal");
  const geo = mergeVertices(source, 1e-3);
  source.dispose();
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      noise(v.x * scale + seed, v.y * scale * squash + seed * 1.7, v.z * scale - seed) +
      0.5 * noise(v.x * scale * 2.3 - seed, v.y * scale * 2.3 * squash, v.z * scale * 2.3 + seed);
    const len = v.length() || 1;
    v.multiplyScalar(1 + (n * amount) / len);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** A turned shape from [radius, height] pairs, smoothed by a curve through them. */
export function turned(points: [number, number][], segments = 96, detail = 64, arc = Math.PI * 2, from = 0) {
  const curve = new THREE.CatmullRomCurve3(points.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
  const outline = curve.getPoints(detail).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
  return new THREE.LatheGeometry(outline, segments, from, arc);
}

type SurfaceOptions = THREE.MeshPhysicalMaterialParameters & {
  /** Size of the pattern: higher is finer. */
  grain?: number;
  /** Relief of the pattern on the surface: 1 is about as steep as it is wide, whatever the grain. */
  relief?: number;
  /** A second colour that the pattern mixes in, and how much of it. */
  tint?: THREE.ColorRepresentation;
  tintAmount?: number;
  /** Where the tint starts and is full, 0 to 1. */
  tintRange?: [number, number];
  /** Rough and shiny patches. */
  patches?: number;
  /** Heat in the cracks, for coal. */
  heat?: THREE.ColorRepresentation;
  /** Makes the pattern travel, for water. */
  flow?: number;
};

const NOISE = /* glsl */ `
float fHash(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float fNoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(fHash(i),fHash(i+vec3(1,0,0)),f.x),mix(fHash(i+vec3(0,1,0)),fHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(fHash(i+vec3(0,0,1)),fHash(i+vec3(1,0,1)),f.x),mix(fHash(i+vec3(0,1,1)),fHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fFbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*fNoise(p); p=p*2.03+7.1; a*=.5; } return s/.9375; }
`;

const FRAGMENT_HEAD = /* glsl */ `
varying vec3 vObj;
uniform float uGrain, uRelief, uTintAmount, uPatches, uTime, uHeatOn;
uniform vec2 uTintRange, uFlow;
uniform vec3 uTint, uHeat;
${NOISE}
vec3 fAt(){ return vObj * uGrain + vec3(sin(uTime) * uFlow.x, cos(uTime) * uFlow.y, sin(uTime + 1.7) * uFlow.x); }
`;

/** A physical material whose colour, gloss and relief carry a fine pattern computed for every pixel. */
export function surface({
  grain = 6,
  relief = 0,
  tint = "#000000",
  tintAmount = 0,
  tintRange = [0.4, 0.7],
  patches = 0,
  heat,
  flow = 0,
  ...material
}: SurfaceOptions) {
  const mat = new THREE.MeshPhysicalMaterial(material);
  const uniforms = {
    uGrain: { value: grain },
    uRelief: { value: (relief * 0.42) / (grain * 1.9) },
    uTint: { value: new THREE.Color(tint) },
    uTintAmount: { value: tintAmount },
    uTintRange: { value: new THREE.Vector2(...tintRange) },
    uPatches: { value: patches },
    uTime: { value: 0 },
    uHeatOn: { value: heat ? 1 : 0 },
    uHeat: { value: new THREE.Color(heat ?? "#000000") },
    uFlow: { value: new THREE.Vector2(flow, flow) },
  };
  mat.userData.uniforms = uniforms;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vObj = position;
        #ifdef USE_INSTANCING
          vObj += vec3(float(gl_InstanceID % 23) * 3.17);
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAGMENT_HEAD}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float fN = fFbm(fAt());
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint, smoothstep(uTintRange.x, uTintRange.y, fN) * uTintAmount);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (fN - .5) * uPatches, .03, 1.);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        if (uRelief > 0.) {
          float fH = fFbm(fAt() * 1.9);
          vec3 fX = dFdx(-vViewPosition), fY = dFdy(-vViewPosition);
          vec3 fR1 = cross(fY, normal), fR2 = cross(normal, fX);
          float fD = dot(fX, fR1) * faceDirection;
          vec3 fG = sign(fD) * (dFdx(fH) * fR1 + dFdy(fH) * fR2);
          normal = normalize(abs(fD) * normal - uRelief * fG);
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        if (uHeatOn > .5) {
          float fC = smoothstep(.42, .72, fFbm(vObj * uGrain * .6 + 3.));
          float fF = .65 + .35 * sin(uTime * 3. + fC * 9. + vObj.x * 2.);
          totalEmissiveRadiance += uHeat * fC * fC * fF * 3.2;
        }`,
      );
  };
  mat.customProgramCacheKey = () => "field-surface";
  return mat;
}

/** Builds geometries and materials once and frees them with the scene. */
export function useParts<T extends Record<string, unknown>>(build: () => T): T {
  // The parts never depend on props: each scene builds its set once.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `build` is an inline function, a new one on every render
  const parts = useMemo(() => build(), []);
  useEffect(
    () => () => {
      for (const part of Object.values(parts).flat())
        if (part && typeof (part as { dispose?: unknown }).dispose === "function") (part as { dispose(): void }).dispose();
    },
    [parts],
  );
  return parts;
}

/** Moves the pattern of a `surface` material with the loop. */
export function useFlow(material: THREE.Material, turns = 1) {
  useLoop((t) => {
    // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
    material.userData.uniforms.uTime.value = W * turns * t;
  });
}

/** Many copies of one shape, each placed by `place` on every frame. */
export function Swarm({
  count,
  geometry,
  material,
  place,
  colors,
  shadow = true,
}: {
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  place: (o: THREE.Object3D, i: number, t: number, open: number) => void;
  colors?: readonly string[];
  shadow?: boolean;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    if (!colors) return;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, c.set(colors[i % colors.length]));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [colors, count]);
  useLoop((t, open) => {
    for (let i = 0; i < count; i++) {
      place(dummy, i, t, open);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[geometry, material, count]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />
  );
}

/** Embers, dust, flour or sugar: soft dots that rise or fall and drift, computed on the graphics card. */
export function Motes({
  count = 160,
  color,
  size = 0.05,
  area = [6, 5, 4],
  center = [0, 0, 0],
  turns = 1,
  sway = 0.35,
  opacity = 1,
  glow = false,
}: {
  count?: number;
  color: THREE.ColorRepresentation;
  size?: number;
  area?: [number, number, number];
  center?: [number, number, number];
  /** Trips from bottom to top per loop. Negative falls. */
  turns?: number;
  sway?: number;
  opacity?: number;
  glow?: boolean;
}) {
  const geometry = useMemo(() => {
    const rand = seeded(count + 11);
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(count * 3);
    const extra = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      seeds.set([rand(), rand(), rand()], i * 3);
      extra.set([rand(), 1 + Math.floor(rand() * 2)], i * 2);
    }
    g.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
    g.setAttribute("extra", new THREE.BufferAttribute(extra, 2));
    return g;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: {
          uT: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uArea: { value: new THREE.Vector3(...area) },
          uSize: { value: size },
          uSway: { value: sway },
          uOpacity: { value: opacity },
          uTurns: { value: turns },
          uScale: { value: 1 },
        },
        vertexShader: /* glsl */ `
          attribute vec2 extra; uniform float uT, uSize, uSway, uTurns, uScale; uniform vec3 uArea; varying float vA;
          void main(){
            float y = fract(position.y + uT * uTurns * extra.y);
            float a = 6.2831853 * (position.x + uT * extra.y);
            vec3 p = vec3(position.x - .5, y - .5, position.z - .5) * uArea;
            p.x += sin(a) * uSway; p.z += cos(a + position.z * 6.) * uSway;
            vA = smoothstep(0., .15, y) * (1. - smoothstep(.55, 1., y)) * (.35 + .65 * extra.x);
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (.4 + extra.x) * uScale / -mv.z;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uOpacity; varying float vA;
          void main(){
            float d = length(gl_PointCoord - .5);
            gl_FragColor = vec4(uColor, smoothstep(.5, .1, d) * vA * uOpacity);
            #include <colorspace_fragment>
          }`,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `area` is a literal in the scenes; the rest never changes after mounting
    [color, glow, opacity],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  const { time } = useStage();
  useFrame(({ size: view, gl, camera }) => {
    const cam = camera as THREE.PerspectiveCamera;
    // eslint-disable-next-line react-hooks/immutability -- shader uniforms, changed once per frame outside React
    material.uniforms.uT.value = (time.current / LOOP) % 1;
    material.uniforms.uScale.value = (view.height * gl.getPixelRatio()) / (2 * Math.tan((cam.fov * Math.PI) / 360));
  });
  return <points geometry={geometry} material={material} position={center} frustumCulled={false} />;
}

/** Steam or smoke: a few soft sheets that face the camera, their wisps climbing without end. */
export function Steam({
  position = [0, 0, 0],
  width = 1.6,
  height = 2.6,
  color,
  opacity = 0.5,
}: {
  position?: [number, number, number];
  width?: number;
  height?: number;
  color: THREE.ColorRepresentation;
  opacity?: number;
}) {
  const mesh = useRef<THREE.Mesh>(null!);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uT: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        // The wisps repeat every whole unit of height, so the climb has no visible restart.
        fragmentShader: /* glsl */ `
          uniform float uT, uOpacity; uniform vec3 uColor; varying vec2 vUv;
          ${NOISE}
          float layer(vec2 p, float k){ float f = fract(uT * k); float a = fFbm(vec3(p.x * 3., p.y * 2.2 - f * 6., 1.)); float b = fFbm(vec3(p.x * 3., p.y * 2.2 - (f - 1.) * 6., 1.)); return mix(b, a, smoothstep(0., 1., 1. - f)); }
          void main(){
            vec2 p = vUv; float bend = (fNoise(vec3(p.y * 2.5 - uT * 0., 3., 1.)) - .5) * .35 * p.y + sin(p.y * 4. - uT * 6.2831853) * .06 * p.y;
            p.x += bend;
            float w = mix(.12, .42, p.y);
            float body = smoothstep(w, 0., abs(p.x - .5));
            float n = layer(p, 1.);
            float a = body * smoothstep(.38, .78, n) * smoothstep(0., .12, p.y) * (1. - smoothstep(.45, 1., p.y));
            gl_FragColor = vec4(uColor, a * uOpacity);
            #include <colorspace_fragment>
          }`,
      }),
    [color, opacity],
  );
  useEffect(() => () => material.dispose(), [material]);
  const { time } = useStage();
  // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
  useFrame(({ camera }) => {
    // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
    material.uniforms.uT.value = (time.current / LOOP) % 1;
    mesh.current.rotation.y = Math.atan2(camera.position.x - mesh.current.position.x, camera.position.z - mesh.current.position.z);
  });
  return (
    <mesh ref={mesh} position={[position[0], position[1] + height / 2, position[2]]} material={material} renderOrder={3}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}

/** Long soft lights that travel around the object, so highlights keep sliding over every glossy surface. */
function MovingLights({ colors }: { colors: [string, string] }) {
  const group = useRef<THREE.Group>(null!);
  useLoop((t) => {
    group.current.rotation.y = W * t;
  });
  return (
    <group ref={group}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation-y={(i * Math.PI * 2) / 3}>
          <Lightformer form="rect" intensity={i === 0 ? 5 : 3} color={i === 0 ? "#ffffff" : colors[i - 1]} position={[0, 1.2, -6]} scale={[0.9, 7, 1]} />
        </group>
      ))}
    </group>
  );
}

/** The studio: a big soft light above, a fill, lights that travel, one sun with a soft shadow. */
export function Studio({
  colors,
  sun = 2.2,
  sunColor = "#fff4e4",
  sunAt = [3.5, 6, 4],
  fill = 1,
  floor = -1.5,
  shadow = 0.45,
  children,
}: {
  colors: [string, string];
  sun?: number;
  sunColor?: string;
  sunAt?: [number, number, number];
  fill?: number;
  /** Height of the invisible floor that catches the shadow. `null` for none. */
  floor?: number | null;
  shadow?: number;
  children?: ReactNode;
}) {
  const { theme, quality } = useStage();
  const light = theme === "light";
  return (
    <>
      <directionalLight
        castShadow
        position={sunAt}
        intensity={sun * (light ? 1.15 : 1)}
        color={sunColor}
        shadow-mapSize={quality > 0 ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 20]} />
      </directionalLight>
      <Environment frames={quality > 0 ? Infinity : 1} resolution={quality > 1 ? 256 : 128} environmentIntensity={fill * (light ? 1.1 : 0.95)}>
        <color attach="background" args={[light ? "#b9b4a8" : "#0b0c12"]} />
        <Lightformer form="rect" intensity={light ? 3.4 : 2.6} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[9, 9, 1]} />
        <Lightformer form="circle" intensity={2.4} color={colors[0]} position={[-7, 1, 3]} rotation-y={Math.PI / 2} scale={4} />
        <Lightformer form="circle" intensity={2} color={colors[1]} position={[7, 0, 2]} rotation-y={-Math.PI / 2} scale={4} />
        <MovingLights colors={colors} />
      </Environment>
      {floor !== null && (
        <mesh rotation-x={-Math.PI / 2} position-y={floor} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial transparent opacity={shadow * (light ? 0.6 : 1)} />
        </mesh>
      )}
      {children}
    </>
  );
}
