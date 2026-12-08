"use client";

import { usePathname, useSelectedLayoutSegments } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isArPath, NOT_FOUND_PATH, type Lang } from "./i18n";

const noSubscribe = () => () => {};

/** The language of the address in the browser: "en" in the static HTML and during hydration, then the real one. */
export function useAddressLang(enabled = true): Lang {
  return useSyncExternalStore(
    noSubscribe,
    (): Lang => (enabled && isArPath(window.location.pathname) ? "ar" : "en"),
    (): Lang => "en",
  );
}

/**
 * The current path for language decisions, for components in the root layout (header, preloader, <html> lang).
 * One out/404.html serves every missing address. Next renders it under "/_not-found" and keeps that segment in the
 * router tree on the client, while usePathname() there reports the visitor's address. So on the 404 page the path
 * is "/_not-found" in the static HTML and during hydration (no mismatch), then "/ar/_not-found" right after
 * hydration when the missing address is under /ar/.
 */
export function usePagePath() {
  const pathname = usePathname();
  const top = useSelectedLayoutSegments()[0];
  const notFound = pathname === NOT_FOUND_PATH || top === NOT_FOUND_PATH || top === "_not-found";
  const ar = useAddressLang(notFound) === "ar";
  if (!notFound) return pathname;
  return ar ? `/ar${NOT_FOUND_PATH}` : NOT_FOUND_PATH;
}
