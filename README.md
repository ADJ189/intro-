# ADJ — developer showcase

A static introduction to [ADJ189](https://github.com/ADJ189) and selected
projects, deployed at [intro-811.pages.dev](https://intro-811.pages.dev).

## Stack

- **Astro** (static output) with **Tailwind CSS v4** via `@tailwindcss/vite`
- **TypeScript** in strict mode
- **Self-hosted fonts** via `@fontsource` (Latin subsets only)
- **Zero client-side JavaScript**: project illustrations are static HTML/CSS
  scenes, and every preview/link is a native link that opens in a new tab
- **Tooling**: ESLint 9 flat config (`eslint-plugin-astro`, `typescript-eslint`,
  `eslint-plugin-jsx-a11y`), `html-validate`, Playwright end-to-end tests
  (Chromium, Firefox, WebKit, mobile Chromium), axe-core accessibility scans,
  Lighthouse CI, and `npm audit`

## Requirements

Node.js `>= 22.23.4` and npm `>= 9.6.5` (required by Astro 7).

## Run locally

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Quality checks

```sh
npm run validate:html   # validate built HTML
npm run test:unit       # preview server + built-output checks
npm run test:e2e        # Playwright e2e (requires browsers, see below)
npm run test            # build + html validation + unit + e2e
npm run lighthouse      # Lighthouse CI against dist/ (thresholds in lighthouserc.json)
npm run audit           # npm audit at high severity
npm run verify          # typecheck + lint + test + lighthouse
```

If Playwright browsers are not installed yet:

```sh
npx playwright install chromium firefox webkit
```

`npm run lighthouse` uses Playwright's Chromium automatically; set `CHROME_PATH`
to override it. Reports are written to `.lighthouseci/`.

## Edit projects

Update `src/projects.ts` for names, statuses, descriptions, technologies, and
links. Illustrations live in `src/components/ProjectPreview.astro` and
`src/styles/global.css`. They are illustrative scenes, not live product
screenshots.

The site URL, canonical links, Open Graph URLs, and sitemap base live in
`astro.config.mjs`. Regenerate `public/og.png` with `npm run og` if the copy or
branding changes.

## Project structure

```text
src/
  layouts/Layout.astro          HTML shell, metadata, skip link
  components/                   Nav, Hero, ProjectCard, ProjectPreview, Footer
  pages/index.astro             home page
  pages/404.astro               branded not-found page (noindex)
  projects.ts                   project data
  styles/global.css             OKLCH design tokens + layout styles
public/
  _headers                      CSP and security headers for Cloudflare Pages
  robots.txt, sitemap.xml       crawler metadata
  og.png, favicon.svg           social preview + icon
  .well-known/security.txt      vulnerability disclosure contact
tests/
  preview.test.mjs              static/preview checks (node:test)
  e2e/                          Playwright + axe-core tests
scripts/
  run-lighthouse.mjs            local Lighthouse CI runner
  generate-og.mjs               social preview generator
```

## Deploy

Cloudflare Pages builds with `npm run build` and serves `dist/`. The existing
Pages configuration in `wrangler.toml` remains in place, and `public/_headers`
is applied by Cloudflare Pages to serve the CSP and security headers. Update the
site URL in `astro.config.mjs` if the production domain changes.

## Dependency overrides

`package.json` pins a few transitive dependencies through `overrides`:

- `@napi-rs/wasm-runtime`, `@emnapi/core`, `@emnapi/runtime`: fixes
  `astro check` on Node 26 (the version pinned by `@astrojs/astro2tsx` fails to
  initialise its WASM module on newer Node releases)
- `cross-spawn`, `css-select`, `css-what`, `domutils`: pull in patched versions
  of transitive build-time dependencies so `npm audit` stays clean

## Quality gates

- `.github/workflows/ci.yml` — installs, audits, typechecks, lints, builds,
  validates HTML, runs preview tests, and runs Playwright e2e tests on every
  push/PR
- `.github/workflows/lighthouse.yml` — runs Lighthouse CI with strict
  assertions (accessibility/SEO/best-practices 100, performance ≥ 95)
- `.github/dependabot.yml` — weekly npm and GitHub Actions update PRs

## Known gaps

- CompressZ and Cinematch cards link to their GitHub repositories rather than
  live URLs. Session Clock points at `accurate-time.pages.dev`.
- The Cinematch GitHub repository currently redirects to `ADJ189/moodsift`.
- Preview tiles are hand-built illustrative scenes, not real screenshots.

## License

GPL-2.0 — see [LICENSE](LICENSE).
