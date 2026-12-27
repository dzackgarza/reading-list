# Developer guide

The conventions that keep this codebase easy to change. Content editors want
the [README](../README.md) instead; the deploy pipeline is in
[ci-cd.md](ci-cd.md).

## Stack

- [Astro](https://docs.astro.build/) 7, static output. No client-side
  framework; the few interactive bits (mobile menu, copy link)
  are small `<script>` blocks in their components.
- Content collections with Zod schemas (`src/content.config.ts`).
- `astro:assets` / Sharp for images.
- Node 22.12+ locally, Node 24 in CI.

Start the dev server with `npm run dev` (or `npx astro dev --background`, then
`astro dev status | logs | stop`) and open `http://localhost:4321/<base>/`.
The bare root 404s, which is expected.

## Links: always go through the base path

The same build runs at `/reading-list/`, at
`/reading-list/pr-preview/pr-12/`, and at `/` on a custom domain
([ci-cd.md](ci-cd.md#one-build-any-base-path)). So:

- In `.astro`/`.ts` files, wrap every internal href and src in
  **`withBase('/path/')`** from `src/utils/base.ts`. It leaves full URLs,
  `mailto:`, `tel:` and `#anchors` alone.
- In Markdown, write plain root-relative links (`/about/`);
  `remark-base-links.mjs` prefixes them at build time.
- Never hard-code the repository name in a path.
- Data files (`src/data/nav.ts`) store unprefixed paths; the component that
  renders them applies `withBase`.
- To check a change against all three bases, build with
  `BASE_PATH=/x/pr-preview/pr-1 npm run build` and `BASE_PATH=/ npm run build`
  too.

## Images

Content stores images as path strings (`/media/uploads/2026/11/a.jpg`).
Astro can only optimize images it imports, so:

| File location | What happens |
| --- | --- |
| `src/assets/media/<path>` | Found by `resolveMedia()` (an eager `import.meta.glob`), resized to WebP copies, and cropped for share cards |
| `public/media/<path>` | Served as-is at the base path (Markdown body images can live here) |
| Any `.gif` | Passed through untouched: Sharp keeps only the first frame |

Helpers in `src/utils/images.ts`:

- `responsiveImage(path, widths)` → `{ src, srcset, width, height }`. It never
  upscales: widths beyond the original collapse to the original's width.
- `shareImage(path, focus)` → a 1.91:1 JPEG, 1200×630 when the source
  allows. `BaseLayout` uses it for `og:image`.
- `largestUrl(img)` → the biggest copy, for "view full size" links.

`MediaImage.astro` is the drop-in `<img>` for a path string, with the same
fallbacks. If an image "looks unoptimized", it's almost always a file that's
only in `public/`.

## Content schemas

Run `node --test tests/reading-publication.test.mjs` after `npm ci` to check
empty listings, published and draft fixtures, slug handling, date order,
publication details, the 404 link, and all three deployment base paths in a
temporary build directory.


`src/content.config.ts` defines `pages` and `reading`. Adding a field:

1. Add it to the schema with a doc comment (editors read these). Prefer
   `.optional()` or `.default()` so existing files stay valid.
2. Use it in the template.
3. Add it to the README's field table.

Bad frontmatter fails `astro build` with the file and field named. That's the
safety net for browser-based editors, so keep schemas strict about types.

Reading entries use `slug:` when set, otherwise their collection ID without
an ending `.md`. `src/utils/reading.ts` owns collection filtering, descending
`addedDate` order, slugs and base-aware entry links. Listings exclude drafts;
detail routes also exclude explicit slugs beginning with `_`. Home shows the
latest eight; the archive shows all published entries. Both use
`ReadingEntryCard.astro`. Pass `entry` and set `heading` to `h3` on the
home page or `h2` in the archive. The archive also passes the typed projection
from `src/utils/reading-archive.ts`, which owns the existing normalized search and
sort keys. Only archive cards serialize this projection; the browser never
reconstructs publication metadata from card text or markup. The card labels
the date added. The detail page renders its own full publication metadata
and Markdown notes.

`src/data/reading-sources.ts` owns publication-source retrieval and presentation
policy during static route generation. The detail route receives ordered,
resolved sections; it does not fetch or infer source metadata. A section may
be link-only (no text), and an embed URL is present only for a selected PDF
passage. arXiv requests
retain batches of fifty with three seconds between batches, exact and
versionless ID matching, and XML text extraction. OpenAlex abstracts retain
numeric-position order, with Unicode code-point word order for ties. Existing
frontmatter and provider precedence are unchanged. An explicitly selected PDF
passage is embedded at its supplied URL even when fetched arXiv text has a
separate attribution URL. Missing metadata or provider failure fails the build.
The publication regression covers these cases with mocked HTTP responses.


After a production-base build (`npm run build`), run the browser regression
with Python Playwright and Chromium available in your test environment:

```sh
python tests/reading-archive.browser.py
```

The browser test exercises the published archive at desktop and phone widths
and builds a temporary 247-work fixture for filtering, sorting, pagination,
history, static rendering and presentation-independent search. Use
`--chrome /path/to/chromium` for an existing browser installation and
`--baseline /path/to/pre-refactor-checkout` for a differential run (the
baseline must have its dependencies installed). The legacy comparison retains
the comma-split first-author key, even for a comma-bearing name. In the
differential run, the baseline loads the real MathJax script after the archive
initializes: otherwise typesetting can remove TeX delimiters from its scraped
title before the archive reads it. The refactored archive searches the original
bibliographic text independently of MathJax timing.

For focused checks with Playwright Chromium installed, use
`just test-archive compact_archive` for the short window and
`just test-archive late_mathjax` for formulas on subsequent pages.
The compact index shows one existing card at a time. Its `work` parameter
identifies that record, while `page` still addresses groups of twenty.
Open the index in a frame to check the dark palette and resize the frame
with a work selected. See [Short windows](design.md#short-windows).

## Styling

Use [The annotated index](design.md) for the visual direction, browsing
examples and [responsive study](reading-list.html).

**Design tokens** live in the `:root` block of `src/layouts/BaseLayout.astro`
(`--color-primary`, `--color-accent`, fonts, radius, shadows, max width,
section padding, button colors). Components use the tokens, never raw
colors, so a rebrand is an edit to that block.

**Global vs scoped:** shared building blocks (`.btn`, `.wrap`, `.section`,
`.card-grid`, `.chip`, `.prose`, `.heading-line`, `.sr-only`) are global, in
`BaseLayout.astro`. Everything else is scoped in its component's `<style>`.

**Overriding a scoped style from outside: change a custom property, not the
property.** Astro adds a hidden attribute selector to every rule in a
component's `<style>`, which makes them more specific than any plain global
class. A global `.tight { padding: 1rem }` loses to the component's own
`padding`. Instead, components read a variable
(`padding: var(--content-section-padding) 0`) and the global modifier sets
the variable (`.pad-sm { --content-section-padding: 1.5rem; }`). There's
only one `padding` declaration, fed a different value, so there's no
specificity contest. Button colors work the same way: `.btn` reads `--btn-*`,
and `.btn-primary` / `.btn-accent` only reassign them, so hover and focus
rules are written once.

**Page banners.** Pass a title and optional eyebrow to `PageBanner`. Put
supporting text in its default slot. Keep banner styling in the component.

`FeatureRow` and `CtaBand` accept a `class` prop for per-page variations.
Define each variant in the component’s scoped styles.

**Absolutely positioned images:** `position: absolute; inset: …` doesn't
stretch an `<img>` the way it stretches a `<div>`; replaced elements fall
back to their intrinsic size. Set `width`/`height` explicitly
(`calc(100% - …)`) alongside `inset`.

## Class names

A class name should say what the thing is and where it sits, without opening
the CSS.

- **Component or page first, then the part:** `reading-entry`, `reading-entry-title`,
  `feature-row-text`, `site-footer-legal`.
- **One prefix per component, spelled out:** `feature-row-…`, not `fr-…`.
  Shared site-wide pieces have no prefix: `btn`, `wrap`, `chip`, `section`.
- **Short is fine when everyone reads it the same way:** `btn`, `nav`, `cta`,
  `img`. Initials and cut-down words (`fr-`, `bignum`, `opanel`) are not.
- **Variations use `--`:** `feature-row--alt`, `feature-row-grid--reverse`.
- **States use `is-` / `has-`:** `is-active`, `is-open`, `has-children`.
- **IDs that appear in URLs stay short and plain:** `#mission`, `#team`.

## Page composition

Keep page files readable top to bottom, the way the page looks. Extract
repeated sections into components, but leave the *order* of sections
explicit in the page (see `src/pages/index.astro`) rather than driving it
from a config array. It's easier to rearrange and to review.

For editor-managed variation, expose it as frontmatter (like `rows:` and
`cta:` on Markdown pages) rather than asking editors to touch `.astro` files.

## Verifying a change

- `npm run build` must pass. It's what CI runs, and it validates content.
- Look at it: dev server or the PR preview, at desktop and phone widths
  (≈390px). Several real bugs on the original site only showed up visually.
- For performance questions, measure a production build
  (`npm run build && npm run preview`), not the dev server.
- The preview link on the pull request is the review surface; put it in
  front of whoever approves the change.

## Hiding the site until launch

`site.indexable` in `src/data/site.ts` controls `<meta name="robots"
content="noindex, nofollow">` sitewide; preview builds are always noindex.
Flip it at launch.
