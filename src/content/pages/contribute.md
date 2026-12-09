---
title: How to contribute
description: Suggest a paper, book, or article by opening a pull request.
---

## Add something worth reading

Every item is a Markdown file in `src/content/reading/`. The easiest way to add one is to copy `src/content/reading/_template.md`, fill in the metadata, and open a pull request.

You can do all of this in GitHub's web editor—no local setup is required.

1. Open the repository on GitHub and choose **Add file → Create new file**.
2. Create `src/content/reading/a-short-title.md` (use lowercase words separated by hyphens).
3. Copy the template below and fill in the details.
4. Commit the file to a new branch and open a pull request.
5. GitHub Actions builds a preview and checks the entry. Once the pull request is merged, the live list updates automatically.

```yaml
---
title: "The title of the work"
authors:
  - "First Author"
  - "Second Author"
year: 2025
venue: "Journal, conference, or publisher"
url: "https://example.com/the-work"
doi: "10.1234/example"
addedDate: 2026-12-10
tags: [mathematics, geometry]
contributor: "Your name or handle"
summary: "A short description of what this is about."
notes: "Optional reading notes or why this belongs on the list."
---

Optional longer notes in Markdown can go here.
```

### Fields

- `title` and `url` are required.
- `authors`, `year`, `venue`, and `doi` identify the publication.
- `addedDate` is the date it was added to this list (`YYYY-MM-DD`); newest additions appear first.
- `tags` are free-form labels used to group related items.
- `contributor`, `summary`, and `notes` are optional.

A pull request is the review mechanism: discuss, improve, and then merge the proposed entry. Merging to `main` automatically republishes the site.
