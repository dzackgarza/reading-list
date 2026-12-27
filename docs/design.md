# The annotated index

A reader should be able to find a half-remembered book or leave with a paper they had never heard of. Give both readers the same starting point, a personal bibliography that can grow in any direction.

Open the [visual study](reading-list.html) in a browser. It shows four sample rows from the collection at revision `fc69c65`. The search and subject controls illustrate the layout only.

## Design values

**Recognition.** Keep the publication year, title, authors and annotation in the same places from one entry to the next. Borrow the repeated citation structure of [arXiv](https://arxiv.org/list/math/recent). A cover gallery gives too much weight to books with artwork. A bare citation table loses the reason someone saved a work.

**Precision.** Follow [READ001](../CONTRIBUTING.md#read001--state-the-mathematics-directly) for the annotation. Preserve the title, accents and notation. Keep the mathematical statement legible in the index and on the detail page.

**Continuity.** A reader who stops to look at one paper should return to the same place among its neighbours. Keep the list, the search and the current subject together.

## Visual direction

Use the conventions of a printed journal. Set the name and “Mathematics” on either side of a small engraved rosette above a double rule. Follow with “Reading list”, the number of matching works and the browsing controls. Let the first citations share the opening screen with the masthead. Use fine rules between entries and reserve ornament for the masthead.

| Element | Default |
| --- | --- |
| Paper and ink | Warm ivory `#faf8f1`, dark ink `#202923` |
| Links and accents | Bottle green `#155744` for links, oxblood `#89372d` for years and the rosette |
| Titles | Source Serif 4 or Georgia, 23 px on 28 px, full titles wrapping naturally |
| Notes | Same serif, 17 px on 25 px, about 68 characters per line |
| Labels and authors | Plain sans serif, 14 px on 20 px |
| Dates and interaction | Tabular years, underlined links on hover and a visible focus outline |

These are starting values for the shared layout tokens. Use the same type hierarchy and text measure on detail pages. At desktop width, align years down the left margin. In the centre, stack the linked title, authors and annotation. Put the direct publication link on the right. Use “Open paper” or “Open book” when the format is known and “Open source” otherwise. On a phone, stack the controls, move the year beside the authors and place the source link after the annotation. Keep all actions visible without hover.

## Browsing a long list

Apply this design to the full published collection at `/reading/`. Use the same masthead and annotated rows for the eight latest additions on the home page. Keep a prominent link from there to the full index. Carry the typography and palette through to each work’s detail page.

Show the full collection with the newest additions first. Give the reader a single field labelled “Search by author, title, or topic” next to a Subject selector. [Numdam](https://www.numdam.org/journals/PMIHES/) separates search by field. A personal collection can combine those fields while keeping subjects available for exploration.

Use the entries’ tags for the subject options. Start at “All subjects”. Show format and topics with each citation. Let the reader narrow the list by format and order the matches by date added, publication year, title or first author. Show twenty matches per page. Keep the page and criteria in the URL. Match a typed fragment against titles, authors or tags without regard to case, then restrict the results to the selected subject. Update the count and rows together as the reader types. Keep the controls in place even when nothing matches. “Clear filters” restores the full list.

Try searching for Schramm. Select Probability, then clear the text. Other probability papers can now appear beside Schramm’s. Open his title for the full citation, date added, reading notes and source link. Browser Back restores the subject, search text and scroll position. The direct source link on the list lets the reader skip the detail page.

## Short windows

At tile height, lead with one complete citation. Keep the rosette, search and work selector in a single line. Reserve space for the work selector so the search button stays in place as matches change. The rosette opens the full index. The title opens the notes. Give the annotation the rest of the window and let it scroll. Use the same archive rows, search, order and MathJax as the full index. Preserve the selected work as the window changes size.

Check the first citation and a long title at 303 × 333 and 198 × 215 pixels. At 64 × 64, show a link to the collection with the work count. Compare the embedded view on dark paper with the ordinary index at 390 and 1280 pixels.

## Judging a change

Verify the actual site with the complete collection. On the home page, follow the link to the index. Check the initial count against the published entries. Try the Schramm example, a query with no matches and a reset. Open a title partway down the list and return with Back. Check that the same entry is in view with the previous filters. Follow a publication link and compare its destination with the entry’s URL.

Compare a short title such as *Higher Topos Theory* with Schramm’s long title at 390 and 1280 pixels. Can the reader follow the author line down the page, recognise a familiar work and see why to open an unfamiliar one? Check the filtered, empty and return views with the same entries.

Use [Taste Skill](https://github.com/Leonxlnx/taste-skill) to explore visual direction and inspect the rendered page. Use [Impeccable](https://github.com/pbakaus/impeccable) for its typography and critique exercises. Judge both against the actual bibliography.
