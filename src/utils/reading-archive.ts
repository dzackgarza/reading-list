import type { ReadingEntry } from './reading';

export interface ArchiveRow {
  id: string;
  title: string;
  author: string;
  text: string;
  tags: readonly string[];
  format: ReadingEntry['data']['format'];
  year: number | null;
  added: string;
}

export function archiveRow(entry: ReadingEntry): ArchiveRow {
  const { title, authors, tags, format, year, addedDate } = entry.data;
  const printedTitle = title.trim();
  const printedAuthors = authors.join(', ').trim();
  return {
    id: entry.id,
    title: printedTitle,
    author: printedAuthors.split(', ')[0],
    text: [printedTitle, printedAuthors, ...tags].join(' ').toLowerCase(),
    tags,
    format,
    year: year ?? null,
    added: addedDate.toISOString(),
  };
}

interface ArchiveCriteria {
  query: string;
  subject: string;
  format: string;
  sort: string;
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function matchingArchiveRows(rows: readonly ArchiveRow[], { query, subject, format, sort }: ArchiveCriteria): ArchiveRow[] {
  const term = query.trim().toLowerCase();
  return rows.filter(item => item.text.includes(term)
    && (!subject || item.tags.includes(subject))
    && (!format || item.format === format))
    .sort((a, b) => {
      if (sort === 'oldest' || sort === 'newest') {
        if (!a.year !== !b.year) return a.year ? -1 : 1;
        if (a.year && b.year && a.year !== b.year) return sort === 'oldest' ? a.year - b.year : b.year - a.year;
      }
      if (sort === 'author') {
        const byAuthor = collator.compare(a.author, b.author);
        if (byAuthor) return byAuthor;
      }
      if (!sort && a.added !== b.added) return b.added.localeCompare(a.added);
      return collator.compare(a.title, b.title) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
}
