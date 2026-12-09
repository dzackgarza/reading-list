import { getCollection, type CollectionEntry } from 'astro:content';

export type ReadingEntry = CollectionEntry<'reading'>;

export async function getReadingEntries(): Promise<ReadingEntry[]> {
  const entries = await getCollection('reading', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.addedDate.valueOf() - a.data.addedDate.valueOf());
}

export function readingSlug(entry: ReadingEntry): string {
  return entry.data.slug ?? entry.id.replace(/\.md$/, '');
}

export function formatAddedDate(date: Date): string {
  return date.toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
