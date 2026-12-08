"use client";

import dynamic from "next/dynamic";
import { isArPath } from "@/lib/i18n";
import { usePagePath } from "@/lib/page-path";

// error.tsx sits in the root layout, so anything it imports statically ships with every page. The screen and the
// footer load only when an error actually happens.
const ErrorView = dynamic(() => import("@/components/ErrorView"));
const Contact = dynamic(() => import("@/components/Contact"));

// A render error inside a page: the site's header stays, the page area shows the error screen in the page's language.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const lang = isArPath(usePagePath()) ? "ar" : "en";
  return (
    <>
      <ErrorView lang={lang} retry={retry} />
      <Contact index="✦" lang={lang} />
    </>
  );
}
