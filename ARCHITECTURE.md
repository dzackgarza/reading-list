# Architecture: Reading list

Inspected repository: `dzackgarza/reading-list`. Source revision: [`4a51fcde69ee7982bc59778823656cd3dbbab418`](https://github.com/dzackgarza/reading-list/tree/4a51fcde69ee7982bc59778823656cd3dbbab418). Inspection date: 2026-12-11.

Builds a static collaborative reading-list website from typed Markdown collections. Astro generates the home page, publication index, individual reading entries and general content pages; repository components own presentation, base-path handling and image choices. Contributions are Git changes, with GitHub Actions publishing production and pull-request preview sites.

Repository-maintained site code delegates content loading, static route generation and image transformation to Astro. News and social-sharing components remain in the tree from the broader site template, but the inspected reading-list routes do not import them. No commit-by-commit authorship claim is made.

This is a source-derived account of the implemented system. The source links are immutable. The model describes code structure and configured behavior; no application build, external service, or workload was executed for this documentation change.

## Navigation

- [Canonical LikeC4 model](docs/architecture/model.c4)
- [Generated diagrams and model navigation](docs/architecture/README.md)
- [Native JSON model](docs/architecture/model.json)
- [Tracked source ownership census](docs/architecture/source-files.csv)

## Entrypoints and composition

The npm scripts invoke Astro dev, build and preview. astro.config.mjs supplies the site origin, deployment base and Markdown link transform. src/pages contains five static route modules; there is no server adapter or repository-owned request API. [package.json](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/package.json); [astro.config.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/astro.config.mjs); [src/pages/reading/[slug].astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/reading/[slug].astro)

## Subsystems and responsibilities

| Model element | Responsibility and owned state | Implementation |
| --- | --- | --- |
| `project.content` — Typed content and publication selection | Declares pages and reading Markdown collections with schemas for publication metadata, contributor, tags, dates, notes and draft status. Reading helpers remove drafts, sort by addedDate and derive slugs. State: Authored Markdown in src/content/pages and src/content/reading is the durable source of records. | [src/content.config.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/content.config.ts); [src/utils/reading.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/reading.ts) |
| `project.routes` — Static page composition | Builds home and reading-list summaries, generates one detail route per eligible entry, renders general Markdown pages with optional CTA/feature rows, and supplies the 404 page. Detail routes additionally exclude explicit underscore-prefixed slugs. | [src/pages/index.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/index.astro); [src/pages/reading/[slug].astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/reading/[slug].astro); [src/pages/[...slug].astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/[...slug].astro) |
| `project.shell` — Site shell and navigation | Owns the shared HTML head, canonical/OpenGraph metadata, preview ribbon/noindex policy, design tokens, header/footer, active navigation selection and CSS mobile menu. Reusable banner, CTA and feature-row components compose general content pages. | [src/layouts/BaseLayout.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/layouts/BaseLayout.astro); [src/components/NavMenu.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/NavMenu.astro); [src/components/FeatureRow.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/FeatureRow.astro) |
| `project.paths` — Deployment-base URL adaptation | Normalizes configured SITE_URL/BASE_PATH, prefixes component URLs through withBase, and rewrites root-relative Markdown links, images and definitions through a remark visitor. | [astro.config.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/astro.config.mjs); [src/utils/base.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/base.ts); [remark-base-links.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/remark-base-links.mjs) |
| `project.images` — Media lookup and responsive/social images | Resolves content paths to imported image metadata, uses Astro to generate bounded responsive WebP copies and social JPEG crops, and passes GIFs or unresolvable paths through. MediaImage chooses the optimized Astro Image component or ordinary img output. | [src/utils/images.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/images.ts); [src/utils/media.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/media.ts); [src/components/MediaImage.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/MediaImage.astro) |
| `project.retained` — Retained template features | Contains executable template components that are not imported by the current route modules. These are part of the maintained source surface, but they do not establish active news routes or a news collection. | [src/utils/news.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/news.ts); [src/components/NewsSearch.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/NewsSearch.astro); [src/components/ShareButtons.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/ShareButtons.astro) |
| `project.retained.news` — News cards, categories and local search | Implements news publication/category helpers, card markup, pagination and a client search widget. The widget lazily fetches a configured news index, normalizes tokens, filters cards, suppresses stale async responses and writes q into browser history. The current content configuration declares only pages and reading; no news route or index producer is tracked. State: If mounted, caches an index promise and holds query state in the browser URL and DOM. | [src/utils/news.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/news.ts); [src/components/NewsSearch.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/NewsSearch.astro); [src/components/CategoryChips.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/CategoryChips.astro) |
| `project.retained.sharing` — Social link and clipboard controls | Builds Facebook/LinkedIn/X share URLs and a copy-link button with temporary success feedback. This component is implemented but is not imported by the inspected page routes. | [src/utils/share.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/share.ts); [src/components/ShareButtons.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/ShareButtons.astro) |
| `project.delivery` — Build configuration and Pages publication | Declares Node/npm/TypeScript development configuration and two Actions workflows. Production builds publish dist while preserving PR preview directories; same-repository PRs build and deploy under a numbered base path, closed PRs remove previews, and fork PRs receive a build check. | [package.json](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/package.json); [.github/workflows/deploy.yml](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/.github/workflows/deploy.yml); [.github/workflows/preview.yml](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/.github/workflows/preview.yml) |

## Concrete execution and data flows

### Content to website

Astro loads the two typed collections. Home and index use getReadingEntries; the detail route builds its own eligible entry list and renders the Markdown body. The general route composes optional feature rows and a CTA above rendered page content. Every route uses BaseLayout, which derives canonical/share metadata and applies preview flags. [src/content.config.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/content.config.ts); [src/pages/index.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/index.astro); [src/pages/reading/[slug].astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/reading/[slug].astro); [src/pages/[...slug].astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/pages/[...slug].astro); [src/layouts/BaseLayout.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/layouts/BaseLayout.astro)

### Deployment identity and images

Workflow environment variables determine the site origin and base. The configuration installs the Markdown URL visitor, and components call withBase for their own links. Image helpers resolve imported local assets and call Astro transformations; the build emits the resulting files and HTML. [astro.config.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/astro.config.mjs); [remark-base-links.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/remark-base-links.mjs); [src/utils/base.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/base.ts); [src/utils/images.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/images.ts); [.github/workflows/preview.yml](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/.github/workflows/preview.yml)

### Retained features and actual reachability

NewsSearch, NewsCard, CategoryChips, Pagination and ShareButtons are implemented reusable components. Their own imports and callbacks are represented in the model, but current routes neither import those components nor provide a news collection/search-index endpoint. They are therefore mapped as retained source, without presenting news search as a delivered reading-list route. [src/components/NewsSearch.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/NewsSearch.astro); [src/utils/news.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/utils/news.ts); [src/components/ShareButtons.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/ShareButtons.astro); [src/content.config.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/content.config.ts)

## State, authorization, and process boundaries

Durable publication data is Git-tracked Markdown. Build output is static files; production and preview publication delegate to GitHub Pages. The current route modules implement no account service, server-side database, write API or background worker. [src/content.config.ts](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/content.config.ts); [astro.config.mjs](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/astro.config.mjs); [.github/workflows/deploy.yml](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/.github/workflows/deploy.yml)

The retained browser widgets hold transient state in DOM variables and query parameters, and access Clipboard or an HTTP JSON index when mounted. Deployment permissions and preview lifecycle are expressed in Actions configuration, separate from page execution. [src/components/NewsSearch.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/NewsSearch.astro); [src/components/ShareButtons.astro](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/src/components/ShareButtons.astro); [.github/workflows/preview.yml](https://github.com/dzackgarza/reading-list/blob/4a51fcde69ee7982bc59778823656cd3dbbab418/.github/workflows/preview.yml)

## External dependencies

| Boundary | Responsibility outside the repository | Interface |
| --- | --- | --- |
| Astro build and image engine | Loads Markdown collections, validates schemas, renders static routes and components, processes images, and emits the dist tree. | Astro CLI and module APIs |
| GitHub Actions and Pages | Runs configured build jobs and serves production/preview static artifacts from gh-pages. Publishing actions own branch deployment mechanics. | Workflow jobs; gh-pages branch; HTTP |

## Source coverage and exclusions

The inspected Git tree contains **55 tracked paths**. The CSV assigns **38 implementation, configuration, build, or test paths** to one primary model element each. Cross-cutting calls and shared state appear as relationships in the model. A primary owner is an indexing decision; it is not a claim that the file has only one responsibility. The census is a coverage check, not a claim that every source line was semantically read.

| Classification | Tracked paths |
| --- | ---: |
| authored-content | 3 |
| binary-asset | 8 |
| build-configuration | 9 |
| excluded | 6 |
| implementation | 29 |

### Explicit exclusions

| Tracked path or prefix group | Count | Reason |
| --- | ---: | --- |
| `AGENTS.md` | 1 | Repository prose, authored content, translation catalog, or asset; not executable architecture source |
| `CLAUDE.md` | 1 | Repository prose, authored content, translation catalog, or asset; not executable architecture source |
| `LICENSE` | 1 | Repository prose, authored content, translation catalog, or asset; not executable architecture source |
| `README.md` | 1 | Repository prose, authored content, translation catalog, or asset; not executable architecture source |
| `docs/` | 2 | Repository prose, authored content, translation catalog, or asset; not executable architecture source |
| `public/` | 1 | Image and icon assets consumed by page/media components. |
| `src/` | 7 | Image and icon assets consumed by page/media components. |
| `src/` | 3 | Typed authored Markdown entries and page content, consumed by the content subsystem. |

All tracked paths were classified before exclusions were counted. Generated source used by the implementation remains in the CSV with a generated role; authored corpora and generated data records are represented by their producer/consumer subsystem rather than expanded into diagram nodes.

## Regenerating the views

The canonical artifact is `docs/architecture/model.c4`. LikeC4 1.61.1 creates the checked-in Markdown/Mermaid and JSON exports. Run from the repository root with Node.js 22.23.3 or newer:

```sh
npx --yes likec4@1.61.1 validate --max-warnings 0 docs/architecture
npx --yes likec4@1.61.1 export markdown docs/architecture
npx --yes likec4@1.61.1 export json --pretty --skip-layout -o docs/architecture/model.json docs/architecture
```

When implementation changes, update semantic responsibilities, source links and relationship evidence first; then regenerate both native exports and the source ownership census.
