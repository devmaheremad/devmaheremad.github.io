"use client";

import { useEffect, useRef, useState } from "react";
import type { FieldSlug } from "@/content/fields";
import { PHOTO_COUNT, stagePhoto } from "@/lib/field-photos";
import { gsap, onReady, prefersReducedMotion } from "@/lib/motion";
import { type Orbit, orbitsFor, placeOf, type Room, sideOf } from "./poses";

const PHOTOS = Array.from({ length: PHOTO_COUNT }, (_, n) => n);
const clamp = gsap.utils.clamp;

// The stage behind a field's story: a room with five photos. The one that belongs to the screen being read keeps turning
// in the middle, the other four circle around it, in front and behind, and scrolling swings the camera and brings the
// next one in (poses.ts). It never stops. Only transforms and opacity change, so the browser moves the photos without
// drawing them again.
// The six panels of the story ([data-panel] inside the same [data-story]) change as the page scrolls.
export default function FieldStage({ slug, rtl, labels }: { slug: FieldSlug; rtl: boolean; labels: { hold: string; play: string } }) {
  const root = useRef<HTMLDivElement>(null);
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
  const spin = useRef(0.5);
  const cam = useRef(0);
  const haste = useRef(0);
  const tip = useRef(0);
  const opened = useRef(0);
  const grown = useRef(PHOTOS.map((n) => (n ? 0 : 1)));
  // The photos from the farthest to the nearest, as they are drawn.
  const order = useRef([...PHOTOS]);
  useEffect(() => {
    if (!active) return;
    const stage = root.current!;
    const story = stage.closest<HTMLElement>("[data-story]")!;
    const calm = prefersReducedMotion();
    const sway = calm ? 0.5 : 1;
    const dir = rtl ? -1 : 1;
    let room: Room;
    let orbits: Orbit[];
    let ready = false;
    const stop = onReady(() => (ready = true));

    const measure = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const tall = W <= H;
      // Where each text begins (offsetTop ignores the texts' own movement).
      const tops = [...story.querySelectorAll<HTMLElement>("[data-panel]")].map((p) => (p.firstElementChild as HTMLElement).offsetTop);
      // On a phone the photo takes the space the longest text leaves free.
      if (tall) stage.style.setProperty("--room", `${Math.round(Math.min(...tops))}px`);
      const box = frames.current[0]!;
      room = {
        W,
        H,
        w: box.offsetWidth,
        h: box.offsetHeight,
        tall,
        level: box.offsetTop + box.offsetHeight / 2 - H / 2,
        eye: parseFloat(getComputedStyle(box.parentElement!).perspective),
        floor: tops[tops.length - 1],
      };
      orbits = orbitsFor(room);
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
      const dt = (Math.min(delta, 60) / 1000) * speed.current;
      const t = (clock.current += dt);
      // The scroll chooses the screen and turns the camera a little; the way to the next screen is one movement on its own
      // time that always plays to its end, together with the text. It starts and lands softly (a critically damped spring).
      const goal = Math.round(step.current);
      tip.current += (step.current - goal - tip.current) * pull(4);
      const s = Math.min(delta, 100) / 1000;
      const k = 3.7;
      const off = cam.current - goal;
      const push = (haste.current + k * off) * s;
      haste.current = (haste.current - k * push) * Math.exp(-k * s);
      cam.current = clamp(0, orbits.length - 1, goal + (off + push) * Math.exp(-k * s));
      if (ready) opened.current += (1 - opened.current) * pull(2.4);
      const closed = 1 - opened.current;
      lean.x += (pointer.x - lean.x) * pull(3);
      lean.y += (pointer.y - lean.y) * pull(3);

      const a = Math.min(orbits.length - 2, Math.floor(cam.current));
      const e = cam.current - a;
      const mix = (from: number, to: number) => from + (to - from) * e;
      const [o, q] = [orbits[a], orbits[a + 1]];
      const now: Orbit = {
        x: mix(o.x, q.x),
        y: mix(o.y, q.y),
        // On the way to the other side the path is narrower, so the cards stay off the text that is leaving.
        across: mix(o.across, q.across) * (1 - 0.3 * Math.sin(e * Math.PI)),
        up: mix(o.up, q.up),
        down: mix(o.down, q.down),
        deep: mix(o.deep, q.deep),
        steep: mix(o.steep, q.steep),
        card: mix(o.card, q.card),
        big: mix(o.big, q.big),
      };
      const side = mix(sideOf(a), sideOf(a + 1));
      // The ring goes around once in 34 seconds. It holds during the opening and while two photos trade places: a card that
      // passed them just then would meet them.
      if (opened.current > 0.97) spin.current += ((dt * Math.PI * 2) / 34) * (1 - Math.min(1, 60 * Math.sin(e * Math.PI)));
      // The camera: it swings around the whole scene all the time, further while the scroll takes it to the other side.
      const swing = Math.sin(t * 0.52) * 13 * sway + lean.x * 4 * dir - closed * 12 - side * 7 + tip.current * 3 + Math.sin(e * Math.PI) * 16 * (sideOf(a) || 1);
      const rise = 1.5 + Math.sin(t * 0.37) * 3.4 * sway - lean.y * 4;
      const [sin, cos] = [Math.sin((swing * Math.PI) / 180), Math.cos((swing * Math.PI) / 180)];
      const breath = Math.sin(t * 0.44) * 0.05 * sway;
      // Rank (poses.ts), and the edges on the screen; a photo that is not shown yet takes no place.
      const seen = PHOTOS.map(() => ({ rank: -Infinity, left: Infinity, right: -Infinity, top: 0, bottom: 0 }));
      for (const n of PHOTOS) {
        const el = frames.current[n]!;
        if (decoded.current.has(n)) grown.current[n] += (1 - grown.current[n]) * pull(2.2);
        const g = grown.current[n];
        if (g < 0.004) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          continue;
        }
        const p = placeOf(n, cam.current, spin.current, now);
        const phase = n * 1.7;
        // The scene turns as one: what is in front moves against what is behind.
        const far = p.z + breath * room.w;
        const x = (now.x + p.x * cos + far * sin) * dir;
        const z = far * cos - p.x * sin;
        const y = now.y + p.y + (Math.sin(t * 0.63 + phase * 2) - Math.sin(phase * 2)) * sway * 0.012 * room.h;
        const turn = (p.turn + swing) * dir;
        const roll = Math.sin(t * 0.41 + phase) * 1.2 * sway;
        const scale = p.size * (1 + closed * 0.04) * (0.5 + 0.5 * g);
        const fresh = el.style.visibility !== "visible";
        el.style.visibility = "visible";
        el.style.opacity = g.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${(rise + p.y * 0.012).toFixed(3)}deg) rotateY(${turn.toFixed(3)}deg) rotateZ(${roll.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        const half = (room.w * scale) / 2;
        const [away, wide] = [half * Math.sin((turn * Math.PI) / 180), half * Math.cos((turn * Math.PI) / 180)];
        const [near, back] = [room.eye / (room.eye - z - Math.abs(away)), room.eye / (room.eye - z + Math.abs(away))];
        const high = ((room.h * scale) / 2) * 1.03 * near;
        const [atLeft, atRight] = away > 0 ? [near, back] : [back, near];
        seen[n].rank = p.rank;
        // In its first moment, still almost unseen, a photo takes its place in the order whatever it overlaps.
        if (fresh || g < 0.05) continue;
        seen[n] = {
          rank: p.rank,
          left: (x - wide) * atLeft - high * 0.03,
          right: (x + wide) * atRight + high * 0.03,
          top: (y + room.level) * near - high,
          bottom: (y + room.level) * near + high,
        };
      }
      // What is nearer is drawn over what is behind, but two photos only change order while they are apart on the screen,
      // so none ever jumps over another. One shared 3D space (preserve-3d) would sort them too, at half the frame rate
      // without a graphics card, and there two photos that meet cut into each other.
      const row = order.current;
      for (let left = row.length - 1; left > 0; left--)
        for (let k = 0; k < left; k++) {
          const [p, q] = [seen[row[k]], seen[row[k + 1]]];
          const apart = p.left > q.right || q.left > p.right || p.top > q.bottom || q.top > p.bottom;
          if (p.rank > q.rank && apart) [row[k], row[k + 1]] = [row[k + 1], row[k]];
        }
      row.forEach((n, k) => {
        const { style } = frames.current[n]!;
        if (style.zIndex !== String(k)) style.zIndex = String(k);
      });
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
      <div aria-hidden className="field-sky" />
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
