"use client";
// Not part of the site: the page the stand-in films are drawn on. scripts/film/film.mjs says how to use it.
import { useThree } from "@react-three/fiber";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { FieldSlug } from "@/content/fields";

const FieldScene = dynamic(() => import("@/components/fields/FieldScene"), { ssr: false });
type Win = Window & { __draw?: (t: number) => Promise<string> };

export default function Lab() {
  const step = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const speed = useRef(1);
  const film = useRef(0);
  const [q, setQ] = useState<{ slug: FieldSlug; theme: "dark" | "light"; film: boolean } | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    step.current = Number(p.get("step") ?? 0);
    const id = setTimeout(() => setQ({ slug: (p.get("s") ?? "cafes") as FieldSlug, theme: (p.get("theme") ?? "dark") as "dark", film: p.has("film") }), 0);
    return () => clearTimeout(id);
  }, []);
  return (
    <div id="lab" style={{ position: "fixed", inset: 0, zIndex: 999, background: q?.film ? "transparent" : q?.theme === "light" ? "#f3f1ea" : "#07070a" }}>
      {q && (
        <FieldScene
          slug={q.slug}
          theme={q.theme}
          input={{ step, pointer, speed, film: q.film ? film : undefined }}
          active={!q.film}
          rtl={false}
          onFirstFrame={() => document.body.setAttribute("data-ready", "1")}
          onTooSlow={() => {}}
        >
          <Draw film={film} />
        </FieldScene>
      )}
    </div>
  );
}

function Draw({ film }: { film: { current: number } }) {
  const { advance, gl } = useThree();
  useEffect(() => {
    let n = 0;
    (window as Win).__draw = (t) => {
      film.current = t;
      advance((n += 1 / 24) * 1000);
      return new Promise((done) =>
        gl.domElement.toBlob((b) => {
          const r = new FileReader();
          r.onload = () => done(String(r.result).split(",")[1]);
          r.readAsDataURL(b!);
        }, "image/png"),
      );
    };
  }, [advance, gl, film]);
  return null;
}
