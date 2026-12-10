import Footer from "@/components/Footer";
import { Split } from "@/components/page/ui";
import { profile } from "@/content/site";
import type { Lang } from "@/lib/i18n";
import { breadcrumbs, JsonLd, pageMetadata } from "@/lib/seo";

type Section = { h: string; p: string; link?: { href: string; label: string; ltr?: boolean; external?: boolean } };

const GITHUB_PRIVACY = "https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement";

// What the site really does (checked 2026-12-08 in a browser: no cookies, no requests to other sites). Update it when
// that changes, first of all when Cloudflare Web Analytics is turned on. "My publishing apps" (2026-12-10) is the
// privacy policy and data-deletion page of the Meta apps "Maher Content Publisher" (his Instagram account) and "Maher
// Page Publisher" (his Facebook Page) (Career Content Bot, D-54 / D-55): they only post to his own accounts.
const COPY: Record<Lang, { title: string; description: string; eyebrow: string; h1: readonly [string, string]; lead: string; sections: Section[]; updated: string }> = {
  en: {
    title: "Privacy",
    description: "What this site stores and sends: no cookies, no forms, no tracking. Two settings stay in your browser.",
    eyebrow: "Privacy",
    h1: ["Privacy, ", "in short."],
    lead: "This site collects no personal data: no cookies, no forms, no accounts and no tracking.",
    sections: [
      {
        h: "In your browser",
        p: "If you switch the theme or the sound, your choice is saved in your browser's local storage so the site remembers it. A session flag remembers that the loading screen has played; it is cleared when you close the tab. None of this leaves your device.",
      },
      {
        h: "Hosting",
        p: "The site is a set of static files on GitHub Pages. GitHub logs visitors' IP addresses for security, as its privacy statement explains.",
        link: { href: GITHUB_PRIVACY, label: "GitHub Privacy Statement ↗", external: true },
      },
      {
        h: "Nothing from other sites",
        p: "Fonts, images and code all come from devmaheremad.com. Links to LinkedIn, GitHub and other sites open their pages, which follow their own privacy policies.",
      },
      {
        h: "Email",
        p: "If you write to me, I receive your address and your message and use them only to reply.",
        link: { href: `mailto:${profile.email}`, label: profile.email, ltr: true },
      },
      {
        h: "My publishing apps",
        p: "Maher Content Publisher and Maher Page Publisher are two Meta apps I use to publish my own posts: the first to my Instagram account, the second to my Facebook Page. They work only with those two accounts of mine. They do not read, collect or store anything about anyone else. To ask about them, or to ask me to delete anything, email me.",
        link: { href: `mailto:${profile.email}`, label: profile.email, ltr: true },
      },
      {
        h: "Planned: visit counts",
        p: "I plan to turn on Cloudflare Web Analytics to count visits. It sets no cookies and stores nothing in your browser. This page will say so when it is on.",
      },
    ],
    updated: "Last updated: 10 December 2026",
  },
  ar: {
    title: "الخصوصية",
    description: "ما يحفظه هذا الموقع وما يرسله: لا ملفات تعريف ارتباط، ولا نماذج، ولا تتبّع. إعدادان فقط يبقيان في متصفحك.",
    eyebrow: "الخصوصية",
    h1: ["الخصوصية، ", "باختصار."],
    lead: "لا يجمع هذا الموقع أي بيانات شخصية: لا ملفات تعريف ارتباط، ولا نماذج، ولا حسابات، ولا تتبّع.",
    sections: [
      {
        h: "في متصفحك",
        p: "إذا غيّرت المظهر أو الصوت، يُحفظ اختيارك في التخزين المحلي لمتصفحك كي يتذكّره الموقع. وتتذكّر علامة مؤقتة أن شاشة التحميل ظهرت، وتُمحى عند إغلاق التبويب. لا يغادر شيء من هذا جهازك.",
      },
      {
        h: "الاستضافة",
        p: "الموقع ملفات ثابتة على GitHub Pages. تسجّل GitHub عناوين IP للزوار لأغراض أمنية، كما يوضّح بيان الخصوصية لديها.",
        link: { href: GITHUB_PRIVACY, label: "بيان الخصوصية لدى GitHub ↗", external: true },
      },
      {
        h: "لا شيء من مواقع أخرى",
        p: "الخطوط والصور والشيفرة كلها من devmaheremad.com. روابط LinkedIn وGitHub وغيرها تفتح صفحاتها، ولكلٍّ منها سياسة خصوصية خاصة بها.",
      },
      {
        h: "البريد",
        p: "إذا راسلتني، يصلني عنوان بريدك ورسالتك، ولا أستخدمهما إلا للرد عليك.",
        link: { href: `mailto:${profile.email}`, label: profile.email, ltr: true },
      },
      {
        h: "تطبيقات النشر الخاصة بي",
        p: "Maher Content Publisher وMaher Page Publisher تطبيقان على Meta أستخدمهما لنشر منشوراتي: الأول على حسابي في Instagram، والثاني على صفحتي في Facebook. يعملان مع هذين الحسابين فقط، ولا يقرآن أي شيء عن أي شخص آخر ولا يجمعانه ولا يخزّنانه. للسؤال عنهما، أو لطلب حذف أي شيء، راسلني.",
        link: { href: `mailto:${profile.email}`, label: profile.email, ltr: true },
      },
      {
        h: "مخطَّط له: عدّ الزيارات",
        p: "أنوي تفعيل Cloudflare Web Analytics لعدّ الزيارات. لا يضع ملفات تعريف ارتباط ولا يخزّن شيئًا في متصفحك. سأذكر ذلك في هذه الصفحة عند تفعيله.",
      },
    ],
    updated: "آخر تحديث: 10 ديسمبر 2026",
  },
};

export const privacyMetadata = (lang: Lang) =>
  pageMetadata({ title: COPY[lang].title, description: COPY[lang].description, path: "/privacy/", lang });

// A short, static page in the site's type and colours. No entrance animation.
export default function PrivacyPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <div className={lang === "ar" ? "ar-sub" : undefined}>
      <JsonLd graph={[breadcrumbs([{ name: t.title, path: "/privacy/" }], lang)]} />
      <main id="main" tabIndex={-1} className="px-5 pb-24 pt-36 sm:px-10">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="mt-8 max-w-[16ch] font-display text-[clamp(3rem,9.5vw,10rem)] font-extrabold leading-[0.88] tracking-tighter">
          <Split t={t.h1} />
        </h1>
        <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ink/75 sm:text-xl">{t.lead}</p>
        <div className="mt-20 grid gap-12 border-t border-line pt-12 md:grid-cols-2">
          {t.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{s.h}</h2>
              <p className="mt-4 max-w-[52ch] leading-relaxed text-ink/75">{s.p}</p>
              {s.link && (
                <a
                  href={s.link.href}
                  dir={s.link.ltr ? "ltr" : undefined}
                  {...(s.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-4 inline-block text-lg text-ink underline decoration-line underline-offset-4 hover:text-cyan"
                >
                  {s.link.label}
                </a>
              )}
            </section>
          ))}
        </div>
        <p className="eyebrow mt-16">{t.updated}</p>
      </main>
      <Footer index="✦" lang={lang} />
    </div>
  );
}
