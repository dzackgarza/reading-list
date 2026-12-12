import { getCollection, type CollectionEntry } from 'astro:content';
import { withBase } from './base';

export type ReadingEntry = CollectionEntry<'reading'>;

export async function getReadingEntries({ forRoutes = false } = {}): Promise<ReadingEntry[]> {
  const entries = await getCollection('reading', ({ data }) =>
    !data.draft && (!forRoutes || !data.slug?.startsWith('_')));
  return entries.sort((a, b) => b.data.addedDate.valueOf() - a.data.addedDate.valueOf());
}

export function readingSlug(entry: ReadingEntry): string {
  return entry.data.slug ?? entry.id.replace(/\.md$/, '');
}

export function readingHref(entry: ReadingEntry): string {
  return withBase(`/reading/${readingSlug(entry)}/`);
}

export function formatAddedDate(date: Date): string {
  return date.toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function arxivId(entry: ReadingEntry): string | undefined {
  return entry.data.arxiv ?? entry.data.url.match(/^https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\/(.+?)(?:\.pdf)?(?:[?#].*)?$/i)?.[1];
}
