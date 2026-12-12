# Catalogue delivery

Use [the specification](spec.md) and [contribution guide](../../CONTRIBUTING.md) together. Deliver the collection, schema, cards, details, archive and contributor examples as one unit so that published records always match their reader.

Use Astro’s collection schema to validate a single vocabulary for formats and topics. Keep canonical publication links separate from arXiv identifiers. Obtain abstract metadata from the [arXiv API](https://info.arxiv.org/help/api/user-manual.html) by identifier. For other editions use attributed abstract and preface fields or links to publisher front matter. Follow the display defaults in the specification. Preserve source text and provide direct links to original passages. Use the shared layout and MathJax. Retain search and URL state. Use standard array ordering and slicing in the browser to page the filtered set.

## Acceptance

Check the guide against the contribution page, template, schema and actual texts. Check each recommendation against the source and each arXiv destination against the work. Use the Pages build and the deployed views for the current collection. Inspect home, archive, detail and empty results at desktop and phone widths.

Exercise the deployed archive code in Chromium with several hundred additional citation rows supplied before scripts run in an isolated browser response. Compare page contents with independently ordered expected results including repeated years, exact boundaries and a partial last page. Combine text, subject and format, switch sort order, clear, reload and return from detail. Keep these temporary records outside the published collection. Update the existing publication fixture to exercise the new fields and preserve its visible behavior checks.
