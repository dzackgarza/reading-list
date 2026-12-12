# Contributing a reading

If Zack has time for one paper, which question could he make progress on after reading it?

## READ005 · Choose a work for a current question

Start with [Zack’s recent GitHub activity](https://github.com/dzackgarza). Read the issues, discussions and changes behind the activity. Look for a problem he keeps returning to. A burst of maintenance commits tells you little about what he wants to read.

Give particular weight to the [research book](https://github.com/dzackgarza/research/blob/HEAD/writing/index.md). Follow an open question into the chapter that develops it. Check what the chapter already proves, which step remains and what the bibliography already covers. Look at related computations and drafts in the research repository. Use [Zack’s website](https://dzackgarza.com/), [papers and preprints](https://dzackgarza.com/papers/), and talks to trace longer-running interests.

Choose the work that adds the most to what he already has. For example, if the question is how two compactifications compare, look for a paper that describes what happens to the same degeneration in both. A paper on a different class of surfaces may supply the missing argument. Check which hypotheses carry over.

Make that connection explicit in `reason`. Name the question and the specific contribution of the work. Link to a public statement of the question when available. If the only connection is a shared subject tag, keep looking.

## Add the entry

Copy [the entry template](src/content/reading/_template.md) to a descriptive filename in `src/content/reading/`. Use one file per work. Open a pull request and inspect the entry in the index and on its own page.

## READ001 · Give a mathematical reason to open the work

Write `reason` for a researcher who knows the subject but has not read this text. Start with a difficulty, identify the step that resolves it, and say what the reader can carry into another problem. A single precise sentence can suffice. The index shows this passage.

For example, a reader studying instability might want to know how to produce it when solitons are unavailable. In [Christ, Colliander and Tao](https://arxiv.org/abs/math/0311048), the defocusing nonlinear Schrödinger equation offers a way in.

> With dispersion suppressed, each spatial point evolves by a phase rotation whose speed depends on the initial amplitude. Nearly identical amplitudes drift out of phase. The small-dispersion estimate keeps that separation alive when the spatial term returns, giving a way to test uniform continuity of the solution map.

“Compare the two equations” could accompany hundreds of papers. The phase rotation tells a reader which calculation to look for and why it matters.

For a book, name the chapter or construction that would justify opening it. For a survey, identify a correspondence it makes clear. For a computational paper, explain what makes an infinite search finite or what the algorithm certifies. Choose the question that fits the work.

Use the Markdown body for further reading notes. Give the section, theorem or example where the argument turns. Explain which hypothesis a related result needs, how a construction changes under a different choice, or which obstruction survives. Link to another entry when the connection saves the reader a derivation. A long note earns its space by making those connections explicit.

## READ002 · Separate evidence from interpretation

Keep the authors’ abstract or preface separate from the recommendation. Include the complete passage whenever it is available. Preserve wording, paragraph breaks, notation and attribution. Use `abstract` or `preface` for supplied text and `abstractUrl` or `prefaceUrl` for the original passage. To display the original pages in place, supply a direct PDF link with its page anchor and set `sourcePdf` to `abstract` or `preface`. For an abstract indexed by OpenAlex, set `openAlex` to the work identifier and verify the text against the original. Check the version against the citation. The site retrieves the arXiv abstract automatically when the entry identifies an arXiv version and supplies no abstract of its own. Use MathJax delimiters for mathematical expressions.

Name the hypotheses behind a consequence. Attribute a conjecture to its source and check its present status before calling it open. If the question is yours, say so. A paper can be worth reading for a method even after someone has settled its main question.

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
