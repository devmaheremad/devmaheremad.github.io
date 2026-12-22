# Changelog

All notable changes to devmaheremad.com. The format follows Keep a Changelog
(https://keepachangelog.com/en/1.1.0/), and versions follow the plan in `docs/RELEASES.md`.
Audit row IDs (for example `NAV-03`) refer to `docs/audits/2026-12-08/portfolio-delivery-audit.xlsx` (kept locally).

## [Unreleased]

## [1.2.1] - 2026-12-22

### Changed
- The link previews of the pages for businesses show the photo of the field over the whole card, with the headline in the
  middle, so WhatsApp no longer cuts the words when it crops the picture. The previews of the home pages and the case
  studies keep their words away from the edges too.
- All link previews are lighter JPEG files, for phones that have little time to fetch them.

## [1.2.0] - 2026-12-22

### Changed
- The photos on the pages for businesses move in depth again, like the first version: the photo of the screen being read
  keeps turning, the other four circle around it, in front and behind, and the camera swings around them all. Scrolling to
  the next screen is one movement that always plays to its end, together with the text.
- The cards of the other fields, and the cards on `/business/`, keep turning in depth too, with sharper photos.

### Fixed
- These pages run smoothly on computers without a graphics card: 44 to 53 frames a second on a 1920 px window where it was
  17. Each photo is one layer, the light behind them stands still, and the page orders the photos by depth itself.

## [1.1.3] - 2026-12-22

### Fixed
- The cards of the other fields, under every page for businesses and on `/business/`, show each photo in its own card
  again, and the ring on `/business/` turns again. Their styles were lost in 1.1.1.

## [1.1.2] - 2026-12-22

### Changed
- On phones, the note about the sound no longer covers the photo of the pages for businesses: it is one slim line at the
  foot of the screen.

### Fixed
- On small phones, and on any phone while the browser's bars are open, the headline of these pages no longer climbs over
  the photo.

## [1.1.1] - 2026-12-22

### Changed
- The pages for businesses show real photographs instead of scenes drawn in code: five per field, hanging in a room that
  never stops moving and turns with the scroll. The cards, `/business/` and the link previews show them too. The photos
  are from Unsplash (`docs/LICENSES.md`), and each page says they are an example.
- These pages open with the short loading screen, which waits for the first photo. The page curtain waits for it too.

### Fixed
- The freeze right after one of these pages opened: the scene was being built while the page was already moving. Nothing
  heavy runs there any more.
- On a phone held sideways, the headline of these pages no longer runs into the menu.

### Removed
- The nine scenes, their films and `scripts/film/`. `scripts/make-field-photos.py` and `scripts/make-og-images.mjs` make
  the photos and the previews.

## [1.1.0] - 2026-12-22

### Added
- Pages for businesses, English and Arabic: one page per field (restaurants, cafés, sweets and bakeries, fast food,
  clinics, beauty salons, gyms, hotels and chalets, shops) and `/business/`, which holds them all. Each page has its own
  3D scene, drawn in code, that never stops moving and turns with the scroll; a button that opens a WhatsApp chat; and its
  own link preview. A visitor without a graphics card gets a short film of the same scene (`scripts/film/`). A button
  pauses the motion.
- "For businesses" in the menu, and the new pages in the sitemap and `llms.txt`.
- Two client sites in Work, Business websites, in English and Arabic: the Trader$Location landing page and Aboud
  Al-Sharyan's marketing website, each with a 1440 x 900 capture and its 720 px copy.
- Privacy page, English and Arabic: "My publishing apps", the privacy and data-deletion text for the Meta apps
  Maher Content Publisher (the owner's Instagram account) and Maher Page Publisher (his Facebook Page), which only
  post to those two accounts of his.

### Fixed
- The privacy page showed "Something went wrong" on large screens: a section already in range while its trigger was being
  made stopped the page. Headline words no longer break inside a word or before a full stop on phones.

## [1.0.0] - 2026-12-08

The first tagged release. Fixes from the 2026-12-08 delivery audit, merged from branch `audit-fixes-2026-12` (pull
request #2). The motion is unchanged. Visible changes, with the owner's OK: the 3D name on portrait screens and the
Arabic font in mono labels.

### Added
- Bilingual 404 page in the site's style, with one `<title>` and a link home in the visitor's language. (NAV-03, TXT-17)
- Error and global-error screens in the site's style, English and Arabic. (NAV-04)
- Skip link and a focusable `main`. The header comes back when it holds keyboard focus. (A11Y-02, A11Y-03)
- Web app manifest. (RESP-16)
- Short privacy page in English and Arabic, linked from the footer. (TXT-14, HAND-17)
- `docs/cloudflare-setup.md`: proxy, Full (strict), security headers with a tested CSP, cache rules, Web Analytics.
  (SECF-08, SECF-09, OPS-11, PERF-12, SEO-19; not applied yet)
- `LICENSE` and `docs/LICENSES.md`. (HAND-12)
- This changelog and the release plan in `docs/RELEASES.md`. (TEST-15, HAND-13)

### Changed
- `srcset`, `sizes`, `width` and `height` on the home page images, with half-size WebP copies, including the three
  phone captures in the Sailors section. (PERF-04)
- One definition per font. The 404 and error screens load the Arabic fonts only when needed. (TEST-02)
- The code of the 404 and error screens loads only where those screens render, not with every page. (NAV-03, NAV-04)
- The audio context is created on the visitor's first click or tap. Sound stays off on load and starts on that gesture.
  The old automatic start in browsers that allowed autoplay is removed. (TEST-02)
- `og:locale` `en_US` (alternate `ar_AR`) on the English home page. (SEO-10)
- pnpm 12 replaces npm, with a 3-day minimum release age, a no-downgrade trust policy and a cross-spawn override.
  (SECB-18, SECB-19)
- ESLint 10. (TEST-12)
- CI lints, typechecks and builds every pull request, and the deploy runs the same checks first. (OPS-14)
- README: pnpm commands and the checks. (TEST-16)
- `package.json` version 1.0.0, matching the tag `v1.0.0`. (TEST-15, HAND-13)

### Fixed
- Language switch on the 404 page pointed to a missing page. (NAV-02)
- Menu keeps focus while open and returns it to the menu button on close. (A11Y-11)
- Logo accessible name contains its visible text; header labels are in Arabic on Arabic pages. (A11Y-01, A11Y-13,
  TXT-16)
- Heading levels no longer skip on case study and stories pages. (A11Y-06, SEO-11)
- Text contrast in the Sailors section and in the light theme. (A11Y-04, RESP-12)
- The hero name fits small and landscape phone screens, in the CSS layer and in the 3D scene: on portrait screens
  the 3D MAHER fills about 87% of the width instead of running past both edges. No sideways scroll at 320-360 px.
  (RESP-01, RESP-06)
- Logical (start/end) position and margin classes, so Arabic pages mirror correctly. (RESP-05)
- Console warnings: unused font preloads and a GSAP "target not found" on Arabic pages. (TEST-02)
- With JavaScript off, the loading screen no longer covers the page. (TEST-14)
- Arabic letters in mono labels render in IBM Plex Sans Arabic instead of an enlarged Arial. (PERF-05)
- The Arabic skip link uses the Arabic font with no letter spacing; it sits outside the Arabic page wrapper. (A11Y-02)

## [0.1.0] - 2026-12-03

The site as built from 2026-11-03 to 2026-12-03 (`main` at `87705b1`), before any version tag:
- English and Arabic pages:
  - home: WebGL hero, work, experience and contact;
  - chapters, case studies, strengths, decisions and stories.
- Light and dark themes, a preloader, smooth scrolling and GSAP motion.
- Sound design synthesized in code.
- Open Graph images, canonical URLs, structured data, sitemap and robots.
- Custom domain devmaheremad.com on GitHub Pages.

[Unreleased]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.2.1...main
[1.2.1]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.1.3...v1.2.0
[1.1.3]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/devmaheremad/devmaheremad.github.io/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/devmaheremad/devmaheremad.github.io/compare/87705b1...v1.0.0
[0.1.0]: https://github.com/devmaheremad/devmaheremad.github.io/tree/87705b1
