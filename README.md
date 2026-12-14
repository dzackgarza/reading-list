# Reading List

[Browse the reading list](https://dzackgarza.github.io/reading-list/reading/) for math papers, books, and notes.

## Contribute an entry

Follow [CONTRIBUTING.md](CONTRIBUTING.md) for citation fields, source attribution, formats and mathematical recommendations. Start with [the template](src/content/reading/_template.md). The [visual guide](docs/design.md) explains the reading experience.

## Local development

Requires Node.js 22.12 or newer. The build uses the [arXiv API](https://info.arxiv.org/help/api/user-manual.html) and the OpenAlex API for source abstracts at build time. The arXiv symbol comes from [Simple Icons](https://github.com/simple-icons/simple-icons/blob/14.15.0/icons/arxiv.svg).

```sh
npm ci
npm run dev
npm run build
```

The repository’s `justfile` connects the Git hooks to the shared `ai-review-ci local-check` and the Astro content build. The publication regression is `node --test tests/reading-publication.test.mjs` (see the [developer guide](docs/developer-guide.md#content-schemas)).

The site is built with Astro and deployed to GitHub Pages by `.github/workflows/deploy.yml`. Pull-request previews are handled by `.github/workflows/preview.yml`.
