"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { onReady } from "@/lib/motion";
import { setSound, type SoundState } from "@/lib/sound";
import type { Lang } from "@/lib/i18n";

const T = {
  en: {
    click: "Click anywhere to turn on the sound effects",
    tap: "Tap anywhere to turn on the sound effects",
    mute: "Mute",
    muteLabel: "Mute the sound effects",
  },
  ar: {
    click: "اضغط في أي مكان لتشغيل المؤثرات الصوتية",
    tap: "المس أي مكان لتشغيل المؤثرات الصوتية",
    mute: "كتم الصوت",
    muteLabel: "كتم المؤثرات الصوتية",
  },
};

const never = () => () => {};
const isTouch = () => window.matchMedia("(hover: none) and (pointer: coarse)").matches;
// A screen taller than wide, where the pages for businesses put the photo on top (fields.css).
const TALL = "(max-aspect-ratio: 1 / 1)";
const isTall = () => window.matchMedia(TALL).matches;
const onTall = (cb: () => void) => {
  const q = window.matchMedia(TALL);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

// A note under the Sound switch for visitors whose browser held the sound back (most browsers allow no sound before
// the first click, tap or key press): click anywhere to hear it, or mute it here. It drops in once the intro is done
// and leaves as soon as the sound plays or is muted; once the sound has played on this visit it stays away (a hidden
// tab pauses the audio, which would otherwise read as waiting again). It sits under the switch, nudged sideways to
// stay inside the viewport, with its arrow still on the switch; on phones it drops below the hero's subtitle.
// On the pages for businesses (data-hint-dock) a phone shows the photo there, so the note is one slim line at the foot
// of the screen instead (owner, 2026-12-22). It leaves the header for that, which slides away on scroll.
export default function SoundHint({ lang, state, anchor }: { lang: Lang; state: SoundState; anchor: RefObject<HTMLElement | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [played, setPlayed] = useState(false);
  const [photoPage, setPhotoPage] = useState(false);
  const pathname = usePathname();
  const touch = useSyncExternalStore(never, isTouch, () => false);
  const tall = useSyncExternalStore(onTall, isTall, () => false);
  const docked = photoPage && tall;
  const t = T[lang];

  if (state === "playing" && !played) setPlayed(true);
  const show = ready && !played && state === "armed";

  useEffect(() => {
    let id = 0;
    const off = onReady(() => {
      setPhotoPage(!!document.querySelector("[data-hint-dock]"));
      id = window.setTimeout(() => setReady(true), 1500);
    });
    return () => {
      off();
      window.clearTimeout(id);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    if (!show || docked) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const b = box.current;
      if (!a || !b) return;
      const vw = document.documentElement.clientWidth;
      const center = a.left + a.width / 2;
      const left = Math.min(Math.max(12, center - b.offsetWidth / 2), vw - 12 - b.offsetWidth);
      b.style.left = `${Math.round(left - a.left)}px`;
      b.style.setProperty("--arrow-x", `${Math.round(center - left)}px`);
      // On phones the note, under the switch, would cover the hero's subtitle (owner, 2026-12-09): it moves down to
      // just below it, without its arrow, which would point at nothing there. The text to keep clear carries
      // data-hint-clear; where nothing is in the way the note stays under the switch.
      const top = a.bottom + 0.9 * parseFloat(getComputedStyle(document.documentElement).fontSize);
      let drop = 0;
      document.querySelectorAll("[data-hint-clear]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const across = r.left < left + b.offsetWidth && r.right > left;
        if (r.height && across && r.top < top + b.offsetHeight && r.bottom > top) drop = Math.max(drop, r.bottom + 12 - top);
      });
      b.style.setProperty("--hint-drop", `${Math.round(drop)}px`);
      b.toggleAttribute("data-dropped", drop > 0);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [show, docked, anchor, lang, touch]);

  const dot = (
    <span aria-hidden className={`relative inline-flex h-2 w-2 shrink-0 ${docked ? "" : "mt-[0.42rem]"}`}>
      <span className="absolute inline-flex h-full w-full rounded-full bg-cyan opacity-60 motion-safe:animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
    </span>
  );
  const muted = (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
      <path d="M3.5 9.2h3.2L11.6 5v14l-4.9-4.2H3.5z" fill="currentColor" />
      <path d="M15.6 9.6l5 4.8M20.6 9.6l-5 4.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );

  if (docked) {
    return createPortal(
      <div
        role="status"
        aria-hidden={!show}
        inert={!show}
        lang={lang}
        dir={lang === "ar" ? "rtl" : "ltr"}
        className={`snd-hint is-docked ${show ? "is-shown" : ""} fixed inset-x-0 bottom-[max(0.4rem,env(safe-area-inset-bottom))] z-40 mx-auto flex h-9 w-max max-w-[calc(100vw-1rem)] items-center gap-2.5 rounded-full border border-line bg-bg-2 ps-3.5 pe-1 text-ink`}
      >
        {dot}
        <p className={`truncate text-xs ${lang === "ar" ? "font-ar" : ""}`}>{touch ? t.tap : t.click}</p>
        <button
          type="button"
          data-sound-skip
          data-sfx="none"
          aria-label={t.muteLabel}
          title={t.mute}
          onClick={() => setSound(false)}
          className="inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors duration-300 hover:border-ink/40 hover:text-ink"
        >
          {muted}
        </button>
      </div>,
      document.body,
    );
  }

  return (
    <div
      ref={box}
      role="status"
      aria-hidden={!show}
      inert={!show}
      lang={lang}
      className={`snd-hint ${show ? "is-shown" : ""} absolute left-0 top-[calc(100%+0.9rem+var(--hint-drop,0px))] z-10 w-max max-w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-bg-2 p-3.5 pe-4 text-start normal-case tracking-normal text-ink shadow-[0_24px_60px_-24px_rgb(0_0_0/0.55)]`}
    >
      <span
        aria-hidden
        className="snd-hint-arrow absolute -top-[6.5px] left-[var(--arrow-x,50%)] h-3 w-3 -translate-x-1/2 rotate-45 rounded-tl-[3px] border-l border-t border-line bg-bg-2"
      />
      <div className="flex items-start gap-3">
        {dot}
        <div className="min-w-0">
          <p className={`text-pretty ${lang === "ar" ? "font-ar text-sm leading-relaxed" : "text-sm leading-snug"}`}>{touch ? t.tap : t.click}</p>
          <button
            type="button"
            data-sound-skip
            data-sfx="none"
            aria-label={t.muteLabel}
            onClick={() => setSound(false)}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-muted transition-colors duration-300 hover:border-ink/40 hover:text-ink"
          >
            {muted}
            <span className={lang === "ar" ? "font-ar text-xs" : "font-mono text-[0.65rem] uppercase tracking-[0.18em]"}>{t.mute}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
