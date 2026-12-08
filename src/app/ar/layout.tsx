import { arFontVars } from "@/lib/fonts-ar";

// Arabic fonts load on the Arabic pages only; the English pages keep their Latin fonts.
export default function ArabicLayout({ children }: LayoutProps<"/ar">) {
  return (
    <div lang="ar" dir="rtl" className="ar-page">
      <style dangerouslySetInnerHTML={{ __html: arFontVars }} />
      {children}
    </div>
  );
}
