"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const EASE = "expo.out";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// The preloader fires this once the intro can play.
export const READY_EVENT = "site:ready";

export function onReady(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  if ((window as Window & { __siteReady?: boolean }).__siteReady) {
    cb();
    return () => {};
  }
  window.addEventListener(READY_EVENT, cb, { once: true });
  return () => window.removeEventListener(READY_EVENT, cb);
}

// Sections far down the page set up their animations only when the visitor gets close: once `el` is within `ahead`
// screen heights below the viewport, or above it. Their split text, tweens and ScrollTriggers then cost nothing
// while the page loads, and they are ready well before they can be seen, so they look the same.
// It is a ScrollTrigger itself, so Lenis drives it: even a jump (a #link, the hero's dive) sets the section up in
// the same frame, before that frame is painted. Pinned sections must not use it: a pin added later would move every
// scroll position below it. Returns the cleanup for useEffect.
export function whenNear(el: Element | null, setup: () => void | (() => void), ahead = 1.5) {
  if (!el) return () => {};
  let done = false;
  let undo: void | (() => void);
  const run = () => {
    if (done) return;
    // Not while ScrollTrigger re-measures everything (load, resize): new triggers join right after it.
    // isRefreshing is set by ScrollTrigger.refresh() but missing from its type definitions.
    if ((ScrollTrigger as unknown as { isRefreshing?: boolean }).isRefreshing) return void queueMicrotask(run);
    done = true;
    near.kill();
    undo = setup();
  };
  const near = ScrollTrigger.create({
    trigger: el,
    start: () => `top bottom+=${Math.round(window.innerHeight * ahead)}`,
    // Never reaches its end, so it stays active from its start to the bottom of the page.
    end: "+=1000000",
    // A short page is in range at once: this then fires inside create(), before `near` exists.
    onToggle: (self) => self.isActive && queueMicrotask(run),
    // Already in range when measured (on load, on resize, on a new page).
    onRefresh: (self) => self.progress > 0 && queueMicrotask(run),
  });
  return () => {
    done = true;
    near.kill();
    if (typeof undo === "function") undo();
  };
}

export function scrollToId(id: string) {
  const lenis = (window as Window & { __lenis?: { scrollTo: (t: string, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(`#${id}`, { duration: 1.6 });
  else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

// Code-style text decode: the letters run through symbols and settle left to right. Edits the element's own text
// node, so React keeps owning it. Latin mono labels only (Arabic letters join, and scrambling would break them).
const GLYPHS = "<>/{}[]=+*_#01";
export function scramble(el: HTMLElement, duration = 420) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE || prefersReducedMotion()) return;
  const text = (el.dataset.text ??= node.nodeValue ?? "");
  const start = performance.now();
  cancelAnimationFrame(Number(el.dataset.raf));
  const frame = (now: number) => {
    const k = Math.min(1, (now - start) / duration);
    const fixed = Math.floor(k * text.length);
    let out = text.slice(0, fixed);
    for (let i = fixed; i < text.length; i++) out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    node.nodeValue = out;
    if (k < 1) el.dataset.raf = String(requestAnimationFrame(frame));
  };
  el.dataset.raf = String(requestAnimationFrame(frame));
}
