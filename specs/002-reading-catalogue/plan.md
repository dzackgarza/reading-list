# Catalogue delivery

Use [the specification](spec.md) and [contribution guide](../../CONTRIBUTING.md) together. Deliver the collection, schema, cards, details, archive and contributor examples as one unit so that published records always match their reader.

Use Astro’s collection schema to validate a single vocabulary for formats and topics. Keep canonical publication links separate from arXiv identifiers. Obtain abstract metadata from the [arXiv API](https://info.arxiv.org/help/api/user-manual.html) by identifier. For other editions use attributed abstract and preface fields or links to publisher front matter. Follow the display defaults in the specification. Preserve source text and provide direct links to original passages. Use the shared layout and MathJax. Retain search and URL state. Use standard array ordering and slicing in the browser to page the filtered set.

## Acceptance

Check the guide against the contribution page, template, schema and actual texts. Check each recommendation against the source and each arXiv destination against the work. Use the Pages build and the deployed views for the current collection. Inspect home, archive, detail and empty results at desktop and phone widths.

Exercise the deployed archive code in Chromium with several hundred additional citation rows supplied before scripts run in an isolated browser response. Compare page contents with independently ordered expected results including repeated years, exact boundaries and a partial last page. Combine text, subject and format, switch sort order, clear, reload and return from detail. Keep these temporary records outside the published collection. Update the existing publication fixture to exercise the new fields and preserve its visible behavior checks.

## Recover a missed preview event

The active preview workflow accepted only pull request events and had no runs for the open, synchronized reading-entry PR [#6](https://github.com/dzackgarza/reading-list/pull/6). A manual dispatch returned HTTP 422. Recover the existing lifecycle rather than adding a publisher.

- Exercise the same manual workflow for an open same-repository PR at its exact reviewed head (resolve its current merge snapshot), and a closed same-repository PR at its exact head (remove its preview without building). Reject malformed numbers or SHAs, stale heads, forks, unknown states, conflicts and absent snapshots. Re-resolve the state, head and open snapshot immediately before publication; reject a change during the build. Preserve automatic open/update/reopen/close and fork read-only builds.
- Use the existing preview action and per-PR concurrency group. For manual events disable its implicit commenting and use the same pinned sticky-comment action with the explicit PR number and `pr-preview` header, reporting the deployed URL or removal.
- Keep the actual workflow and resolver regression red before correction, then green; lint the workflow and retain the existing publication suite and production build gates. Test the resolver against the live pull request API. If GitHub requires the trigger on the default branch, publish only the independently reviewed infrastructure repair there, without publishing the reading entry.
- Dispatch the recovery against the exact content PR head, verify the hosted run, sticky comment, index and entry rendering (desktop and 390px, including the mathematical notation). Recheck the PR head/base before merging, verify the merge, and verify automatic or manually recovered preview removal after closing. Do not treat a local build or manual production deployment as the hosted preview.
