"use client";

import { useSyncExternalStore } from "react";
// The same stylesheets as the root layout, in the same order, so every page keeps one shared CSS file.
import "lenis/dist/lenis.css";
import "./globals.css";
import ErrorView, { errorLang } from "@/components/ErrorView";
import { body, display, mono } from "@/lib/fonts";
import { THEME_KEY } from "@/lib/theme-script";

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
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-theme={theme} className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        <title>{lang === "ar" ? "حدث خطأ — ماهر المشهراوي" : "Something went wrong — Maher Almashharawi"}</title>
      </head>
      <body>
        <ErrorView lang={lang} retry={retry} />
      </body>
    </html>
  );
}
