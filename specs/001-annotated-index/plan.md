# Annotated index

The [design guide](../../docs/design.md) governs the full reading experience. Ship the three views together. Reuse Astro’s published collection, base-aware links, chronological order and shared entry component. Let the layout own typography, colours, masthead and footer. Keep the full archive in HTML. Use a native search input and subject select, with the browser URL and history for return navigation. Derive subjects from published tags. Use each publication’s canonical URL and existing detail route. Keep mathematical expressions intact through filtering.

## Acceptance on GitHub Pages

Build with the existing deployment workflow. Check the published home, archive and detail at 1280 and 390 pixels in Chromium. Compare the latest eight and complete list with the published collection. Confirm that both short and long titles fit and that the direct links match the entries. Verify author, title and topic matches, combined filtering, clearing one control while retaining the other, empty results, reset, and Back with scroll position. Inspect the detail notes and source destination. Preserve the publication checks in tests/reading-publication.test.mjs and the preview base path.
