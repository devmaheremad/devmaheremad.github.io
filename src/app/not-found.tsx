import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import NotFoundView from "@/components/NotFoundView";

// One out/404.html serves every missing address, English and Arabic. The Arabic fonts are not preloaded here, so the
// English 404 does not fetch them; a missing /ar/ address loads them when the page turns Arabic (NotFoundView).
const arDisplay = Alexandria({ variable: "--font-ar-display", subsets: ["arabic", "latin"], weight: ["700", "800"], preload: false });
const arBody = IBM_Plex_Sans_Arabic({ variable: "--font-ar-body", subsets: ["arabic", "latin"], weight: ["400", "500", "700"], preload: false });
const fontVars = `:root{--font-ar-display:${arDisplay.style.fontFamily};--font-ar-body:${arBody.style.fontFamily}}`;

// One static file answers in both languages, so its one <title> carries both.
export const metadata: Metadata = { title: { absolute: "Page not found · الصفحة غير موجودة — Maher Almashharawi" } };

export default function NotFound() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: fontVars }} />
      <NotFoundView />
    </>
  );
}
