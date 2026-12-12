# Reading List

[Architecture map](ARCHITECTURE.md) — implemented subsystems, source references, diagrams and machine-readable model.


A collaborative, static reading list. Each publication is a Markdown file in `src/content/reading/`; additions arrive as pull requests, are checked by GitHub Actions, and appear on the live site automatically when merged to `main`.

**Live site:** https://dzackgarza.github.io/reading-list/
**Repository:** https://github.com/dzackgarza/reading-list

## Collections

The [a16z science-fiction collection](collections/a16z/README.md) has its own
[entries](collections/a16z/_entries/) and [Jekyll setup](collections/a16z/JEKYLL_SETUP.md).
It comes from [a16z-infra/reading-list](https://github.com/a16z-infra/reading-list).
The Astro site publishes the entries in `src/content/reading/`.

## Contribute an entry

1. Create `src/content/reading/short-title.md` (copy `_template.md`).
2. Fill in the title, authors, publication details, canonical URL, date added, and useful tags. `title`, `url`, and `addedDate` are required.
3. Open a pull request against `main`.
4. The pull request gets an automated build check and a live preview. Merge it to publish.

You can do this entirely in GitHub's web editor. See [How to contribute](https://dzackgarza.github.io/reading-list/contribute/) for the entry format.

## Local development

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm run build
```

The site is built with Astro and deployed to GitHub Pages by `.github/workflows/deploy.yml`. Pull-request previews are handled by `.github/workflows/preview.yml`.
