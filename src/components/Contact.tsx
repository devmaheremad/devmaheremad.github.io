"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, scrollToId, SplitText, whenNear } from "@/lib/motion";
import { profile } from "@/content/site";
import LangLink from "@/components/LangLink";
import { localePath, type Lang } from "@/lib/i18n";

const T = {
  en: {
    label: "Contact",
    h2: ["Let's make it", "fast."],
    line: `${profile.role} · ${profile.stackLine}. ${profile.availability}.`,
    cv: "View CV ↗",
    name: profile.name,
    otherName: "ماهر المشهراوي",
    privacy: "Privacy",
    built: "Built with Next.js · React Three Fiber · GSAP",
    top: "Back to top ↑",
    cursorWrite: "Write",
  },
  ar: {
    label: "تواصل",
    h2: ["لنجعله", "سريعًا."],
    // The Arabic title always sits next to the English one (owner, 2026-11-19; title 2026-12-09).
    line: `خبير هندسة البرمجيات · ${profile.role} · ${profile.stackLine}. متاح الآن · عن بُعد أو هجين أو من المكتب · منفتح على الانتقال.`,
    cv: "السيرة الذاتية ↗",
    name: "ماهر المشهراوي",
    otherName: profile.name,
    privacy: "الخصوصية",
    built: "مبني بـ Next.js · React Three Fiber · GSAP",
    top: "العودة للأعلى ↑",
    cursorWrite: "راسلني",
  },
};

export default function Contact({ index = "06", lang = "en", langHref }: { index?: string; lang?: Lang; langHref?: string }) {
  const t = T[lang];
  const ar = lang === "ar";
  const root = useRef<HTMLElement>(null);

  // Set up when the visitor gets close (lib/motion.ts, whenNear): nothing to do for it while the page loads.
  useEffect(
    () =>
      whenNear(root.current, () => {
        const ctx = gsap.context(() => {
          if (ar) {
            // Arabic letters join, so the title rises as whole lines instead of letter by letter.
            gsap.from(".ct-title > span", {
              yPercent: 60,
              opacity: 0,
              duration: 1.3,
              ease: "expo.out",
              stagger: 0.1,
              scrollTrigger: { trigger: ".ct-title", start: "top 80%" },
            });
          } else {
            const split = new SplitText(".ct-title", { type: "chars,lines", mask: "lines", aria: "auto" });
            // background-clip text doesn't reach split characters, so each gradient character gets its own gradient
            split.chars.forEach((c) => c.closest(".text-gradient") && c.classList.add("text-gradient-char"));
            gsap.from(split.chars, {
              yPercent: 120,
              rotate: 8,
              duration: 1.3,
              ease: "expo.out",
              stagger: 0.02,
              scrollTrigger: { trigger: ".ct-title", start: "top 80%" },
            });
          }
          gsap.from(".ct-in", {
            y: 30,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: ".ct-title", start: "top 70%" },
          });
        }, root);
        return () => ctx.revert();
      }),
    [ar],
  );

  return (
    <footer ref={root} id="contact" data-sound="contact" className="relative overflow-hidden px-5 pb-10 pt-[18vh] sm:px-10">
      <div className="pointer-events-none absolute inset-x-0 -bottom-1/2 mx-auto h-[90vh] w-[90vh] rounded-full bg-[radial-gradient(circle,rgb(var(--glow-cyan)/.22),rgb(var(--glow-violet)/.12)_40%,transparent_70%)] blur-2xl" />
      <p className="ct-in eyebrow mb-8">
        ( {index} ) — {t.label}
      </p>
      <h2 className="ct-title font-display text-[clamp(3.2rem,11vw,11.5rem)] font-extrabold leading-[0.88] tracking-tighter">
        {ar ? (
          <>
            <span className="block">{t.h2[0]}</span>
            <span className="block text-gradient">{t.h2[1]}</span>
          </>
        ) : (
          <>
            {t.h2[0]}
            <br />
            <span className="text-gradient">{t.h2[1]}</span>
          </>
        )}
      </h2>
      <div className="mt-14 grid gap-10 md:grid-cols-2 md:items-end">
        <div>
          <p className="ct-in max-w-[44ch] text-lg leading-relaxed text-ink/80">{t.line}</p>
          <div className="ct-in mt-8 flex flex-wrap gap-4">
            <a
              href={`mailto:${profile.email}`}
              data-magnetic
              data-cursor={t.cursorWrite}
              dir="ltr"
              className="rounded-full bg-ink px-7 py-4 font-medium text-bg transition-colors hover:bg-cyan"
            >
              {profile.email}
            </a>
            <a
              href={profile.cv}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              data-cursor="CV"
              className="rounded-full border border-line px-7 py-4 font-medium transition-colors hover:border-ink"
            >
              {t.cv}
            </a>
          </div>
        </div>
        <ul className="ct-in flex flex-wrap gap-x-8 gap-y-3 md:justify-end">
          {profile.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr" className="group relative font-display text-2xl font-bold">
                {l.label} ↗
                <span className="absolute -bottom-1 inset-s-0 h-px w-full origin-right scale-x-0 bg-ink transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-24 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>
          © {new Date().getFullYear()} {t.name} · <LangLink className="hover:text-ink" href={langHref}>{t.otherName}</LangLink> ·{" "}
          {/* Fetched on click (PageTransition): the footer is on the 404 page too, which must not prefetch (Nav.tsx). */}
          <Link href={localePath("/privacy/", lang)} prefetch={false} className="hover:text-ink">
            {t.privacy}
          </Link>
        </span>
        <span className="eyebrow">{t.built}</span>
        <button onClick={() => scrollToId("top")} className="eyebrow text-start sm:text-end">
          {t.top}
        </button>
      </div>
    </footer>
  );
}
