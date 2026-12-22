// Draws the stills and the stand-in films of the pages for businesses, for visitors without a graphics card.
//
//   1. Copy scripts/film/page.tsx to src/app/lab/page.tsx, run `pnpm build`, and serve `out/`. Delete src/app/lab after.
//   2. node scripts/film/film.mjs <browser> <address> <folder> <slug> <dark|light> <frames> [fps=20]
//      writes <folder>/<slug>-<theme>/f0000.png and on, 960 x 720, see-through. A film is 12 seconds: 240 frames.
//   3. ffmpeg, from that folder:
//      still  ffmpeg -i f0000.png -c:v libwebp -pix_fmt yuva420p -quality 82 public/fields/<slug>-<theme>.webp
//      small  the same with -vf scale=480:-1, as <slug>-<theme>-480.webp
//      film   ffmpeg -framerate 20 -i f%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -crf 36 -b:v 0 public/fields/<slug>-dark.webm
//
// playwright-core is not a dependency of the site: run this where it is installed.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const [executablePath, address, out, slug, theme, frames, fps = "20"] = process.argv.slice(2);
const dir = `${out}/${slug}-${theme}`;
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ executablePath, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
  await page.goto(`${address}/lab/?s=${slug}&theme=${theme}&film=1`);
  await page.waitForFunction(() => typeof window.__draw === "function");
  // Two frames to warm up: the shaders and the first reflections.
  for (let i = 0; i < 2; i++) await page.evaluate(() => window.__draw(0));
  for (let i = 0; i < Number(frames); i++) {
    const file = `${dir}/f${String(i).padStart(4, "0")}.png`;
    if (!existsSync(file)) writeFileSync(file, Buffer.from(await page.evaluate((t) => window.__draw(t), i / Number(fps)), "base64"));
  }
} finally {
  await browser.close();
}
