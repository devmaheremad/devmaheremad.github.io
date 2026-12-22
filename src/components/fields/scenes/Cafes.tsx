"use client";

import { useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Motes, noise, seeded, Steam, Studio, surface, Swarm, turned, useLoop, useParts, useStage, W } from "../kit";

// The cup: coffee that keeps swirling, and a ring of beans that never lands.
const BEANS = (() => {
  const r = seeded(21);
  return Array.from({ length: 96 }, (_, i) => ({
    a: (i / 96) * Math.PI * 2 + r() * 0.2,
    r: 2.05 + r() * 1.15,
    y: (r() - 0.5) * 0.9,
    lift: r() * Math.PI * 2,
    x: r() * 6,
    z: r() * 6,
    k: r() > 0.5 ? 1 : -1,
    s: 0.8 + r() * 0.5,
  }));
})();

function bean() {
  const g = mergeVertices(new THREE.SphereGeometry(0.2, 48, 36).deleteAttribute("uv").deleteAttribute("normal"));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 1.15;
    const y = p.getY(i) * 0.8;
    let z = p.getZ(i) * 0.72;
    if (z > 0) {
      z *= 0.42;
      // The crease down the flat side, slightly curved like a real bean.
      const bend = y + Math.sin(x * 9) * 0.012;
      z -= Math.exp(-(bend * bend) / 0.00055) * 0.055;
    }
    x += noise(x * 6, y * 6, z * 6) * 0.01;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Coffee with milk drawn through it: two arms that keep turning. */
function coffee() {
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.42, specularIntensity: 0.35, clearcoat: 0.28, clearcoatRoughness: 0.08, envMapIntensity: 0.55 });
  const uniforms = { uTime: { value: 0 } };
  mat.userData.uniforms = uniforms;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position.xy;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vAt; uniform float uTime;").replace(
      "#include <color_fragment>",
      `float r = length(vAt) / 1.02; float a = atan(vAt.y, vAt.x);
       float wob = .35 * sin(a * 3. + uTime * 2.) * r + .2 * sin(a * 5. - uTime * 3. + r * 9.);
       float arm = sin(a * 2. + 7.5 * pow(r, .55) - uTime * 3. + wob);
       float milk = smoothstep(.15, .62, arm) * smoothstep(1., .72, r) * smoothstep(.0, .12, r);
       float fine = smoothstep(.55, .95, sin(a * 2. + 15. * r - uTime * 3. + wob * 2.)) * .35 * smoothstep(1., .6, r);
       vec3 dark = mix(vec3(.105,.036,.012), vec3(.33,.135,.04), smoothstep(.45, 1., r));
       diffuseColor.rgb = mix(dark, vec3(.86,.66,.44), clamp(milk * .92 + fine, 0., 1.));`,
    );
  };
  mat.customProgramCacheKey = () => "field-coffee";
  return mat;
}

export default function Cafes() {
  const { theme } = useStage();
  const dark = theme === "dark";
  const cup = useRef<THREE.Group>(null!);
  const saucer = useRef<THREE.Group>(null!);
  const parts = useParts(() => {
    const handle = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.02, 0.38, 0),
      new THREE.Vector3(1.48, 0.46, 0),
      new THREE.Vector3(1.66, 0.1, 0),
      new THREE.Vector3(1.44, -0.3, 0),
      new THREE.Vector3(0.86, -0.42, 0),
    ]);
    return {
      cup: turned(
        [[0.001, -0.86], [0.42, -0.86], [0.5, -0.8], [0.52, -0.74], [0.86, -0.46], [1.05, 0.05], [1.12, 0.62], [1.115, 0.66], [1.08, 0.665], [1.05, 0.62], [0.99, 0.08], [0.8, -0.42], [0.45, -0.68], [0.001, -0.7]],
        160,
        180,
      ),
      handle: new THREE.TubeGeometry(handle, 90, 0.095, 24),
      saucer: turned([[0.001, 0], [0.6, 0], [0.72, 0.05], [1.3, 0.13], [1.75, 0.3], [1.78, 0.27], [1.35, 0.06], [0.75, -0.06], [0.62, -0.1], [0.001, -0.1]], 160, 120),
      bean: bean(),
      ceramic: surface({ color: dark ? "#f1ece2" : "#20262e", roughness: 0.2, grain: 16, tint: dark ? "#8a6a4a" : "#e9dfcf", tintAmount: 0.75, tintRange: [0.72, 0.76], clearcoat: 1, clearcoatRoughness: 0.06 }),
      roast: surface({ color: "#5a2c13", roughness: 0.36, grain: 9, relief: 0.5, tint: "#1d0b04", tintAmount: 0.85, patches: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.24 }),
      coffee: coffee(),
      gold: new THREE.MeshPhysicalMaterial({ color: "#e0a85a", metalness: 1, roughness: 0.18 }),
      spoon: lumpySpoon(),
    };
  });
  // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
  useLoop((t, open) => {
    // eslint-disable-next-line react-hooks/immutability -- a shader uniform, changed once per frame outside React
    parts.coffee.userData.uniforms.uTime.value = W * t;
    cup.current.rotation.y = W * t;
    cup.current.rotation.z = Math.sin(W * t) * 0.06;
    cup.current.position.y = 0.12 + open * 0.75 + Math.sin(W * t * 2) * 0.05;
    saucer.current.rotation.y = -W * t;
    saucer.current.position.y = -0.92 - open * 0.35 + Math.sin(W * t * 2 + 1) * 0.03;
  });
  return (
    <Studio colors={["#ffb067", "#ffe2bd"]} sunAt={[4, 6, 3]} floor={-1.55}>
      <group rotation-x={0.42}>
        <group ref={cup}>
          <mesh geometry={parts.cup} material={parts.ceramic} castShadow receiveShadow />
          <mesh geometry={parts.handle} material={parts.ceramic} castShadow receiveShadow />
          <mesh position-y={0.665} rotation-x={Math.PI / 2} material={parts.gold}>
            <torusGeometry args={[1.1, 0.014, 12, 160]} />
          </mesh>
          <mesh position-y={0.5} rotation-x={-Math.PI / 2} material={parts.coffee} receiveShadow>
            <circleGeometry args={[1.045, 128]} />
          </mesh>
        </group>
        <group ref={saucer}>
          <mesh geometry={parts.saucer} material={parts.ceramic} castShadow receiveShadow />
          <mesh position-y={0.292} rotation-x={Math.PI / 2} material={parts.gold}>
            <torusGeometry args={[1.77, 0.014, 12, 180]} />
          </mesh>
          <mesh geometry={parts.spoon} material={parts.gold} position={[0.2, 0.3, 1.32]} rotation={[0.1, 0.25, 0]} castShadow />
        </group>
        <Steam position={[0, 0.55, 0]} width={1.9} height={2.7} color={dark ? "#fff6ea" : "#857b6d"} opacity={dark ? 0.75 : 0.5} />
        <Swarm
          count={BEANS.length}
          geometry={parts.bean}
          material={parts.roast}
          place={(o, i, t, open) => {
            const b = BEANS[i];
            const a = b.a + W * t;
            const r = b.r + open * 0.5 + Math.sin(W * t + b.lift) * 0.12;
            o.position.set(Math.cos(a) * r, b.y * (1 + open) + Math.sin(a * 2 + W * t) * 0.32 + Math.sin(W * t * 2 + b.lift) * 0.08, Math.sin(a) * r);
            o.rotation.set(b.x + b.k * W * t * 2, b.z + W * t, b.x);
            o.scale.setScalar(b.s);
          }}
        />
      </group>
      <Motes count={80} color={dark ? "#ffd2a0" : "#8a5a2c"} size={0.03} area={[7, 5, 4]} opacity={0.6} />
    </Studio>
  );
}

function lumpySpoon() {
  const g = new THREE.SphereGeometry(1, 60, 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // A bowl at one end that thins into the handle.
    const k = x > -0.35 ? THREE.MathUtils.lerp(0.045, 0.05, x) : 0.19 * Math.sqrt(Math.max(0, 1 - ((x + 0.67) / 0.34) ** 2)) + 0.03;
    p.setXYZ(i, x * 0.95, y * 0.02 + (x < -0.35 ? -(0.03 - z * z * 0.03) : 0.02 * x), z * k * 1.5);
  }
  g.computeVertexNormals();
  return g;
}
