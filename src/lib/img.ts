// Every work capture has a half-width copy next to it (scripts/make-half-images.py): <name>-<half width>.webp.
// The browser picks one from `sizes`: phones and 1x screens get the half copy, large 2x screens the original.

/** "x-720.webp 720w, x.webp 1440w" for a capture `width` pixels wide. */
export function halfSrcSet(src: string, width: number) {
  const half = Math.floor(width / 2);
  return `${src.replace(/\.webp$/, `-${half}.webp`)} ${half}w, ${src} ${width}w`;
}

/** The desktop captures of the work and storefront sections are all 1440x900. */
export const CAPTURE = { width: 1440, height: 900 } as const;

/** The Sailors browser frame: 7 of 12 columns from 1024px up, the page width below. */
export const SAILORS_FRAME_SIZES = "(min-width: 1024px) 55vw, calc(100vw - 2.5rem)";

/** The Sailors phone frame: 23% of the browser frame, shown from 768px up (hidden below, so never loaded there). */
export const SAILORS_PHONE_SIZES = "(min-width: 1024px) 13vw, 23vw";
