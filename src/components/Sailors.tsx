"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { sfx } from "@/lib/sound";
import { sailors, type SailorsProject } from "@/content/sailors";
import type { Lang } from "@/lib/i18n";
import { halfSrcSet, SAILORS_FRAME_SIZES, SAILORS_PHONE_SIZES } from "@/lib/img";

type T = (typeof sailors)["en"];

// Work for The Sailors, first among the works (owner, 2026-12-03). Each site plays inside a browser and a phone, the way
// a frontend engineer shows a site: on desktop the scene is pinned and scrolling the page scrolls the site inside both
// frames, while the story beats light up one by one. On thesailors.ai the archived old home page lifts away first, like
// a curtain, to reveal the new one. Phones and tablets scrub the frames without pinning. With reduced motion nothing
// moves: the frames show the top of each site and the old page sits beside the story as a still image.
// Transform and opacity only; Arabic is split by words, never letters.
export default function Sailors({ lang = "en" }: { lang?: Lang }) {
  const t = sailors[lang];
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".sl-word", {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.05,
        scrollTrigger: { trigger: ".sl-head", start: "top 80%" },
      });

      // How far a capture can travel inside its frame.
      const travel = (shot: Element, view: Element) => () =>
        -Math.max(0, (shot as HTMLElement).offsetHeight - (view as HTMLElement).clientHeight);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>(".sl-scene").forEach((scene, i) => {
          const q = gsap.utils.selector(scene);
          const [view] = q(".sl-view");
          const [shot] = q(".sl-shot");
          const [pview] = q(".sl-pview");
          const [pshot] = q(".sl-pshot");
          const beats = q(".sl-beat-text");
          const hasBefore = q(".sl-before").length > 0;
          // The first beat is lit from the start; the others wait for their turn. Only the text dims, and only to 60%,
          // the lowest that keeps 4.5:1 in both themes; the small labels stay at full strength.
          gsap.set(beats.slice(1), { opacity: 0.6 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: scene,
              start: "top top",
              end: "+=200%",
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onEnter: () => sfx("card", i),
              onEnterBack: () => sfx("card", i),
            },
          });
          // The old page lifts away (its window slides up while the image stays put), then the new site scrolls.
          const start = hasBefore ? 0.22 : 0;
          if (hasBefore) {
            tl.to(q(".sl-before"), { yPercent: -100, ease: "power2.inOut", duration: 0.2 }, 0.02)
              .to(q(".sl-before-in"), { yPercent: 100, ease: "power2.inOut", duration: 0.2 }, 0.02)
              .to(q(".sl-state-before"), { opacity: 0, duration: 0.06 }, 0.1)
              .fromTo(q(".sl-state-now"), { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.14);
          }
          tl.to(shot, { y: travel(shot, view), duration: 1 - start }, start)
            .to(pshot, { y: travel(pshot, pview), duration: 1 - start }, start)
            .fromTo(q(".sl-progress"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
          // Before, what I built, now: each beat lights up in its third of the scroll.
          beats.forEach((b, k) => k > 0 && tl.to(b, { opacity: 1, duration: 0.08 }, (k / beats.length) * 0.9));
          // The phone drifts a little against the browser, so the two frames read as separate objects.
          tl.fromTo(q(".sl-phone"), { yPercent: 8 }, { yPercent: -8, duration: 1 }, 0);
        });
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".sl-scene").forEach((scene) => {
          const q = gsap.utils.selector(scene);
          const [view] = q(".sl-view");
          const [shot] = q(".sl-shot");
          if (q(".sl-before").length) {
            // One timeline, so the Before/Now label always switches halfway through the lift.
            gsap
              .timeline({ scrollTrigger: { trigger: view, start: "top 75%", end: "top 35%", scrub: true } })
              .to(q(".sl-before"), { yPercent: -100, ease: "power2.inOut", duration: 1 }, 0)
              .to(q(".sl-before-in"), { yPercent: 100, ease: "power2.inOut", duration: 1 }, 0)
              .to(q(".sl-state-before"), { opacity: 0, duration: 0.25 }, 0.35)
              .fromTo(q(".sl-state-now"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.55);
          }
          gsap.to(shot, {
            y: travel(shot, view),
            ease: "none",
            scrollTrigger: { trigger: view, start: "top 35%", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
          });
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="work" data-sound="work" className="relative px-5 sm:px-10">
      <div className="sl-head pb-[6vh] pt-[16vh]">
        <p className="eyebrow mb-6">( 02 ) — {t.label}</p>
        <h2 className="font-display text-[clamp(2.6rem,5.6vw,5.6rem)] font-extrabold leading-[0.98] tracking-tight">
          <Words text={t.h2[0]} />
          <br />
          <Words text={t.h2[1]} gradient />
        </h2>
        <p className="mt-8 max-w-[62ch] text-[1.05rem] leading-relaxed text-muted">{t.lead}</p>
      </div>
      {t.projects.map((p, i) => (
        <Scene key={p.slug} p={p} i={i} n={t.projects.length} t={t} />
      ))}
    </section>
  );
}

// Each word rises out of its own mask (whole words, so Arabic stays joined).
function Words({ text, gradient = false }: { text: string; gradient?: boolean }) {
  return text.split(" ").map((w, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <span className={`sl-word inline-block ${gradient ? "text-gradient" : ""}`}>{w}</span>
      {" "}
    </span>
  ));
}

function Scene({ p, i, n, t }: { p: SailorsProject; i: number; n: number; t: T }) {
  return (
    <article className="sl-scene relative py-14 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
      <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-4">
            <span dir="ltr">
              0{i + 1} / 0{n}
            </span>{" "}
            · {p.kind}
          </p>
          <h3 lang="en" className="font-display text-[clamp(2.1rem,3.4vw,3.5rem)] font-extrabold leading-none tracking-tight">
            {p.title}
          </h3>
          <p className="mt-3 max-w-[48ch] text-muted">{p.summary}</p>
          <ol className="mt-7 space-y-4">
            {p.beats.map((b) => (
              <li key={b.label} className="sl-beat border-s border-line ps-5">
                <p className="eyebrow mb-1.5">{b.label}</p>
                <p className="sl-beat-text text-[0.97rem] leading-relaxed">{b.text}</p>
              </li>
            ))}
          </ol>
          {p.before && (
            // Shown only with reduced motion (globals.css), where the old page does not lift away inside the frame.
            <figure className="sl-before-still mt-6 hidden max-w-[260px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the captures are sized WebP */}
              <img src={p.before.image} srcSet={halfSrcSet(p.before.image, 1080)} sizes="260px" alt="" width={1080} height={675} loading="lazy" decoding="async" className="w-full rounded-lg border border-line" />
              <figcaption className="mt-2 text-xs text-muted">{p.before.caption}</figcaption>
            </figure>
          )}
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={p.title}>
            {p.chips.map((c) => (
              <li key={c} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                {c}
              </li>
            ))}
          </ul>
          <a
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor={t.visit}
            className="group mt-7 inline-flex items-center gap-2 border-b border-line pb-1 text-sm transition-colors hover:border-ink"
          >
            {t.visit} <span dir="ltr" className="font-mono text-muted">{p.domain}</span>
            <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5">
              ↗
            </span>
          </a>
        </div>

        <div className="relative lg:col-span-7">
          <Browser p={p} t={t} />
          <div className="sl-phone absolute -bottom-[7%] end-[-2%] hidden w-[23%] rounded-[1.9rem] border border-line bg-bg p-1.5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.7)] md:block">
            <div className="sl-pview relative aspect-[9/19.5] overflow-hidden rounded-[1.5rem] bg-bg-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the captures are sized WebP */}
              <img
                src={p.imageMobile}
                srcSet={halfSrcSet(p.imageMobile, p.sizeMobile[0])}
                sizes={SAILORS_PHONE_SIZES}
                alt={t.phone(p.title)}
                width={p.sizeMobile[0]}
                height={p.sizeMobile[1]}
                loading="lazy"
                decoding="async"
                className="sl-pshot block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Browser({ p, t }: { p: SailorsProject; t: T }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-bg-2 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)]">
      {/* Browser chrome: always left to right, like the address bar it imitates. */}
      <div dir="ltr" className="relative flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto rounded-md border border-line bg-bg px-3 py-1 font-mono text-[0.7rem] text-muted">{p.domain}</span>
        {p.before && (
          <span className="relative inline-grid font-mono text-[0.66rem] uppercase tracking-[0.16em]">
            <span className="sl-state-before col-start-1 row-start-1 text-muted">{t.before}</span>
            <span className="sl-state-now col-start-1 row-start-1 text-cyan-on-2 opacity-0">{t.after}</span>
          </span>
        )}
        <span aria-hidden className="sl-progress absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-gradient-to-r from-cyan to-violet" />
      </div>
      <div className="sl-view relative aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the captures are sized WebP */}
        <img
          src={p.image}
          srcSet={halfSrcSet(p.image, p.size[0])}
          sizes={SAILORS_FRAME_SIZES}
          alt={t.shot(p.title)}
          width={p.size[0]}
          height={p.size[1]}
          loading="lazy"
          decoding="async"
          className="sl-shot block h-auto w-full"
        />
        {p.before && (
          // Opaque, so the new site never shows through while the old capture is still loading.
          <div className="sl-before absolute inset-0 overflow-hidden bg-bg-2">
            <div className="sl-before-in h-full w-full">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the captures are sized WebP */}
              <img
                src={p.before.image}
                srcSet={halfSrcSet(p.before.image, 1080)}
                sizes={SAILORS_FRAME_SIZES}
                alt={p.before.caption}
                width={1080}
                height={675}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
