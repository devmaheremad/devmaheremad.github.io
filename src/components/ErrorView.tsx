"use client";

import dynamic from "next/dynamic";
import { isArPath, localePath, UI, type Lang } from "@/lib/i18n";

const ArabicFonts = dynamic(() => import("@/components/ArabicFonts"), { ssr: false });

const T = {
  en: {
    eyebrow: "Error",
    h1: ["Something ", "went wrong."],
    lead: "The page hit an error while loading. Try again, or go back to the home page.",
    retry: "Try again",
  },
  ar: {
    eyebrow: "خطأ",
    h1: ["حدث ", "خطأ ما."],
    lead: "واجهت الصفحة خطأً أثناء التحميل. حاول مرة أخرى، أو عُد إلى الصفحة الرئيسية.",
    retry: "حاول مرة أخرى",
  },
} as const;

export const errorLang = (path: string): Lang => (isArPath(path) ? "ar" : "en");

// The error screen shared by error.tsx (inside the site's header and footer) and global-error.tsx (which replaces the
// root layout). A plain <a> to the home page: a full load is the safest way out of a broken render.
export default function ErrorView({ lang, retry }: { lang: Lang; retry: () => void }) {
  const t = T[lang];
  const ar = lang === "ar";
  return (
    <main id="main" tabIndex={-1} lang={lang} dir={ar ? "rtl" : "ltr"} className={`relative flex min-h-[100svh] flex-col justify-end px-5 pb-16 pt-28 sm:px-10 ${ar ? "ar-page ar-sub" : ""}`}>
      {ar && <ArabicFonts />}
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="mt-8 max-w-[16ch] font-display text-[clamp(3rem,9.5vw,10rem)] font-extrabold leading-[0.88] tracking-tighter">
        {t.h1[0]}
        <span className="text-gradient">{t.h1[1]}</span>
      </h1>
      <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink/75 sm:text-xl">{t.lead}</p>
      <div className="mt-12 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full border border-line px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-bg"
        >
          {t.retry}
        </button>
        <a
          href={localePath("/", lang)}
          className="rounded-full border border-line px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-bg"
        >
          {UI[lang].home}
        </a>
      </div>
    </main>
  );
}
