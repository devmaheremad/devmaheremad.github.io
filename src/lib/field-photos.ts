import type { FieldSlug } from "@/content/fields";

// The photos of the pages for businesses: five per field, 5:4, written by scripts/make-field-photos.py.
// Photo 0 opens the page; 1 to 4 stand next to the four chapters.
export const PHOTO_COUNT = 5;

const file = (slug: FieldSlug, n: number, width: number) => `/fields/${slug}-${n}-${width}.webp`;

/** A photo of the stage. `sizes` follows .field-photo in fields.css: tall screens crop the photo to the frame's height. */
export const stagePhoto = (slug: FieldSlug, n: number) => ({
  src: file(slug, n, 1440),
  srcSet: [800, 1440, 2400].map((w) => `${file(slug, n, w)} ${w}w`).join(", "),
  sizes: "(max-aspect-ratio: 1/1) 48vh, min(60vw, 116vh)",
});

/** The same photo 0 on a card. */
export const cardPhoto = (slug: FieldSlug) => ({
  src: file(slug, 0, 800),
  srcSet: [480, 800, 1440].map((w) => `${file(slug, 0, w)} ${w}w`).join(", "),
});

/** Starts loading the photo a field's page opens on, while the curtain is still closing over the page before it. */
export const fetchFirstPicture = (slug: FieldSlug) => {
  const { sizes, srcSet } = stagePhoto(slug, 0);
  Object.assign(new Image(), { sizes, srcset: srcSet });
};

/** The picture a page opens on. The preloader and the page curtain wait for it a moment, so the page never opens on an
 *  empty frame. Resolves at once on pages without one, and also when the picture fails. */
export const firstPicture = (): Promise<unknown> => {
  const img = document.querySelector<HTMLImageElement>("img[data-first-picture]");
  return img ? img.decode().catch(() => {}) : Promise.resolve();
};
