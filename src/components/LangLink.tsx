"use client";

import Link from "next/link";
import { usePagePath } from "@/lib/page-path";
import type { ReactNode } from "react";
import { counterpart, isArPath } from "@/lib/i18n";

// The language switch: the same page in the other language (/work/ <-> /ar/work/). `href` overrides it where the page
// has no twin (the 404 page passes the other home page). No prefetch: the other language's fonts load only when the
// visitor switches (PageTransition fetches the page on click).
export default function LangLink({ children, className, href }: { children: ReactNode; className?: string; href?: string }) {
  const twin = counterpart(usePagePath());
  const to = href ?? twin;
  const ar = isArPath(to);
  return (
    <Link href={to} prefetch={false} hrefLang={ar ? "ar" : "en"} lang={ar ? "ar" : "en"} data-transition={ar ? "العربية" : "English"} className={className}>
      {children}
    </Link>
  );
}
