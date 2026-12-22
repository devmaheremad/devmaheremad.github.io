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
- **`public/fields/`** (the photos of the pages for businesses): from Unsplash, under the
  [Unsplash License](https://unsplash.com/license): free for commercial use, no credit required, not to be sold as they
  are. They are examples, not client work, and each page says so. `scripts/make-field-photos.py` holds the list.

  | Field | 0 (opening) | 1 | 2 | 3 | 4 |
  | --- | --- | --- | --- | --- | --- |
  | restaurants | [3lnsCAQm23U](https://unsplash.com/photos/3lnsCAQm23U) | [-AlYYc8JRAs](https://unsplash.com/photos/-AlYYc8JRAs) | [boaDpmC-_Xo](https://unsplash.com/photos/boaDpmC-_Xo) | [AU7rer-XroA](https://unsplash.com/photos/AU7rer-XroA) | [0RqG0TMr5I8](https://unsplash.com/photos/0RqG0TMr5I8) |
  | cafes | [nzyzAUsbV0M](https://unsplash.com/photos/nzyzAUsbV0M) | [_FilM6g6DEQ](https://unsplash.com/photos/_FilM6g6DEQ) | [vXu9QbMNTEk](https://unsplash.com/photos/vXu9QbMNTEk) | [obV_LM0KjxY](https://unsplash.com/photos/obV_LM0KjxY) | [xhKG01FN2uk](https://unsplash.com/photos/xhKG01FN2uk) |
  | sweets | [WddjbJWlQ34](https://unsplash.com/photos/WddjbJWlQ34) | [A6RzCIiQUKs](https://unsplash.com/photos/A6RzCIiQUKs) | [Ep0guUBbbfQ](https://unsplash.com/photos/Ep0guUBbbfQ) | [cFiuE9O2Md8](https://unsplash.com/photos/cFiuE9O2Md8) | [go3DT3PpIw4](https://unsplash.com/photos/go3DT3PpIw4) |
  | fast-food | [sc5sTPMrVfk](https://unsplash.com/photos/sc5sTPMrVfk) | [PxJ9zkM2wdA](https://unsplash.com/photos/PxJ9zkM2wdA) | [SQ1vUOxSIZc](https://unsplash.com/photos/SQ1vUOxSIZc) | [CK6tjAIMJWM](https://unsplash.com/photos/CK6tjAIMJWM) | [wPgIiL4DDug](https://unsplash.com/photos/wPgIiL4DDug) |
  | clinics | [e7MJLM5VGjY](https://unsplash.com/photos/e7MJLM5VGjY) | [oLtNPzG0_uU](https://unsplash.com/photos/oLtNPzG0_uU) | [hIgeoQjS_iE](https://unsplash.com/photos/hIgeoQjS_iE) | [VckdJzo7ig0](https://unsplash.com/photos/VckdJzo7ig0) | [X8Y3CJA0aNs](https://unsplash.com/photos/X8Y3CJA0aNs) |
  | beauty | [UMarDF260aY](https://unsplash.com/photos/UMarDF260aY) | [sbZi_DLSjzo](https://unsplash.com/photos/sbZi_DLSjzo) | [SyCC0GQi5S4](https://unsplash.com/photos/SyCC0GQi5S4) | [BpGLWQc3ra4](https://unsplash.com/photos/BpGLWQc3ra4) | [ETBn5k2xuHw](https://unsplash.com/photos/ETBn5k2xuHw) |
  | gyms | [WH-RyVhNEes](https://unsplash.com/photos/WH-RyVhNEes) | [uwk8IS-HfJ8](https://unsplash.com/photos/uwk8IS-HfJ8) | [GQuXJnv4t60](https://unsplash.com/photos/GQuXJnv4t60) | [ZYNg5xkuDts](https://unsplash.com/photos/ZYNg5xkuDts) | [iW79tgCbiMs](https://unsplash.com/photos/iW79tgCbiMs) |
  | hotels | [_twiIcIsp2s](https://unsplash.com/photos/_twiIcIsp2s) | [MOMg_740mgQ](https://unsplash.com/photos/MOMg_740mgQ) | [VnACB-m22es](https://unsplash.com/photos/VnACB-m22es) | [T5pL6ciEn-I](https://unsplash.com/photos/T5pL6ciEn-I) | [v1yEQyTK1hE](https://unsplash.com/photos/v1yEQyTK1hE) |
  | shops | [KfqgYzoH3Vk](https://unsplash.com/photos/KfqgYzoH3Vk) | [WPpnBH2jdFM](https://unsplash.com/photos/WPpnBH2jdFM) | [mS_QzcElEAo](https://unsplash.com/photos/mS_QzcElEAo) | [IZDEH8Qd7Cg](https://unsplash.com/photos/IZDEH8Qd7Cg) | [nfLosdbjQQo](https://unsplash.com/photos/nfLosdbjQQo) |

- **`public/og/`, the icons and the 3D hero**: made for this site; the previews of the pages for businesses show the photos
  above.
- **Sound effects**: synthesized in code (`src/lib/sound.ts`). There are no audio files.
