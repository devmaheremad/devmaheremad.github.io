"use client";

import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";

// The Arabic fonts for screens outside the Arabic layout (404, error, global error), loaded with next/dynamic only when
// such a screen turns Arabic. Their own definitions, not lib/fonts-ar.ts: a font that the 404 or error screen imports
// counts as used on every route, so the shared one would be preloaded on the English pages too. preload: false keeps
// them out of every page's <head>.
const arDisplay = Alexandria({ variable: "--font-ar-display", subsets: ["arabic", "latin"], weight: ["700", "800"], preload: false });
const arBody = IBM_Plex_Sans_Arabic({ variable: "--font-ar-body", subsets: ["arabic", "latin"], weight: ["400", "500", "700"], preload: false });
const vars = `:root{--font-ar-display:${arDisplay.style.fontFamily};--font-ar-body:${arBody.style.fontFamily}}`;

export default function ArabicFonts() {
  return <style dangerouslySetInnerHTML={{ __html: vars }} />;
}
