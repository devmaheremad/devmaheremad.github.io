"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { isArPath, NOT_FOUND_PATH } from "./i18n";

const noSubscribe = () => () => {};

/**
 * The current path for language decisions. On the 404 page Next reports "/_not-found" in both languages, so the
 * language comes from the address in the browser: English in the static HTML and during hydration (no mismatch),
 * then "/ar/_not-found" right after hydration when the missing address is under /ar/.
 */
export function usePagePath() {
  const pathname = usePathname();
  const notFound = pathname === NOT_FOUND_PATH || pathname === `${NOT_FOUND_PATH}/`;
  const ar = useSyncExternalStore(
    noSubscribe,
    () => notFound && isArPath(window.location.pathname),
    () => false,
  );
  if (!notFound) return pathname;
  return ar ? `/ar${NOT_FOUND_PATH}` : NOT_FOUND_PATH;
}
