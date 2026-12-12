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

Write `reason` as a self-contained mathematical annotation. Begin with the objects, hypotheses and result. Give the theorem, section or example number in the cited version. For a construction, specify its input and output. For an algorithm, state what it computes or certifies. For a book or survey, identify a specific construction or comparison and its chapter.

Use declarative sentences. Omit rhetorical questions, suspense, instructions to the reader and promises of usefulness. State a genuine open problem with its known hypotheses and identify what remains open. Distinguish the source’s result from a proposed application.

Typeset the mathematical content in MathJax in both the index and the notes. Define symbols locally. Write a map with its domain and codomain, an action with its group and space, or a bound with its range of validity. Put each complete expression inside one pair of delimiters. Typesetting a parameter alone leaves the main assertion unspecified.

Give a concrete consequence for the research problem in the annotation itself. Identify what the result determines, rules out or leaves to compute. If the application needs another hypothesis, state it. A theorem statement and a link to a related question alone do not establish relevance.

For example, [Allcock and Dolgachev, Theorem 5.7(2)](https://arxiv.org/pdf/1809.07819#page=21) gives a way to distinguish two kernels in the [geometric realization problem for finite actions on Coble covers](https://github.com/dzackgarza/research/issues/860).

> For the complex Hessian Coble surface $S$ with $t=1/16$, restriction to the invariant rational curve $C$ gives an injection $\operatorname{Aut}(S)\hookrightarrow\operatorname{Aut}(C)\cong\operatorname{PGL}_2(\mathbb C)$ (Theorem 5.7(2)). Thus for a finite group $H$ acting faithfully on the K3 double cover $\pi:X\to S$ and commuting with its deck involution $\iota$, the induced action on $C$ has kernel exactly $H\cap\langle\iota\rangle$. Indeed, an element acting trivially on $C$ descends to the identity on $S$, so it is a deck transformation.
>
> For the degree-two realization problem, the remaining comparison is with $\ker(H\to O(T_{\mathrm{Co}}))$ on the Coble period lattice. If the action preserves the pulled-back polarization, an element acting nontrivially on $C$ but trivially on $T_{\mathrm{Co}}$ would exhibit a symmetry of the polarized surface invisible on the period lattice.

Use a YAML block scalar (`reason: >-`) to preserve TeX backslashes. Put longer derivations and source links in the Markdown body. Check that the index alone states the result and that the notation renders there and on the entry page.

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
