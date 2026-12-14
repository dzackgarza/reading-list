import { setTimeout as delay } from 'node:timers/promises';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { arxivId, type ReadingEntry } from '../utils/reading';

type SourceName = 'Abstract' | 'Preface';

export interface ReadingSourceSection {
  name: SourceName;
  text?: string;
  href: string;
  embedUrl?: string;
  linkLabel: string;
}

const atom = new XMLParser({
  removeNSPrefix: true,
  parseTagValue: false,
  trimValues: false,
  htmlEntities: true,
  isArray: (_name, path) => path === 'feed.entry',
});

async function request(url: URL): Promise<Response> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Metadata request failed (${response.status}): ${url}`);
  return response;
}

function arxivEntries(xml: string): { id: string; summary: string }[] {
  const validation = XMLValidator.validate(xml);
  if (validation !== true) throw new Error(`Invalid arXiv Atom response: ${validation.err.msg}`);
  const entries: unknown = atom.parse(xml)?.feed?.entry ?? [];
  if (!Array.isArray(entries)) throw new Error('Invalid arXiv Atom entries');
  return entries.map(entry => {
    if (typeof entry?.id !== 'string' || typeof entry?.summary !== 'string') {
      throw new Error('Missing arXiv Atom identifier or summary');
    }
    return { id: entry.id, summary: entry.summary.trim() };
  });
}

async function arxivAbstracts(ids: string[]): Promise<Map<string, string>> {
  const abstracts = new Map<string, string>();
  for (let start = 0; start < ids.length; start += 50) {
    if (start) await delay(3000);
    const batch = ids.slice(start, start + 50);
    const url = new URL('https://export.arxiv.org/api/query');
    url.search = new URLSearchParams({ id_list: batch.join(','), max_results: '50' }).toString();
    for (const entry of arxivEntries(await (await request(url)).text())) {
      const identifier = entry.id.split('/abs/').at(-1)!;
      const version = identifier.lastIndexOf('v');
      const unversioned = version < 0 ? identifier : identifier.slice(0, version);
      for (const key of [identifier, unversioned]) {
        if (batch.includes(key)) abstracts.set(key, entry.summary);
      }
    }
    const missing = [...new Set(batch)].filter(id => !abstracts.has(id)).sort();
    if (missing.length) throw new Error(`No arXiv metadata for ${missing.join(', ')}`);
  }
  return abstracts;
}

function compareWords(left: string, right: string): number {
  const a = Array.from(left, char => char.codePointAt(0)!);
  const b = Array.from(right, char => char.codePointAt(0)!);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

async function openAlexAbstract(work: string): Promise<string> {
  const url = new URL('https://api.openalex.org/works/' + work);
  url.search = new URLSearchParams({ select: 'abstract_inverted_index' }).toString();
  const data: unknown = await (await request(url)).json();
  const index = data && typeof data === 'object' && 'abstract_inverted_index' in data
    ? data.abstract_inverted_index : undefined;
  if (!index || typeof index !== 'object' || Array.isArray(index)) {
    throw new Error(`Invalid OpenAlex abstract for ${work}`);
  }
  const words: [number, string][] = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions) || !positions.every(Number.isInteger)) {
      throw new Error(`Invalid OpenAlex positions for ${work}`);
    }
    for (const position of positions) words.push([position, word]);
  }
  return words.sort(([i, a], [j, b]) => i - j || compareWords(a, b)).map(([, word]) => word).join(' ');
}

export async function resolveReadingSources(entries: ReadingEntry[]): Promise<{
  entry: ReadingEntry;
  sources: ReadingSourceSection[];
}[]> {
  const identified = entries.map(entry => ({ entry, id: arxivId(entry) }));
  const abstracts = await arxivAbstracts(identified.flatMap(({ entry, id }) =>
    !entry.data.abstract && id ? [id] : []));
  for (const { entry } of identified) {
    if (entry.data.openAlex) abstracts.set(entry.data.openAlex, await openAlexAbstract(entry.data.openAlex));
  }
  return identified.map(({ entry, id }) => {
    const { abstract, abstractUrl, preface, prefaceUrl, sourcePdf, openAlex, url } = entry.data;
    const imported = abstracts.get(openAlex ?? id ?? '');
    const fromArxiv = Boolean(imported && !openAlex);
    const abstractLink = fromArxiv ? 'https://arxiv.org/abs/' + id : abstractUrl;
    const sources: ReadingSourceSection[] = [];
    if ((abstract ?? imported) || abstractLink) {
      sources.push({
        name: 'Abstract',
        text: abstract ?? imported,
        href: abstractLink ?? url,
        linkLabel: fromArxiv ? 'Abstract on arXiv' : 'Read the full abstract',
        embedUrl: sourcePdf === 'abstract' ? abstractUrl ?? abstractLink : undefined,
      });
    }
    if (preface || prefaceUrl) {
      sources.push({
        name: 'Preface',
        text: preface,
        href: prefaceUrl ?? url,
        linkLabel: 'Read the full preface',
        embedUrl: sourcePdf === 'preface' ? prefaceUrl : undefined,
      });
    }
    return { entry, sources };
  });
}
