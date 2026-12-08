"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
// The same stylesheets as the root layout, in the same order, so every page keeps one shared CSS file.
import "lenis/dist/lenis.css";
import "./globals.css";
import { body, display, mono } from "@/lib/fonts";
import { isArPath } from "@/lib/i18n";
import { THEME_KEY } from "@/lib/theme-script";

// Next loads global-error with every page, so the screen itself loads only when the root layout fails.
const ErrorView = dynamic(() => import("@/components/ErrorView"));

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
  const lang = isArPath(path) ? "ar" : "en";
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
