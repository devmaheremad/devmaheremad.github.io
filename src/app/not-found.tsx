import type { Metadata } from "next";
import NotFoundView from "@/components/NotFoundView";

// One static file answers in both languages, so its one <title> carries both. A missing /ar/ address loads the Arabic
// fonts when the page turns Arabic (NotFoundView -> ArabicFonts).
export const metadata: Metadata = { title: { absolute: "Page not found · الصفحة غير موجودة — Maher Almashharawi" } };

export default function NotFound() {
  return <NotFoundView />;
}
