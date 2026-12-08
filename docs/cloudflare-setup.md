# Cloudflare setup for devmaheremad.com

Status: **Proposed**. Nothing here has been changed in Cloudflare. The owner applies these steps in the dashboard.
Written 2026-12-08 for audit rows SECF-08 (CSP), SECF-09 (security headers), OPS-11 and PERF-12 (cache), SEO-19
(analytics). Sources: Cloudflare docs (`/cloudflare/cloudflare-docs` via Context7) and GitHub Pages docs
(`/websites/github_en_pages`). The CSP and headers below were tested locally on a build of this branch in Brave (see
"How the CSP was tested").

## Where things stand (2026-12-08)

- DNS is on Cloudflare (`mira.ns.cloudflare.com`, `roman.ns.cloudflare.com`).
- Records are **DNS only** (grey cloud):
  - apex `A` records → `185.199.108-111.153`;
  - apex `AAAA` records → `2606:50c0:8000-8003::153`;
  - `www` `CNAME` → `devmaheremad.github.io`.
- Responses come straight from GitHub Pages (`Server: GitHub.com`):
  - `Cache-Control: max-age=600` on everything;
  - no HSTS, CSP, Referrer-Policy, Permissions-Policy or frame protection.
- GitHub Pages already redirects `http://` and `www` to `https://devmaheremad.com/` (301).

GitHub Pages cannot set response headers. Cloudflare's proxy is the only place to add them without changing hosts.

## Order of work

Do the steps in this order. Steps 1 and 2 come before the proxy, so the site never runs in a mode that loops.

### 1. Check GitHub Pages first

Open the repo, then **Settings → Pages**:
- the custom domain shows `devmaheremad.com` with a green DNS check;
- **Enforce HTTPS** is ticked.

This means GitHub holds a valid, publicly trusted certificate for the domain, which step 2 needs.

If the zone has CAA records, one of them must allow `letsencrypt.org`. GitHub Pages uses Let's Encrypt.

### 2. SSL/TLS mode: Full (strict)

**SSL/TLS → Overview → Configure**, choose **Full (strict)**.

Why not the other modes:
- **Flexible**:
  - Cloudflare would call GitHub over plain HTTP;
  - GitHub answers every HTTP request with a 301 to HTTPS;
  - the visitor is already on HTTPS, so the browser loops forever ("too many redirects").
- **Full**: works, but does not check the origin certificate.
- **Full (strict)**: works and checks the certificate. GitHub's Let's Encrypt certificate passes that check.

### 3. Turn the proxy on

**DNS → Records**: switch the apex `A`, apex `AAAA` and `www` `CNAME` records to **Proxied** (orange cloud). Do not change
their targets.

Check:
```
curl -sI https://devmaheremad.com/ | findstr /i "server cf-ray"
curl -sI http://devmaheremad.com/ | findstr /i "HTTP location"
curl -sI https://www.devmaheremad.com/ | findstr /i "HTTP location"
```
Expected:
- `server: cloudflare` and a `cf-ray` header;
- the two redirects still end at `https://devmaheremad.com/`.

**Certificate risk.** With the proxy on, GitHub's DNS check sees Cloudflare addresses, not GitHub's. I could not confirm
from GitHub's docs whether GitHub still renews its certificate in that state.

Once a month, open **Settings → Pages** and check that it shows no certificate or DNS error. If it does:
1. set the three records back to **DNS only**;
2. wait until GitHub shows the certificate as active again;
3. proxy them again.

If you need the site up during that wait, **Full** (not strict) keeps it working. Go back to **Full (strict)** afterwards.

### 4. Edge certificate settings

**SSL/TLS → Edge Certificates**:
- **Always Use HTTPS**: On.
- **Minimum TLS Version**: TLS 1.2.
- **TLS 1.3**: On (default).
- **HTTP Strict Transport Security (HSTS)**: enable it with:
  - Max-Age 6 months (15768000);
  - include subdomains: Off;
  - preload: Off;
  - No-Sniff header: **On**. This sends `X-Content-Type-Options: nosniff`.

HSTS and nosniff go here, not in the transform rule in step 5: setting the same header in two places conflicts.

Once the site has run on HTTPS for a few weeks without problems, raise HSTS to 12 months. Preload is a separate,
hard-to-undo decision. Leave it off unless you decide otherwise.

### 5. Security headers (Response Header Transform Rule)

**Rules → Overview → Create rule → Response Header Transform Rule**.
- Name: `Security headers`.
- When incoming requests match: Custom filter expression `(http.host eq "devmaheremad.com")`.
- Then: **Set static** for each header below.

| Header | Value |
|---|---|
| `Content-Security-Policy-Report-Only` (first week, then rename to `Content-Security-Policy`) | the CSP below |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` |
| `X-Frame-Options` | `DENY` |
| `Cross-Origin-Opener-Policy` | `same-origin` |

The CSP, on one line:
```
default-src 'self'; script-src 'self' 'unsafe-inline' blob: https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests
```

Why each loose part is there:
- `script-src 'unsafe-inline'`:
  - the static export ships the page data as inline `<script>` tags (17 on `/`, 15 on `/work/`);
  - nonces need a server, which GitHub Pages does not have.

  With `script-src 'self'` alone the site does not hydrate (tested: 17 violations on `/`).
- `script-src blob:` and `worker-src blob:`:
  - the 3D hero draws its `MAHER` / `FRONTEND` text with drei `<Text>` (troika), which starts a worker from a `blob:` URL;
  - without `blob:` in `script-src`, the worker fails ("Worker module function was called but `init` did not return
    a callable function") and the whole hero text is missing (tested);
  - `'unsafe-eval'` alone does not fix it and is not needed.
- `https://static.cloudflareinsights.com`: the Web Analytics beacon script (step 7).
- `style-src 'unsafe-inline'`: the site has inline `<style>` tags:
  - the Arabic font variables;
  - the no-JS rule that hides the loading screen;
  - the font CSS of the 404 and error screens.
- `img-src data: blob:`:
  - a stylesheet and a script chunk of the build contain `data:` images;
  - `blob:` is a precaution for three.js textures made in the browser. The test did not show whether it is needed.
- `connect-src 'self'`: page data, the hero font (`/fonts/syne-800.woff`) and the analytics report all stay on this
  domain. With automatic setup, Web Analytics reports to the same domain. The hero's lighting is built in the scene
  (`Lightformer`), so no environment map is downloaded.
- Fonts are self-hosted (next/font downloads them at build time), so `font-src 'self'` is enough.
- `form-action 'none'`: the site has no forms.

Report-Only first: for one week, the browser only logs violations and blocks nothing. Open the home page, a case study,
an Arabic page and a 404 in your browser and check the DevTools console for "Content Security Policy" messages. If there
are none, rename the header to `Content-Security-Policy`.

Check after the change:
```
curl -sI https://devmaheremad.com/ | findstr /i "content-security strict-transport x-content-type referrer permissions x-frame cross-origin"
```
Then score the headers at https://securityheaders.com/?q=devmaheremad.com.

### 6. Cache rules

GitHub Pages sends `max-age=600` (10 minutes) on every file, including the hashed build files that never change. Next.js
puts the JS, CSS and font files under `/_next/static/`, and their names hold a content hash. A new deploy writes new
names, so these files can be cached for a year.

**Caching → Cache Rules → Create rule**:
- Name: `Hashed build files`.
- When: `(http.host eq "devmaheremad.com" and starts_with(http.request.uri.path, "/_next/static/"))`.
- Then:
  - Cache eligibility: **Eligible for cache**;
  - Edge TTL: **Ignore cache-control header and use this TTL**, 1 year;
  - Browser TTL: **Override origin**, 1 year.

Leave everything else as the origin sends it: the HTML pages, `/work/*` images, `/og/*`, `robots.txt`, `sitemap.xml` and
`manifest.webmanifest`. Their names do not change between deploys, so a long cache would serve old copies after a deploy.
Cloudflare does not cache HTML by default.

Check:
```
curl -sI https://devmaheremad.com/_next/static/chunks/<any file>.js | findstr /i "cache-control cf-cache-status"
```
Run it twice. Expected: `max-age=31536000` and, on the second run, `cf-cache-status: HIT`.

### 7. Cloudflare Web Analytics

**Analytics & Logs → Web Analytics → Add a site → devmaheremad.com**, with automatic setup.

With the proxy on, Cloudflare injects the beacon script itself. No code change is needed.
- Web Analytics uses no cookies or local storage and does no fingerprinting.
- It counts page views and Core Web Vitals from real visitors, which fills the field-data gap in the audit (PERF rows).
- The CSP above already allows the beacon.
- Injection fails if the origin sends `Cache-Control: no-transform`. GitHub Pages does not.

When it is on, update the "Planned: visit counts" part of the privacy page (`src/views/PrivacyPage.tsx`, both languages)
to say it is active.

### 8. Features to keep off

These Cloudflare features rewrite the HTML, which breaks a React page after it loads:
- **Email Address Obfuscation** (Security → Settings, under Client-side abuse): **Off**.
  - Cloudflare turns it on by default.
  - It replaces `hello@devmaheremad.com` in the HTML with a protected link and injects a decode script.
  - The page then no longer matches what React renders, and the contact email can show as "[email protected]".
- **Rocket Loader** (Speed → Optimization): **Off**. It changes how scripts load, which breaks hydration and the hero
  timing.

## How the CSP was tested

- On 2026-12-08, a production build of this branch was served on localhost with the headers above.
- It was opened in Brave (Playwright `launch()` + `newContext()`) with the WARP renderer forced on, so the 3D hero
  really draws.
- On each page the test:
  1. clicked, to start the sound;
  2. scrolled through the whole page;
  3. collected `securitypolicyviolation` events and page errors.

Pages: `/`, `/ar/`, `/work/`, `/ar/work/`, `/case-studies/lighthouse/`, `/ar/case-studies/lighthouse/`, `/stories/`,
`/work/the-sailors/`, `/privacy/`, `/ar/privacy/` and two missing pages (404, English and Arabic).

| Variant | Violations | Page errors | Hero |
|---|---|---|---|
| Final CSP above | 0 | 0 | draws, same as without a CSP |
| Without `blob:` in `script-src` | 0 | 1 (troika worker) | text missing |
| `'unsafe-eval'` instead of `blob:` | 0 | 1 (troika worker) | text missing |
| `script-src 'self'` only | 17 on `/`, 15 on `/work/` | site does not hydrate | n/a |

`nosniff`, COOP and Permissions-Policy were also tested on their own: none of them caused an error.

## Rollback

- Each rule above can be switched off on its own in the dashboard.
- Setting the three DNS records back to **DNS only** returns the site to plain GitHub Pages within minutes.
- Exception: HSTS stays in browsers that have seen it until Max-Age runs out. This is why it starts at 6 months with
  include subdomains and preload off.
