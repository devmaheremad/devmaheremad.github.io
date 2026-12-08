"use client";

import { useSyncExternalStore } from "react";
import { Alexandria, IBM_Plex_Sans_Arabic, Inter_Tight, JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import ErrorView, { errorLang } from "@/components/ErrorView";
import { THEME_KEY } from "@/lib/theme-script";

const display = Syne({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"], preload: false });
const body = Inter_Tight({ variable: "--font-body", subsets: ["latin"], preload: false });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], preload: false });
const arDisplay = Alexandria({ variable: "--font-ar-display", subsets: ["arabic", "latin"], weight: ["700", "800"], preload: false });
const arBody = IBM_Plex_Sans_Arabic({ variable: "--font-ar-body", subsets: ["arabic", "latin"], weight: ["400", "500", "700"], preload: false });

const noSubscribe = () => () => {};
const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
};

// The last line of defence: an error in the root layout itself. It replaces <html>, so it brings the site's fonts,
// colours and the visitor's theme, and picks the language from the address.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const path = useSyncExternalStore(noSubscribe, () => window.location.pathname, () => "/");
  const theme = useSyncExternalStore(noSubscribe, readTheme, () => "dark");
  const lang = errorLang(path);
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-theme={theme} className={`${display.variable} ${body.variable} ${mono.variable} ${arDisplay.variable} ${arBody.variable}`}>
      <head>
        <title>{lang === "ar" ? "حدث خطأ — ماهر المشهراوي" : "Something went wrong — Maher Almashharawi"}</title>
      </head>
      <body>
        <ErrorView lang={lang} retry={retry} />
      </body>
    </html>
  );
}
