# Contributing a reading

Select a work for its bearing on a current research problem. State the relevant mathematics in the index annotation.

## READ005 · Choose a work for a current question

Start with [Zack’s recent GitHub activity](https://github.com/dzackgarza). Read the issues, discussions and changes behind the activity. Look for a problem he keeps returning to. A burst of maintenance commits tells you little about what he wants to read.

Give particular weight to the [research book](https://github.com/dzackgarza/research/blob/HEAD/writing/index.md). Follow an open question into the chapter that develops it. Check what the chapter already proves, which step remains and what the bibliography already covers. Look at related computations and drafts in the research repository. Use [Zack’s website](https://dzackgarza.com/), [papers and preprints](https://dzackgarza.com/papers/), and talks to trace longer-running interests.

Choose the work that adds the most to what he already has. For example, if the question is how two compactifications compare, look for a paper that describes what happens to the same degeneration in both. A paper on a different class of surfaces may supply the missing argument. Check which hypotheses carry over.

In `reason`, identify the part of the problem that the result addresses. Give the precise connection, including any hypothesis that limits the application. Link to the public statement of the problem in the notes when available. A shared subject tag alone is insufficient.

## Add the entry

Copy [the entry template](src/content/reading/_template.md) to a descriptive filename in `src/content/reading/`. Use one file per work. Open a pull request and inspect the entry in the index and on its own page.

## READ001 · State the mathematics directly

Use the [shared mathematical writing policy](https://github.com/dzackgarza/ai/blob/main/opencode/skills/mathematics/writing/policy/policy.md) for `reason` and the notes.

| Rule | Shared guidance |
| --- | --- |
| READ001 · Index annotation | [RESOURCE-41 · Write a mathematical research annotation](https://github.com/dzackgarza/ai/blob/main/opencode/skills/mathematics/writing/policy/references/resource-descriptions.md#resource-41-write-a-mathematical-research-annotation) |
| READ006 · Results and deductions | [Citations and attribution](https://github.com/dzackgarza/ai/blob/main/opencode/skills/mathematics/writing/policy/references/citations.md) and [STANCE-22](https://github.com/dzackgarza/ai/blob/main/opencode/skills/mathematics/writing/policy/references/authorial-stance.md#stance-22-follow-a-result-with-a-mathematical-question) |
| READ007 · Research questions | [Examples from papers](https://github.com/dzackgarza/ai/blob/main/opencode/skills/mathematics/writing/policy/references/authorial-stance.md#questions-suggested-by-a-result) and the [Coble surface entry](src/content/reading/allcock-dolgachev-tetrahedron-coble-enriques.md) |

Use a YAML block scalar (`reason: >-`) to preserve TeX backslashes. Put longer derivations and source links in the Markdown body. Check that the index alone states the result and that the notation renders there and on the entry page.

## READ002 · Separate evidence from interpretation

Keep the authors’ abstract or preface separate from the recommendation. Include the complete passage whenever it is available. Preserve wording, paragraph breaks, notation and attribution. Use `abstract` or `preface` for supplied text and `abstractUrl` or `prefaceUrl` for the original passage. To display the original pages in place, supply a direct PDF link with its page anchor and set `sourcePdf` to `abstract` or `preface`. For an abstract indexed by OpenAlex, set `openAlex` to the work identifier and verify the text against the original. Check the version against the citation. The site retrieves the arXiv abstract automatically when the entry identifies an arXiv version and supplies no abstract of its own. Use MathJax delimiters for mathematical expressions.

## READ003 · Identify the work

The template requires `title`, `url`, `addedDate`, `format`, at least one tag and a `reason`. Give the full `title`, ordered `authors`, publication `year`, `venue`, canonical `url`, and the date you added it as `addedDate` in YYYY-MM-DD form. Use the cited version’s year. Supply the bare `doi` when available. For an arXiv version, use its abstract page as the primary URL or put the identifier in `arxiv` alongside the publisher URL. Keep legacy identifiers such as `math/0311048` intact.

Choose one `format` for the cited work. An arXiv deposit can be a published paper, a survey or a book.

| Value | Use for |
| --- | --- |
| `textbook` | A systematic course with a teaching sequence |
| `monograph` | A sustained treatment of one research subject, including an unpublished book |
| `paper` | A published research article or proceedings contribution |
| `preprint` | A research paper circulated before publication |
| `survey` | An exposition connecting results across a field |
| `notes` | Lecture notes, seminar notes or a course handout |
| `thesis` | A dissertation or degree thesis |
| `manuscript` | Other unpublished mathematical writing |

## READ004 · Make the work findable

Select `tags` from the [topic vocabulary](src/data/catalogue.ts). Start with the subject a reader would browse. Add the construction or problem that distinguishes the work. A paper on periods of K3 surfaces might belong under complex algebraic geometry, Hodge theory and moduli spaces. Use arithmetic geometry only when the arithmetic is part of the argument.

Reuse existing spellings. When a subject is missing, add its conventional name to the vocabulary in the same change. Check that the entry appears under each chosen subject and that the format, source links and arXiv mark agree with the citation. Remove `draft: true` to publish.
