// The link previews (the card WhatsApp, LinkedIn and others show for a link), 1200 x 630 JPEG.
//
//   node scripts/make-og-images.mjs <browser> <address of the served site> [name,name,...]
//
// - Pages for businesses: the first photo of the field with the headline of its page, as public/og/<slug>-<lang>.jpg.
// - Home, Arabic home and case studies: the templates in scripts/brand/.
//
// WhatsApp cuts this picture to about 3:2 while a message is being written and to a square in small places. So every word
// stays in the middle: 115 px from the left and right edges get cut on WhatsApp Web, 285 px in a square.
// The files are kept light, because WhatsApp Web waits only a few seconds for the phone to fetch the page and the picture.
//
// playwright-core is not a dependency of the site: run this where it is installed.
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const [executablePath, address, only] = process.argv.slice(2);

// How far down each photo the picture starts (0 to 100), so the subject stays above the words.
const top = { restaurants: 59, cafes: 52, sweets: 66, "fast-food": 24, clinics: 72, beauty: 56, gyms: 66, hotels: 60, shops: 12 };
const strips = ["cafes", "restaurants", "shops"];

const fields = ["en", "ar"].flatMap((lang) => [...Object.keys(top), "business"].map((slug) => ({ name: slug, slug, lang })));
const brand = [
  { name: "home-en", html: "og-en.html", files: ["src/app/opengraph-image.jpg", "src/app/twitter-image.jpg"] },
  { name: "home-ar", html: "og-ar.html", files: ["public/og/ar.jpg"] },
  { name: "case-studies", html: "og-case-studies.html", files: ["public/og/case-studies.jpg"] },
];
const wanted = only?.split(",");
const jobs = [...fields, ...brand].filter((job) => !wanted || wanted.includes(job.name));

const style = (lang) => `
  .poster { position: fixed; inset: 0; z-index: 2147483647; overflow: hidden; background: #07070a; color: #f4f3ee; text-align: center }
  .poster-photos { position: absolute; inset: 0; display: flex; gap: 6px }
  .poster-photos img { flex: 1 1 0; min-width: 0; width: 0; height: 100%; max-width: none; object-fit: cover }
  .poster::after { content: ""; position: absolute; inset: 0;
    background: linear-gradient(to top, rgb(7 7 10 / .94) 0%, rgb(7 7 10 / .86) 26%, rgb(7 7 10 / .5) 46%, rgb(7 7 10 / 0) 68%) }
  .poster-words { position: absolute; inset: auto 0 36px; z-index: 1 }
  .poster h1 { margin: 0 !important; font-size: ${lang === "ar" ? 78 : 56}px !important; line-height: ${lang === "ar" ? 1.24 : 1.06} !important }
  .poster h1 > span { display: block; width: fit-content; margin-inline: auto; white-space: nowrap }
  .poster p { margin: 18px 0 0; font-size: 27px; line-height: 1; color: rgb(244 243 238 / .8) }`;

// One page per language is opened, for its fonts and styles. The other fields are read from their HTML, headline and colours.
const drawField = async (page, { slug, lang }) => {
  const at = (s) => `${address}/${lang === "ar" ? "ar/" : ""}${s}/`;
  if (!page.url().startsWith(address) || (await page.evaluate(() => document.documentElement.lang)) !== lang) {
    await page.goto(at(slug));
    await page.waitForFunction(() => window.__siteReady);
    await page.addStyleTag({ content: style(lang) });
  }
  const photos = (slug === "business" ? strips : [slug]).map((s) => ({ src: `/fields/${s}-0-1440.webp`, y: slug === "business" ? 45 : top[s] }));
  await page.evaluate(
    async ({ url, photos }) => {
      const read = new DOMParser().parseFromString(await (await fetch(url)).text(), "text/html");
      const main = read.querySelector("main").cloneNode(false);
      const poster = Object.assign(document.createElement("div"), { className: "poster" });
      const holder = Object.assign(document.createElement("div"), { className: "poster-photos" });
      for (const { src, y } of photos) {
        const img = Object.assign(new Image(), { src });
        img.style.objectPosition = `50% ${y}%`;
        holder.append(img);
        await img.decode();
      }
      const words = Object.assign(document.createElement("div"), { className: "poster-words" });
      words.append(read.querySelector("h1"), Object.assign(document.createElement("p"), { textContent: "devmaheremad.com" }));
      poster.append(holder, words);
      main.append(poster);
      document.querySelector("[data-poster-page]")?.remove();
      main.dataset.posterPage = "";
      // Next to the page's own main: the wrapper around it carries the fonts of the language.
      document.querySelector("main").after(main);
      await document.fonts.ready;
      // A long headline gets smaller, so it also fits the square.
      const h1 = words.querySelector("h1");
      const widest = Math.max(...[...h1.children].map((line) => line.getBoundingClientRect().width));
      if (widest > 590) h1.style.setProperty("font-size", `${(parseFloat(getComputedStyle(h1).fontSize) * 590) / widest}px`, "important");
    },
    { url: at(slug), photos },
  );
  return [`public/og/${slug}-${lang}.jpg`];
};

const drawBrand = async (page, { html, files }) => {
  await page.goto(pathToFileURL(resolve("scripts/brand", html)).href);
  await page.evaluate(() => document.fonts.ready);
  return files;
};

const browser = await chromium.launch({ executablePath });
try {
  const work = async () => {
    const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: "dark" });
    const page = await context.newPage();
    for (let job; (job = jobs.shift()); ) {
      const [first, ...copies] = await (job.html ? drawBrand : drawField)(page, job);
      await page.waitForTimeout(400);
      await page.screenshot({ path: first, type: "jpeg", quality: job.html ? 82 : 60 });
      for (const copy of copies) copyFileSync(first, copy);
    }
  };
  await Promise.all([work(), work()]);
} finally {
  await browser.close();
}
