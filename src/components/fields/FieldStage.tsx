"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { FieldSlug } from "@/content/fields";
import { gsap, onReady, prefersReducedMotion } from "@/lib/motion";
import { useTheme } from "@/lib/theme";
import { hasWebGL } from "@/lib/webgl";
import type { SceneInput } from "./FieldScene";
import { filmHeight, sideOf, VIEWS } from "./views";

const FieldScene = dynamic(() => import("./FieldScene"), { ssr: false });

// The film is a see-through VP9 made for the dark theme. Safari plays that format on a black box, so there, and in the
// light theme, the still floats instead (fields.css).
const playsFilm = () => !("GestureEvent" in window);

// The 3D stage behind a field's story. The first paint is a still of the scene; with a real graphics card the live scene
// takes over in exactly the same place, and without one a short film of the same scene plays there (or the still floats),
// so it moves everywhere.
// The six panels of the story ([data-panel] inside the same [data-story]) change as the page scrolls.
export default function FieldStage({ slug, rtl, labels }: { slug: FieldSlug; rtl: boolean; labels: { hold: string; play: string } }) {
  const root = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const stand = useRef<HTMLDivElement>(null);
  const step = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const speed = useRef(1);
  const [input] = useState<SceneInput>(() => ({ step, pointer, speed }));
  const theme = useTheme();
  const [mode, setMode] = useState<"still" | "live" | "film">("still");
  const [drawn, setDrawn] = useState(false);
  const [active, setActive] = useState(true);
  const [held, setHeld] = useState(false);

  // Decided in the browser, once the page is readable: the scene never delays the text.
  useEffect(() => onReady(() => setMode(hasWebGL() ? "live" : "film")), []);

  // ---- scroll: which screen of the story is in view ----
  useEffect(() => {
    const story = root.current!.closest<HTMLElement>("[data-story]")!;
    const panels = [...story.querySelectorAll<HTMLElement>("[data-panel]")];
    const last = panels.length - 1;
    const calm = prefersReducedMotion();
    let shown = 0;
    let top = 0;
    let run = 1;
    let raf = 0;
    const measure = () => {
      const box = story.getBoundingClientRect();
      top = box.top + window.scrollY;
      run = Math.max(1, box.height - window.innerHeight);
      update();
    };
    // One gesture for both texts: the old one leaves upward while the new one arrives from below, on its own time.
    const show = (n: number) => {
      const from = panels[shown];
      const to = panels[n];
      const dir = n > shown ? 1 : -1;
      shown = n;
      panels.forEach((p) => p !== from && p !== to && gsap.set(p, { opacity: 0, y: 0, overwrite: true }));
      gsap.to(from, { opacity: 0, y: calm ? 0 : -46 * dir, duration: calm ? 0.25 : 0.5, ease: "power2.in", overwrite: true });
      gsap.fromTo(to, { opacity: 0, y: calm ? 0 : 60 * dir }, { opacity: 1, y: 0, duration: calm ? 0.4 : 1, delay: calm ? 0 : 0.18, ease: "expo.out", overwrite: true });
      panels.forEach((p, i) => (p.dataset.on = i === n ? "1" : "0"));
      story.dataset.step = String(n);
    };
    const update = () => {
      raf = 0;
      const at = gsap.utils.clamp(0, last, ((window.scrollY - top) / run) * last);
      step.current = at;
      const n = Math.round(at);
      if (n !== shown) show(n);
    };
    const scroll = () => void (raf ||= requestAnimationFrame(update));
    // A link reached with the keyboard brings its own screen into view.
    const focus = (e: FocusEvent) => {
      const n = panels.findIndex((p) => p.contains(e.target as Node));
      if (n >= 0 && n !== shown) window.scrollTo({ top: top + (run * n) / last });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    story.addEventListener("focusin", focus);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      story.removeEventListener("focusin", focus);
      gsap.killTweensOf(panels);
    };
  }, [slug]);

  // ---- the pointer leans the camera a little ----
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // ---- nothing is drawn while the stage is off the screen ----
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // ---- pace: calm for visitors who asked for less motion, still when held ----
  useEffect(() => {
    const pace = held ? 0 : prefersReducedMotion() ? 0.4 : 1;
    const t = gsap.to(speed, { current: pace, duration: 0.9, ease: "power2.out" });
    root.current!.closest<HTMLElement>("[data-field]")?.toggleAttribute("data-held", held);
    return () => void t.kill();
  }, [held]);

  // ---- the film plays while in view ----
  useEffect(() => {
    const v = film.current;
    if (!v) return void stand.current?.removeAttribute("data-film");
    v.playbackRate = prefersReducedMotion() ? 0.6 : 1;
    if (active && !held) v.play().catch(() => {});
    else v.pause();
  }, [mode, active, held, theme]);

  // ---- the light behind the scene, the still and the film move across the screen as the live camera does (Rig) ----
  useEffect(() => {
    const pin = root.current!.parentElement!;
    if (!active) return;
    const { views } = VIEWS[slug];
    const end = views.length - 1;
    const now = { x: Number(pin.style.getPropertyValue("--side") || 1), s: Number(pin.style.getPropertyValue("--zoom") || 1) };
    let written = "";
    let last = performance.now();
    let raf = 0;
    const draw = (t: number) => {
      const i = Math.min(end - 1, Math.floor(step.current));
      const k = gsap.utils.clamp(0, 1, (step.current - i - 0.12) / 0.76);
      const e = k * k * k * (k * (k * 6 - 15) + 10);
      const pull = 1 - Math.exp((-3.2 * Math.min(400, t - last)) / 1000);
      last = t;
      now.x += (sideOf(i) + (sideOf(i + 1) - sideOf(i)) * e - now.x) * pull;
      // The film is flat: it comes closer less than the camera does, so it stays sharp and clear of the text.
      const near = views[i].near + (views[i + 1].near - views[i].near) * e;
      now.s += ((near < 1 ? 1 + (1 / near - 1) * 0.3 : 1 / near) - now.s) * pull;
      const next = `${now.x.toFixed(3)} ${now.s.toFixed(3)}`;
      if (next !== written) {
        written = next;
        pin.style.setProperty("--side", now.x.toFixed(3));
        pin.style.setProperty("--zoom", now.s.toFixed(3));
        pin.style.setProperty("--lift", (step.current > end - 1 ? Math.max(0, 1 - Math.abs(now.x)) : 0).toFixed(3));
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active, slug]);

  const onFirstFrame = useCallback(() => setDrawn(true), []);
  const onTooSlow = useCallback(() => {
    setDrawn(false);
    setMode("film");
  }, []);

  const [fw, fh] = VIEWS[slug].fit;
  const k = filmHeight(slug);
  const at = { "--fw": k / fw, "--fh": k / fh } as CSSProperties;
  const base = `/fields/${slug}`;
  return (
    <div ref={root} className="field-stage">
      <div aria-hidden className="field-sky" />
      <div aria-hidden ref={stand} className="field-stand" data-gone={mode === "live" && drawn ? "" : undefined} style={at}>
        {/* Both themes are in the HTML and CSS shows one, so the right still is there on the first paint. */}
        <picture className="field-still field-still-dark">
          <img src={`${base}-dark.webp`} alt="" width={960} height={720} fetchPriority="high" />
        </picture>
        <picture className="field-still field-still-light">
          <img src={`${base}-light.webp`} alt="" width={960} height={720} loading="lazy" />
        </picture>
        {mode === "film" && theme === "dark" && playsFilm() && (
          <video
            ref={film}
            className="field-film"
            src={`${base}-dark.webm`}
            muted
            loop
            playsInline
            preload="auto"
            tabIndex={-1}
            onPlaying={(e) => e.currentTarget.parentElement?.setAttribute("data-film", "")}
          />
        )}
      </div>
      {mode === "live" && (
        <div aria-hidden className="field-live" data-drawn={drawn ? "" : undefined}>
          <FieldScene slug={slug} input={input} theme={theme} active={active} rtl={rtl} onFirstFrame={onFirstFrame} onTooSlow={onTooSlow} />
        </div>
      )}
      <div aria-hidden className="field-scrim" />
      <button type="button" className="field-hold" aria-pressed={held} onClick={() => setHeld((h) => !h)}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden fill="currentColor">
          {held ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}
        </svg>
        <span>{held ? labels.play : labels.hold}</span>
      </button>
    </div>
  );
}
