import type { CSSProperties } from "react";
import { FieldCard, fieldVars, WriteButton } from "@/components/fields/parts";
import Motion from "@/components/page/Motion";
import { Crumbs } from "@/components/page/ui";
import { FIELD_SLUGS, fieldsUi } from "@/content/fields";
import type { Lang } from "@/lib/i18n";
import { breadcrumbs, fieldImage, JsonLd, pageMetadata } from "@/lib/seo";
import { FieldFooter } from "./FieldPage";

export function fieldsIndexMetadata(lang: Lang) {
  const t = fieldsUi[lang].index;
  return pageMetadata({ title: t.title, description: t.description, path: "/business/", image: fieldImage("business", lang, t.title), lang });
}

// Every field in one place: the nine photos stand on a ring that keeps turning.
export default function FieldsIndex({ lang }: { lang: Lang }) {
  const t = fieldsUi[lang];
  return (
    <Motion className={lang === "ar" ? "ar-sub" : undefined}>
      <JsonLd graph={[breadcrumbs([{ name: t.businesses, path: "/business/" }], lang)]} />
      <main id="main" tabIndex={-1} data-field="restaurants" style={fieldVars("restaurants")} className="overflow-x-clip">
        <section id="top" className="flex min-h-[100svh] flex-col justify-between gap-8 pb-10 pt-28">
          <div className="px-5 sm:px-10">
            <Crumbs items={[{ name: t.businesses }]} lang={lang} />
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <h1 data-hero className="font-display text-[clamp(3rem,8vw,8.5rem)] font-extrabold leading-[0.92] tracking-tighter">
                <span className="block">{t.index.h1[0]}</span> <span className="block text-gradient">{t.index.h1[1]}</span>
              </h1>
              <div className="lg:max-w-[34ch]">
                <p data-hero-fade className="text-lg leading-relaxed text-ink/80">{t.index.lead}</p>
                <div data-hero-fade className="mt-6">
                  <WriteButton message={t.index.message} label={t.write} />
                </div>
              </div>
            </div>
          </div>
          <nav aria-label={t.all} data-hero-fade className="field-ring" dir="ltr">
            <ul>
              {FIELD_SLUGS.map((s, i) => (
                <li key={s} style={{ "--i": i } as CSSProperties} dir={lang === "ar" ? "rtl" : "ltr"}>
                  <FieldCard slug={s} lang={lang} place="ring" />
                </li>
              ))}
            </ul>
          </nav>
        </section>
        <section aria-label={t.all} className="grid grid-cols-2 gap-4 px-5 pb-[12vh] pt-[6vh] sm:grid-cols-3 sm:px-10">
          {FIELD_SLUGS.map((s) => (
            <div key={s} data-rv className="aspect-[4/5] sm:aspect-square">
              <FieldCard slug={s} lang={lang} place="grid" />
            </div>
          ))}
        </section>
        <FieldFooter lang={lang} />
      </main>
    </Motion>
  );
}
