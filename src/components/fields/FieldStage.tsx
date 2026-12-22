"use client";

import { useEffect, useRef, useState } from "react";
import type { FieldSlug } from "@/content/fields";
import { PHOTO_COUNT, stagePhoto } from "@/lib/field-photos";
import { gsap, onReady, prefersReducedMotion } from "@/lib/motion";
import { posesFor, type Pose, type Room, sideOf } from "./poses";

const PHOTOS = Array.from({ length: PHOTO_COUNT }, (_, n) => n);
const clamp = gsap.utils.clamp;

// The stage behind a field's story: five photos hang in a room, the one that belongs to the screen being read is large,
// the next ones wait in front of it as small cards, and scrolling brings each to its place (poses.ts). They never stop
// drifting. Only transforms and opacity change, so the browser moves them without drawing them again.
// The six panels of the story ([data-panel] inside the same [data-story]) change as the page scrolls.
export default function FieldStage({ slug, rtl, labels }: { slug: FieldSlug; rtl: boolean; labels: { hold: string; play: string } }) {
  const root = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const step = useRef(0);
  const speed = useRef(1);
  // Photos that are decoded and may be shown. The first one is part of the page itself.
  const decoded = useRef(new Set<number>());
  const [rest, setRest] = useState(false);
  const [active, setActive] = useState(true);
  const [held, setHeld] = useState(false);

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
      const at = clamp(0, last, ((window.scrollY - top) / run) * last);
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
  }, []);

  // ---- the other four photos load once the page has opened ----
  useEffect(() => {
    let timer = 0;
    const stop = onReady(() => (timer = window.setTimeout(() => setRest(true), 500)));
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);

  // ---- nothing moves while the stage is off the screen ----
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

  // ---- the room: where every photo hangs, frame by frame ----
  const clock = useRef(0);
  const cam = useRef(0);
  const opened = useRef(0);
  const grown = useRef(PHOTOS.map((n) => (n ? 0 : 1)));
  useEffect(() => {
    if (!active) return;
    const stage = root.current!;
    const story = stage.closest<HTMLElement>("[data-story]")!;
    const imgs = frames.current.map((f) => f!.firstElementChild as HTMLElement);
    const calm = prefersReducedMotion();
    const sway = calm ? 0.5 : 1;
    const dir = rtl ? -1 : 1;
    let room: Room;
    let poses: Pose[][];
    let ready = false;
    const stop = onReady(() => (ready = true));

    const measure = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const tall = W <= H;
      if (tall) {
        // On a phone the photo takes the space the longest text leaves free (offsetTop ignores the texts' own movement).
        const tops = [...story.querySelectorAll<HTMLElement>("[data-panel]")].map((p) => (p.firstElementChild as HTMLElement).offsetTop);
        stage.style.setProperty("--room", `${Math.round(Math.min(...tops))}px`);
      }
      const box = frames.current[0]!;
      room = { W, H, w: box.offsetWidth, h: box.offsetHeight, tall };
      poses = posesFor(room);
    };

    const pointer = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm) return;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };

    const draw = (_: number, delta: number) => {
      // The drift never skips after a pause of the browser; the way to a new place keeps real time, also on a slow machine.
      const pull = (rate: number) => 1 - Math.exp((-Math.min(delta, 250) / 1000) * rate);
      const t = (clock.current += (Math.min(delta, 60) / 1000) * speed.current);
      // The scroll sets the place on the path; the room follows on its own time, so a wheel notch never shows as a step.
      const i = Math.min(poses.length - 2, Math.floor(step.current));
      const k = clamp(0, 1, (step.current - i - 0.1) / 0.8);
      cam.current += (i + k * k * k * (k * (k * 6 - 15) + 10) - cam.current) * pull(5);
      if (ready) opened.current += (1 - opened.current) * pull(2.4);
      const closed = 1 - opened.current;
      lean.x += (pointer.x - lean.x) * pull(3);
      lean.y += (pointer.y - lean.y) * pull(3);

      const a = Math.min(poses.length - 2, Math.floor(cam.current));
      const e = cam.current - a;
      const mix = (from: number, to: number) => from + (to - from) * e;
      for (const n of PHOTOS) {
        const el = frames.current[n]!;
        const p = poses[a][n];
        const q = poses[a + 1][n];
        if (decoded.current.has(n)) grown.current[n] += (1 - grown.current[n]) * pull(2.6);
        const g = grown.current[n];
        // A photo that leaves stays whole until it is out of the picture; one that arrives is there early.
        const seen = p.o === q.o ? p.o : p.o ? 1 - clamp(0, 1, (e - 0.72) / 0.28) : clamp(0, 1, e / 0.3);
        if (seen * g < 0.004) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          continue;
        }
        const size = mix(p.size, q.size);
        // Small cards hang closer to the reader, so they drift and follow the pointer more.
        const near = 1.9 - size;
        const phase = n * 1.7;
        const x = mix(p.x, q.x) * dir + ((Math.sin(t * 0.5 + phase) - Math.sin(phase)) * sway * 0.008 - lean.x * 0.012) * room.w * near;
        const y = mix(p.y, q.y) + ((Math.sin(t * 0.63 + phase * 2) - Math.sin(phase * 2)) * sway * 0.012 - lean.y * 0.01) * room.h * near + (1 - g) * room.h * 0.12;
        const tilt = 1.5 + Math.sin(t * 0.33 + phase * 1.4) * 1.6 * sway - lean.y * 2.2;
        const turn = (mix(p.turn, q.turn) - closed * 12 * p.size) * dir + Math.sin(t * 0.4 + phase) * 2.4 * sway + lean.x * 3;
        const roll = mix(p.roll, q.roll) * dir;
        const scale = size * (1 + closed * 0.1 * p.size) * (0.7 + 0.3 * g);
        el.style.visibility = "visible";
        el.style.opacity = (seen * g).toFixed(3);
        // The roles keep their depth on every screen; only the closing screen puts its middle one in front.
        el.style.zIndex = String(a === PHOTO_COUNT - 1 && e > 0.5 ? q.order : p.order);
        el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateX(${tilt.toFixed(3)}deg) rotateY(${turn.toFixed(3)}deg) rotateZ(${roll.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        // Inside its frame the photo itself keeps travelling, a little against the frame, like a view through a window.
        // The photo is 15% larger than the frame, so it can go 7.5% each way.
        const px = clamp(-7, 7, Math.sin(t * 0.21 + phase) * 3.6 * sway + lean.x * 1.4 - (x / room.W) * 3);
        const py = clamp(-7, 7, Math.sin(t * 0.17 + phase * 1.3) * 3.4 * sway + lean.y * 1.2);
        imgs[n].style.transform = `translate3d(${px.toFixed(3)}%,${py.toFixed(3)}%,0) scale(1.15)`;
      }
      if (!room.tall) light.current!.style.transform = `translate3d(${(mix(sideOf(a), sideOf(a + 1)) * dir * room.W * 0.215).toFixed(1)}px,0,0)`;
      else light.current!.style.transform = "";
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    let gone = false;
    document.fonts.ready.then(() => gone || measure());
    window.addEventListener("pointermove", move, { passive: true });
    gsap.ticker.add(draw);
    return () => {
      gone = true;
      stop();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      gsap.ticker.remove(draw);
    };
  }, [active, rtl]);

  return (
    <div ref={root} className="field-stage">
      <div aria-hidden className="field-sky">
        <div ref={light} className="field-light" />
      </div>
      <div aria-hidden className="field-room">
        {PHOTOS.map((n) => (
          <div
            key={n}
            ref={(el) => {
              frames.current[n] = el;
            }}
            className="field-photo"
            data-first={n ? undefined : ""}
          >
            {n ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the files are sized WebP
              <img
                {...(rest ? stagePhoto(slug, n) : undefined)}
                alt=""
                decoding="async"
                onLoad={(e) => {
                  // Decoded away from the page's own work first, then it may appear.
                  const show = () => void decoded.current.add(n);
                  e.currentTarget.decode().then(show, show);
                }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the files are sized WebP
              <img {...stagePhoto(slug, 0)} alt="" width={1440} height={1152} fetchPriority="high" data-first-picture="" />
            )}
          </div>
        ))}
      </div>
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
