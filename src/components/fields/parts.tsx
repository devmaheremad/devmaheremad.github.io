import Link from "next/link";
import type { CSSProperties } from "react";
import { FIELD_COLOURS, FIELD_SLUGS, fields, type FieldSlug } from "@/content/fields";
import { profile } from "@/content/site";
import { cardPhoto } from "@/lib/field-photos";
import { localePath, type Lang } from "@/lib/i18n";

/** The field's colours as CSS variables; fields.css picks the pair of the current theme. */
export const fieldVars = (slug: FieldSlug) => {
  const { dark, light } = FIELD_COLOURS[slug];
  return { "--f-dark": dark[0], "--f-dark-2": dark[1], "--f-light": light[0], "--f-light-2": light[1] } as CSSProperties;
};

/** Opens WhatsApp with the message already written: the visitor only adds the name of their place. */
export function WriteButton({ message, label }: { message: string; label: string }) {
  return (
    <a href={`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" data-magnetic className="field-write">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300a.5.5 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.800 11.900 11.900 0 0 0 4.600 4c1.700.7 2.400.8 3.200.7a2.700 2.700 0 0 0 1.800-1.300 2.200 2.200 0 0 0 .2-1.300c-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      {label}
    </a>
  );
}

// How wide the photo is drawn on a card: it covers the card's height.
const CARD_SIZES = {
  row: "(min-width: 640px) 25rem, 23rem",
  ring: "(min-width: 640px) 27rem, 14rem",
  grid: "(min-width: 640px) 42vw, 70vw",
};

export function FieldCard({ slug, lang, tabIndex, place }: { slug: FieldSlug; lang: Lang; tabIndex?: number; place: keyof typeof CARD_SIZES }) {
  const f = fields[lang][slug];
  return (
    <Link href={localePath(`/${slug}/`, lang)} prefetch={false} tabIndex={tabIndex} data-transition={f.name} data-photo={slug} className="field-card" style={fieldVars(slug)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export (no image optimizer); the files are sized WebP */}
      <img {...cardPhoto(slug)} sizes={CARD_SIZES[place]} alt="" width={480} height={384} loading={place === "ring" ? "eager" : "lazy"} decoding="async" />
      <span className="p-5 font-display text-lg font-bold leading-tight sm:text-xl">{f.name}</span>
    </Link>
  );
}

/** The other fields, in a row that keeps moving. The second copy only fills the loop: it is hidden from readers. */
export function FieldRow({ but, lang, label }: { but: FieldSlug; lang: Lang; label: string }) {
  const rest = FIELD_SLUGS.filter((s) => s !== but);
  return (
    <nav aria-label={label} className="field-row">
      <div className="field-row-track">
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined} className="flex">
            {rest.map((s) => (
              <li key={s} className="h-72 w-56 shrink-0 pe-4 sm:h-80 sm:w-64">
                <FieldCard slug={s} lang={lang} place="row" tabIndex={copy ? -1 : undefined} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </nav>
  );
}
