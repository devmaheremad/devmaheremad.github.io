# Third-party licences

Audit row HAND-12. Read from `package-lock.json` and `node_modules/*/package.json` on 2026-12-08 (branch
`audit-fixes-2026-12`). Update this file when a dependency is added or removed.

The site's own code and content: see `LICENSE` at the repo root.

## Shipped to the browser

These packages, or parts of them, end up in the files that visitors download.

| Package | Version | Licence | Used for |
|---|---|---|---|
| next | 16.4.5 | MIT | framework, router, static export |
| react, react-dom | 19.3.0 | MIT | UI |
| three | 0.187.0 | MIT | 3D hero |
| @react-three/fiber | 9.8.2 | MIT | React renderer for three.js |
| @react-three/drei | 10.7.9 | MIT | hero helpers: `Text` (troika), `MeshTransmissionMaterial`, `Environment`, `Lightformer` |
| gsap | 3.15.0 | GSAP Standard "no charge" licence (https://gsap.com/standard-license) | scroll and text animation, SplitText |
| @gsap/react | 2.1.2 | GSAP Standard licence (same link) | `useGSAP` hook |
| lenis | 1.3.27 | MIT | smooth scrolling |
| webgl-constants | 1.1.1 | MIT (in its `LICENSE` file; its `package.json` has no licence field) | pulled in by `detect-gpu`, a drei dependency |

The rest of the production tree, counted from the lockfile:
- 73 packages MIT, 21 Apache-2.0, 5 ISC, 2 BSD-3-Clause, 1 0BSD;
- `caniuse-lite` (CC-BY-4.0) is build-time browser data. It is not shipped.

GSAP has no licence fee but comes with conditions. Read the terms at the link above before reusing this code elsewhere.

## Fonts

All fonts are self-hosted. `next/font` downloads the Google fonts at build time, so visitors never contact Google.

| Font | Licence | Where |
|---|---|---|
| Syne | SIL Open Font License 1.1 | Latin display (`src/lib/fonts.ts`); `@fontsource/syne` 5.3.0 gives `public/fonts/syne-800.woff` for the 3D hero text and the brand scripts |
| Inter Tight | SIL OFL 1.1 | Latin body |
| JetBrains Mono | SIL OFL 1.1 | labels and code |
| Alexandria | SIL OFL 1.1 | Arabic display (`src/lib/fonts-ar.ts`) |
| IBM Plex Sans Arabic | SIL OFL 1.1 | Arabic body |

OFL allows use, embedding and redistribution with the software. It forbids selling the fonts on their own.

## Build tools only (not shipped)

| Package | Licence | Note |
|---|---|---|
| sharp and `@img/sharp-*` (optional) | Apache-2.0, libvips LGPL-3.0-or-later | Next.js image tool. The static export uses `images.unoptimized`, so it does not run in the build. |
| tailwindcss, @tailwindcss/* | MIT | CSS build |
| lightningcss (with platform builds) | MPL-2.0 | CSS build, used by Tailwind |
| typescript | Apache-2.0 | type checks |
| eslint, eslint-config-next and plugins | MIT | lint |
| axe-core | MPL-2.0 | pulled in by `eslint-plugin-jsx-a11y` |
| argparse | Python-2.0 | pulled in by `js-yaml` in the lint tool chain |
| @types/* | MIT | types |

Dev tree, counted from the lockfile:
- 319 MIT, 18 Apache-2.0, 13 ISC, 13 MPL-2.0, 7 BSD-2-Clause;
- one package each under BSD-3-Clause, 0BSD, BlueOak-1.0.0, CC0-1.0 and Python-2.0.

MPL-2.0 and LGPL cover only those tools' own files. Nothing from them is copied into the site.

## Images and sound

- **`public/work/`**: screenshots of client and employer products. They belong to their owners. **Owner to confirm:**
  written permission to show each one (left for the owner, 2026-12-08).
- **`public/og/`, the icons and the 3D hero**: made for this site.
- **Sound effects**: synthesized in code (`src/lib/sound.ts`). There are no audio files.
