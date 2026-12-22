// The link previews of the pages for businesses: the opening screen of each page, 1200 x 630, as public/og/<slug>-<lang>.jpg.
//
//   node scripts/make-og-images.mjs <browser> <address of the served site> [slug,slug,...]
//
// playwright-core is not a dependency of the site: run this where it is installed.
import { chromium } from "playwright-core";

const [executablePath, address, only] = process.argv.slice(2);
const all = ["restaurants", "cafes", "sweets", "fast-food", "clinics", "beauty", "gyms", "hotels", "shops", "business"];
const jobs = (only ? only.split(",") : all).flatMap((slug) => [
  { slug, lang: "en" },
  { slug, lang: "ar" },
]);

// Only the headline, the photos and his address: no menu, no buttons.
const style = (lang) => `
  header, .field-hold, [data-hero-fade]:not(.field-ring), [data-panel] nav, main nav:not(.field-ring), [data-sound-hint] { display: none !important }
  .field-ring ul, .field-ring .field-card { animation: none !important }
  .field-room { --w: 560px !important }
  .field-panel { padding: 0 3.5rem !important }
  .field-panel > div { width: 44vw !important }
  h1 { font-size: ${lang === "ar" ? 66 : 49}px !important; margin: 0 !important }
  h1 > span { white-space: nowrap }
  #top > div:first-child { padding: 0 4rem !important }
  #top:not([data-story]) { min-height: 0 !important; justify-content: center !important; height: 630px; padding: 0 !important }
  .field-ring { --card: 205px !important; position: fixed !important; top: 120px; ${lang === "ar" ? "left: -23%; right: 23%" : "left: 20%; right: -20%"}; }
  main[data-field]::after { content: "devmaheremad.com"; position: fixed; ${lang === "ar" ? "right" : "left"}: 3.5rem; bottom: 2.4rem; z-index: 9; font-size: 25px; color: var(--muted) }`;

const browser = await chromium.launch({ executablePath });
try {
  const work = async () => {
    const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", reducedMotion: "no-preference" });
    const page = await context.newPage();
    for (let job; (job = jobs.shift()); ) {
      const { slug, lang } = job;
      await page.goto(`${address}/${lang === "ar" ? "ar/" : ""}${slug}/`);
      await page.waitForFunction(() => window.__siteReady);
      await page.addStyleTag({ content: style(lang) });
      // Long enough for the small photos to load and settle.
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `public/og/${slug}-${lang}.jpg`, type: "jpeg", quality: 86 });
    }
  };
  await Promise.all([work(), work(), work(), work()]);
} finally {
  await browser.close();
}
