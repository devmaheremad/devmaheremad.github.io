import type { Metadata } from "next";
import LazyNotFoundView from "@/components/LazyNotFoundView";

// One static file answers in both languages, so its one <title> carries both. A missing /ar/ address loads the Arabic
// fonts when the page turns Arabic (NotFoundView -> ArabicFonts). The view's code loads only on the 404 page.
export const metadata: Metadata = { title: { absolute: "Page not found · الصفحة غير موجودة — Maher Almashharawi" } };

export default function NotFound() {
  return <LazyNotFoundView />;
}
