"use client";

import Contact from "@/components/Contact";
import ErrorView, { errorLang } from "@/components/ErrorView";
import { usePagePath } from "@/lib/page-path";

// A render error inside a page: the site's header stays, the page area shows the error screen in the page's language.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  const lang = errorLang(usePagePath());
  return (
    <>
      <ErrorView lang={lang} retry={retry} />
      <Contact index="✦" lang={lang} />
    </>
  );
}
