import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";

// The Arabic fonts of the Arabic layout. The 404 and error screens load their own copy on demand (ArabicFonts.tsx).
export const arDisplay = Alexandria({ variable: "--font-ar-display", subsets: ["arabic", "latin"], weight: ["700", "800"] });
export const arBody = IBM_Plex_Sans_Arabic({ variable: "--font-ar-body", subsets: ["arabic", "latin"], weight: ["400", "500", "700"] });

// Set on :root, not on a wrapper, so the menu and the page curtain (both outside the Arabic layout) can use them too.
export const arFontVars = `:root{--font-ar-display:${arDisplay.style.fontFamily};--font-ar-body:${arBody.style.fontFamily}}`;
