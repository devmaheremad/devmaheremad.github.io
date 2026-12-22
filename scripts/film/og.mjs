// The link previews of the pages for businesses: the opening screen of each page, 1200 x 630, as public/og/<slug>-<lang>.jpg.
//
//   node scripts/film/og.mjs <browser> <address of the served site> [slug,slug,...]
//
// playwright-core is not a dependency of the site: run this where it is installed.
import { chromium } from "playwright-core";

const [executablePath, address, only] = process.argv.slice(2);
const all = ["restaurants", "cafes", "sweets", "fast-food", "clinics", "beauty", "gyms", "hotels", "shops", "business"];
const browser = await chromium.launch({ executablePath });
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", reducedMotion: "no-preference" });
  const page = await context.newPage();
  // The still, not the film: every run gives the same picture.
  await page.route("**/*.webm", (route) => route.abort());
  for (const slug of only ? only.split(",") : all)
    for (const lang of ["en", "ar"]) {
      await page.goto(`${address}/${lang === "ar" ? "ar/" : ""}${slug}/`);
      await page.waitForFunction(() => window.__siteReady);
      // Only the headline, the scene and his address: no menu, no buttons.
      await page.addStyleTag({
        content: `
          header, .field-hold, [data-hero-fade]:not(.field-ring), [data-panel] nav, main nav:not(.field-ring), [data-sound-hint] { display: none !important }
          .field-still, .field-ring ul, .field-ring .field-card { animation: none !important }
          .field-panel { padding: 0 4rem !important }
          .field-panel > div { width: 44vw !important }
          h1 { font-size: ${lang === "ar" ? 74 : 62}px !important; margin: 0 !important }
          h1 > span { white-space: nowrap }
          #top > div:first-child { padding: 0 4rem !important }
          #top:not([data-story]) { min-height: 0 !important; justify-content: center !important; height: 630px; padding: 0 !important }
          .field-ring { --card: 205px !important; position: fixed !important; top: 120px; ${lang === "ar" ? "left: -23%; right: 23%" : "left: 20%; right: -20%"}; }
          main[data-field]::after { content: "devmaheremad.com"; position: fixed; ${lang === "ar" ? "right" : "left"}: 4rem; bottom: 2.6rem; z-index: 9; font-size: 25px; color: var(--muted) }`,
      });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `public/og/${slug}-${lang}.jpg`, type: "jpeg", quality: 84 });
    }
} finally {
  await browser.close();
}
