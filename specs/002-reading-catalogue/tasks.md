<!-- GENERATED FROM plan.json — DO NOT EDIT -->

# Catalogue

- **Feature:** `002-reading-catalogue`
- **Workflow:** `owner-sdd`

## Milestone v1.0: Catalogue
- **Deliverable:** Catalogue
- **Inspect:** `see plan.md`
- **Acceptance:** `just test`
- **Budget:** 3h

### U01 (T001) — 1h [standard]
Paths: src/content.config.ts, src/data/catalogue.ts, src/content/reading/*.md, src/content/pages/contribute.md, src/pages/reading/*.astro, src/components/*.astro, src/utils/reading.ts, src/layouts/BaseLayout.astro, src/pages/index.astro, src/utils/*.mjs, tests/reading-publication.test.mjs, README.md, docs/design.md, package.json, package-lock.json, scripts/*.py
- [x] T001 Publish the [catalogue](spec.md) in one coherent change. Migrate every citation and reading reason. Render format icons, subject tags, arXiv links and attributed source material. Align contributor examples with the schema and guide. Add full-result sorting, combined filtering, paging and URL restoration. Verify the published entries and the large collection with [the browser checks](plan.md).
  - Acceptance: see spec.md and plan.md

### U02 (T002) — 1h [standard]
Paths: src/content.config.ts
- [x] T002 Restore the Markdown page loader and its schema for Astro.
  - Acceptance: see spec.md and plan.md

### U03 (T003) — 1h [standard]
Paths: src/content/reading/huybrechts-lectures-on-k3-surfaces.md, src/content/reading/nikulin-integral-symmetric-bilinear-forms.md, src/content/reading/demoura-lean-theorem-prover.md, src/content/reading/kondo-k3-surfaces.md, src/content.config.ts, src/pages/reading/[slug].astro, src/data/reading-sources.ts
- [x] T003 Display complete source passages with their attribution.
  - Acceptance: see spec.md and plan.md
