import Link from "next/link";
import { notFound } from "next/navigation";
import FieldStage from "@/components/fields/FieldStage";
import { FieldRow, fieldVars, WriteButton } from "@/components/fields/parts";
import LangLink from "@/components/LangLink";
import Motion from "@/components/page/Motion";
import { Crumbs } from "@/components/page/ui";
import { FIELD_SLUGS, FIELD_WORKS, fields, fieldsUi, type FieldSlug } from "@/content/fields";
import { profile } from "@/content/site";
import { localePath, UI, type Lang } from "@/lib/i18n";
import { halfSrcSet } from "@/lib/img";
import { breadcrumbs, fieldImage, JsonLd, pageMetadata, PERSON_ID, SITE } from "@/lib/seo";

const isField = (s: string): s is FieldSlug => (FIELD_SLUGS as readonly string[]).includes(s);

export function fieldMetadata(slug: string, lang: Lang) {
  if (!isField(slug)) return {};
  const f = fields[lang][slug];
  return pageMetadata({ title: f.seo.title, description: f.seo.description, path: `/${slug}/`, image: fieldImage(slug, lang, f.seo.title), lang });
}

const H2 = "font-display text-[clamp(2.3rem,6.2vw,6rem)] font-extrabold leading-[0.95] tracking-tighter";

export default function FieldPage({ slug, lang }: { slug: string; lang: Lang }) {
  if (!isField(slug)) notFound();
  const f = fields[lang][slug];
  const t = fieldsUi[lang];
  const path = `/${slug}/`;
  return (
    <Motion className={lang === "ar" ? "ar-sub" : undefined}>
      <JsonLd
        graph={[
          breadcrumbs([{ name: t.businesses, path: "/business/" }, { name: f.name, path }], lang),
          {
            "@type": "Service",
            name: f.seo.title,
            description: f.seo.description,
            serviceType: f.eyebrow,
            url: `${SITE}${localePath(path, lang)}`,
            provider: { "@id": PERSON_ID },
          },
        ]}
      />
      <main id="main" tabIndex={-1} data-field={slug} style={fieldVars(slug)}>
        <section id="top" data-story data-hint-dock data-step="0" className="field-story">
          {/* Where "See what it holds" lands: the first chapter. */}
          <span id="inside" aria-hidden className="absolute top-[calc(16.7%+90px)]" />
          <div className="field-pin">
            <FieldStage key={slug} slug={slug} rtl={lang === "ar"} labels={{ hold: t.hold, play: t.play }} />

            <div data-panel data-on="1" className="field-panel">
              <div>
                {/* On a phone the photo hangs where this line would be. */}
                <div className="hidden sm:block">
                  <Crumbs items={[{ name: t.businesses, href: "/business/" }, { name: f.name }]} lang={lang} />
                </div>
                {/* The Latin display face is much wider than the Arabic one. */}
                <h1
                  data-hero
                  className={`mt-5 font-display font-extrabold leading-[0.95] tracking-tighter sm:mt-8 ${lang === "ar" ? "text-[clamp(2.9rem,6.6vw,8rem)]" : "text-[clamp(1.8rem,4.1vw,5.4rem)]"}`}
                >
                  <span className="block">{f.h1[0]}</span> <span className="block text-gradient">{f.h1[1]}</span>
                </h1>
                <p data-hero-fade className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink/85 sm:mt-7 sm:text-lg">
                  {f.lead}
                </p>
                <div data-hero-fade className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-9">
                  <WriteButton message={f.message} label={t.write} />
                  <a href="#inside" className="underline decoration-[var(--field)] decoration-2 underline-offset-8">
                    {t.look}
                  </a>
                </div>
              </div>
            </div>

            {f.points.map((p, i) => (
              <div key={p.title} data-panel data-on="0" data-side={i % 2 ? undefined : "end"} className="field-panel">
                <div>
                  <p className="eyebrow">
                    {t.chapter} · <bdi dir="ltr">{`${i + 1} / ${f.points.length}`}</bdi>
                  </p>
                  <h2 className={`mt-4 font-display font-extrabold leading-[1] tracking-tighter sm:mt-6 ${lang === "ar" ? "text-[clamp(2.1rem,4.6vw,5rem)]" : "text-[clamp(1.9rem,3.3vw,3.8rem)]"}`}>{p.title}</h2>
                  <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-ink/85 sm:mt-6 sm:text-xl">{p.text}</p>
                </div>
              </div>
            ))}

            <div data-panel data-on="0" data-side="middle" className="field-panel">
              <div>
                <h2 className="font-display text-[clamp(2.1rem,4.4vw,4.6rem)] font-extrabold leading-[1] tracking-tighter">
                  {t.sceneTitle[0]} <span className="text-gradient">{t.sceneTitle[1]}</span>
                </h2>
                <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-ink/85 sm:text-lg">{f.scene}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-[14vh] sm:px-10">
          <p data-rv className="eyebrow">{t.stepsLabel}</p>
          <h2 data-rv className={`${H2} mt-6`}>
            {t.stepsTitle[0]} <span className="text-gradient">{t.stepsTitle[1]}</span>
          </h2>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {t.steps.map((s, i) => (
              <li key={s.title} data-rv data-spot className="spot flex min-h-72 flex-col justify-between rounded-3xl border border-line bg-bg-2/70 p-7">
                <span aria-hidden className="text-gradient w-fit font-display text-7xl font-extrabold leading-none">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight">{s.title}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-ink/80">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-5 pb-[14vh] sm:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p data-rv className="eyebrow">{t.workLabel}</p>
              <h2 data-rv className={`${H2} mt-6`}>
                {t.workTitle[0]} <span className="text-gradient">{t.workTitle[1]}</span>
              </h2>
            </div>
            <p data-rv className="max-w-[30ch] text-lg text-ink/80">{t.workLead}</p>
          </div>
          <ul className="mt-14 grid gap-5 md:grid-cols-3">
            {FIELD_WORKS.map((w, i) => (
              <li key={w.image} data-rv className={i === 1 ? "md:mt-16" : undefined}>
                <div className="field-reel rounded-3xl border border-line" style={{ "--reel": `${38 + i * 7}s` } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the files are sized WebP */}
                  <img src={w.image} srcSet={halfSrcSet(w.image, w.width)} sizes="(min-width: 768px) 31vw, calc(100vw - 2.5rem)" width={w.width} height={w.height} alt={t.shot(w[lang])} loading="lazy" decoding="async" />
                </div>
                <p className="mt-4 text-lg font-medium">{w[lang]}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="px-5 pb-[14vh] pt-[6vh] sm:px-10">
          <h2 data-rv className="font-display text-[clamp(2.8rem,9vw,9.5rem)] font-extrabold leading-[0.92] tracking-tighter">
            <span className="block">{t.ctaTitle[0]}</span> <span className="block text-gradient">{t.ctaTitle[1]}</span>
          </h2>
          <p data-rv className="mt-8 max-w-[44ch] text-lg leading-relaxed text-ink/80 sm:text-xl">{t.ctaText}</p>
          <div data-rv className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <WriteButton message={f.message} label={t.write} />
            <p className="text-ink/80">
              {t.orMail}{" "}
              <a href={`mailto:${profile.email}`} dir="ltr" className="inline-block font-medium text-ink underline decoration-[var(--field)] decoration-2 underline-offset-8">
                {profile.email}
              </a>
            </p>
          </div>
        </section>

        <section className="border-t border-line py-14">
          <div className="mb-8 flex items-baseline justify-between gap-6 px-5 sm:px-10">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{t.others}</h2>
            <Link href={localePath("/business/", lang)} className="underline decoration-[var(--field)] decoration-2 underline-offset-8">
              {t.all}
            </Link>
          </div>
          <FieldRow but={slug} lang={lang} label={t.others} />
        </section>
        <FieldFooter lang={lang} />
      </main>
    </Motion>
  );
}

/** A short footer: these pages speak to a business owner, so the CV and the job links stay on the other pages. */
export function FieldFooter({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <footer className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line px-5 py-8 text-sm text-muted sm:px-10">
      <span>
        © {new Date().getFullYear()} {ar ? "ماهر المشهراوي" : profile.name}
      </span>
      <Link href={localePath("/", lang)} className="hover:text-ink">
        {UI[lang].home}
      </Link>
      <LangLink className="hover:text-ink">{ar ? "English" : "العربية"}</LangLink>
      <Link href={localePath("/privacy/", lang)} prefetch={false} className="hover:text-ink">
        {ar ? "الخصوصية" : "Privacy"}
      </Link>
    </footer>
  );
}
