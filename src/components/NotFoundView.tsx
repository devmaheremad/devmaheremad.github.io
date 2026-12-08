"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Contact from "@/components/Contact";
import { localePath, UI, type Lang } from "@/lib/i18n";
import { useAddressLang } from "@/lib/page-path";

const ArabicFonts = dynamic(() => import("@/components/ArabicFonts"), { ssr: false });

const T = {
  en: {
    eyebrow: "Error 404",
    h1: ["Page not ", "found."],
    lead: "This address does not match any page on the site. The page may have moved, or the link has a typo.",
    back: "Back to the start",
  },
  ar: {
    eyebrow: "خطأ 404",
    h1: ["الصفحة ", "غير موجودة."],
    lead: "هذا العنوان لا يطابق أي صفحة في الموقع. ربما نُقلت الصفحة، أو في الرابط خطأ.",
    back: "العودة إلى البداية",
  },
} as const;

// The 404 page in the visitor's language: English in the static HTML, Arabic right after hydration for a missing
// /ar/ address (useAddressLang). Same type, colours, header and footer as every other page; no entrance animation.
export default function NotFoundView() {
  const lang: Lang = useAddressLang();
  const ar = lang === "ar";
  const t = T[lang];

  return (
    // key: a missing /ar/ address turns Arabic right after hydration; a fresh subtree keeps React and the footer's
    // split-text animation from editing the same nodes.
    <div key={lang} lang={lang} dir={ar ? "rtl" : "ltr"} className={ar ? "ar-page ar-sub" : undefined}>
      {ar && <ArabicFonts />}
      <main id="main" tabIndex={-1} className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-10 pt-28 sm:px-10">
        <span
          aria-hidden
          className="text-outline pointer-events-none absolute inset-e-[-2vw] top-[12vh] select-none font-display text-[clamp(10rem,34vw,34rem)] font-extrabold leading-none tracking-tighter"
        >
          404
        </span>
        <p className="eyebrow relative mt-10">{t.eyebrow}</p>
        <div className="relative">
          <h1 className="max-w-[16ch] font-display text-[clamp(3rem,9.5vw,10rem)] font-extrabold leading-[0.88] tracking-tighter">
            {t.h1[0]}
            <span className="text-gradient">{t.h1[1]}</span>
          </h1>
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink/75 sm:text-xl">{t.lead}</p>
        </div>
      </main>
      <Link
        href={localePath("/", lang)}
        prefetch={false}
        data-transition={UI[lang].home}
        data-cursor={UI[lang].cursorNext}
        className="sweep group block border-y border-line px-5 py-16 sm:px-10 sm:py-24"
      >
        <span className="eyebrow block transition-colors duration-500 group-hover:text-bg">{t.back}</span>
        <span className="mt-6 flex items-end justify-between gap-6 font-display text-[clamp(2.8rem,9vw,9.5rem)] font-extrabold leading-[0.9] tracking-tighter">
          <span>{UI[lang].home}</span>
          <span className="shrink-0 text-[0.6em]" aria-hidden>
            {UI[lang].arrow}
          </span>
        </span>
      </Link>
      <Contact index="✦" lang={lang} langHref={ar ? "/" : "/ar/"} />
    </div>
  );
}
