import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const project = fileURLToPath(new URL('../', import.meta.url));

test('reading publication at each deployment base', () => {
  const work = mkdtempSync(join(tmpdir(), 'reading-publication-'));
  try {
    for (const name of ['src', 'public', 'scripts', 'package.json', 'astro.config.mjs', 'remark-base-links.mjs', 'tsconfig.json']) {
      cpSync(join(project, name), join(work, name), { recursive: true });
    }
    symlinkSync(join(project, 'node_modules'), join(work, 'node_modules'), 'dir');
    const content = join(work, 'src/content/reading');
    rmSync(content, { recursive: true });
    mkdirSync(content);
    const read = path => readFileSync(join(work, 'dist', path), 'utf8');
    const build = (base, preview = false) => {
      execFileSync(process.execPath, [join(work, 'node_modules/.bin/astro'), 'build'], {
        cwd: work,
        env: { ...process.env, BASE_PATH: base, SITE_URL: 'https://dzackgarza.github.io',
          PUBLIC_PR_NUMBER: preview ? '12' : '', PUBLIC_REPO_URL: 'https://github.com/dzackgarza/reading-list',
          ASTRO_TELEMETRY_DISABLED: '1' },
        stdio: 'inherit',
      });
    };
    build('/reading-list');
    assert.match(read('index.html'), /The list is ready for its first contribution/);
    assert.match(read('reading/index.html'), /No entries yet/);
    for (let i = 0; i < 12; i++) {
      const date = String(i === 11 ? 31 : i < 7 ? 12 - i : i < 9 ? 5 : 12 - i).padStart(2, '0');
      const fields = [
        'format: paper', 'tags: [Lattices]', 'reason: Full metadata', 'title: Fixture ' + i, 'url: https://example.com/' + i, 'addedDate: 2026-12-' + date,
      ];
      if (i === 0) fields.push('slug: custom-entry', 'authors: [Alice, Bob]', 'year: 2020',
        'venue: Example Journal', 'doi: 10.1234/fixture', 'contributor: Contributor');
      if (i === 1) fields.push('year: 2021');
      if (i === 2) fields.push('venue: Venue only');
      if (i === 10) fields.push('slug: _excluded-explicit');
      if (i === 11) fields.push('draft: true');
      writeFileSync(join(content, 'fixture-' + i + '.md'), ['---', ...fields, '---', '', i === 0 ? 'Fixture notes with [archive](/reading/).' : ''].join('\n'));
    }
    for (const [base, preview] of [['/reading-list', false], ['/reading-list/pr-preview/pr-12', true], ['/', false]]) {
      build(base, preview);
      const prefix = base.replace(/\/$/, '');
      const home = read('index.html');
      const archive = read('reading/index.html');
      const detail = read('reading/custom-entry/index.html');
      const dates = html => [...html.matchAll(/<time\b[^>]*datetime="([^"]+)"[^>]*>/g)].map(match => match[1]);
      const titles = (html, heading) => [...html.matchAll(new RegExp('<' + heading + '\\b[^>]*>\\s*<a\\b[^>]*>Fixture (\\d+)</a>\\s*</' + heading + '>', 'g'))].map(match => Number(match[1]));
      const latest = titles(home, 'h3');
      const all = titles(archive, 'h2');
      assert.equal(latest.length, 8);
      assert.deepEqual(latest.slice(0, 7), [0, 1, 2, 3, 4, 5, 6]);
      assert.ok([7, 8].includes(latest[7]));
      assert.equal(all.length, 11);
      assert.equal((archive.match(/<article\b[^>]*\bdata-archive=/g) ?? []).length, 11);
      assert.doesNotMatch(home, /<article\b[^>]*\bdata-archive=/);
      for (const html of [home, archive]) assert.doesNotMatch(html, /<article\b[^>]*\bdata-(?:tags|format|year|id)=/);
      assert.deepEqual([...all].sort((a, b) => a - b), Array.from({ length: 11 }, (_, i) => i));
      for (const html of [home, archive]) {
        const actualDates = dates(html);
        assert.deepEqual(actualDates, [...actualDates].sort().reverse());
        assert.ok(html.includes('href="' + prefix + '/reading/custom-entry/"'));
        assert.ok(html.includes('Alice, Bob'));
        assert.ok(html.includes('Full metadata'));
      }
      assert.ok(archive.includes('href="' + prefix + '/reading/_excluded-explicit/"'));
      for (const slug of ['fixture-0', 'fixture-10', 'fixture-11', '_excluded-explicit']) {
        assert.ok(!existsSync(join(work, 'dist/reading', slug)), slug);
      }
      for (const i of [1, 2, 3, 4, 5, 6, 7, 8, 9]) assert.ok(existsSync(join(work, 'dist/reading/fixture-' + i, 'index.html')));
      for (const value of ['Alice, Bob', '2020', 'Example Journal', 'Contributor', '10.1234/fixture', 'Full metadata', 'Fixture notes', 'https://example.com/0']) assert.ok(detail.includes(value), value);
      assert.ok(detail.includes('href="' + prefix + '/reading/"'));
      assert.ok(read('404.html').includes('href="' + prefix + '/reading/"'));
      assert.ok(!read('404.html').includes('href="' + prefix + '/news/"'));
      assert.ok(home.includes('https://dzackgarza.github.io' + prefix + '/'));
      assert.equal(home.includes('name="robots" content="noindex, nofollow"'), preview);
      assert.equal(home.includes('pull request #12'), preview);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test('source resolution preserves attribution and direct PDF passages', () => {
  const work = mkdtempSync(join(tmpdir(), 'reading-sources-'));
  try {
    for (const name of ['src', 'public', 'scripts', 'package.json', 'astro.config.mjs', 'remark-base-links.mjs', 'tsconfig.json']) {
      cpSync(join(project, name), join(work, name), { recursive: true });
    }
    symlinkSync(join(project, 'node_modules'), join(work, 'node_modules'), 'dir');
    const content = join(work, 'src/content/reading');
    rmSync(content, { recursive: true });
    mkdirSync(content);
    const fixture = (slug, fields = {}) => {
      const data = { title: slug, url: 'https://example.org/' + slug, format: 'paper', tags: ['Lattices'],
        reason: 'Reason $x^2$', addedDate: '2026-12-01', ...fields };
      writeFileSync(join(content, slug + '.md'), ['---', ...Object.entries(data).map(([k, v]) => k + ': ' + JSON.stringify(v)), '---', '', 'Separate notes.'].join('\n'));
    };
    fixture('arxiv-pdf', { arxiv: '2401.01234v2', abstractUrl: 'https://example.org/original.pdf#page=7',
      sourcePdf: 'abstract', preface: 'Supplied preface', prefaceUrl: 'https://example.org/preface.pdf#page=3' });
    fixture('legacy', { url: 'https://arxiv.org/pdf/math/0311048.pdf?download=1' });
    fixture('both-providers', { arxiv: '2601.00000', openAlex: 'W123', abstractUrl: 'https://example.org/attribution' });
    for (let i = 1; i <= 48; i++) fixture('batch-' + i, { arxiv: '2601.' + String(i).padStart(5, '0') });
    fixture('supplied-both', { arxiv: '2601.99999', openAlex: 'W124', abstract: 'Supplied abstract', abstractUrl: 'https://example.org/supplied' });
    fixture('supplied', { arxiv: '2601.99998', abstract: 'Supplied without link' });
    fixture('pdf-abstract', { abstractUrl: 'https://example.org/abstract.pdf#page=2', sourcePdf: 'abstract' });
    fixture('pdf-preface', { prefaceUrl: 'https://example.org/preface.pdf#page=4', sourcePdf: 'preface' });
    fixture('neither');
    fixture('draft-source', { arxiv: '2601.99997', draft: true });
    fixture('excluded-source', { arxiv: '2601.99996', slug: '_excluded-source' });
    const config = join(work, 'astro.config.mjs');
    writeFileSync(config, readFileSync(config, 'utf8').replace(
      'export default defineConfig({', "export default defineConfig({ cacheDir: './.fixture-cache',"));
    const log = join(work, 'requests.jsonl');
    const mock = fileURLToPath(new URL('fixtures/reading-source-fetch.mjs', import.meta.url));
    const build = (mode = 'ok') => {
      rmSync(join(work, '.fixture-cache'), { recursive: true, force: true });
      writeFileSync(log, '');
      execFileSync(process.execPath, [join(work, 'node_modules/.bin/astro'), 'build'], {
        cwd: work, env: { ...process.env, BASE_PATH: '/', ASTRO_TELEMETRY_DISABLED: '1',
          NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=' + mock].filter(Boolean).join(' '),
          READING_SOURCE_MODE: mode, READING_SOURCE_LOG: log }, stdio: 'pipe',
      });
    };
    const detail = slug => readFileSync(join(work, 'dist/reading', slug, 'index.html'), 'utf8');
    const sections = slug => [...detail(slug).matchAll(/<section[^>]*>\s*<h2[^>]*>(Abstract|Preface)<\/h2>([\s\S]*?)<\/section>/g)].map(([, name, body]) => ({
      name,
      text: body.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/)?.[1],
      href: body.match(/<a href="([^"]*)"/)?.[1],
      embedUrl: body.match(/<iframe src="([^"]*)"/)?.[1],
      linkLabel: body.match(/<a href="[^"]*"[^>]*>([^<]*)<\/a>/)?.[1],
    }));
    const source = (name, text, href, embedUrl, label = 'Read the full ' + name.toLowerCase()) =>
      ({ name, text, href, embedUrl, linkLabel: label + ' ↗' });
    const fetched = id => source('Abstract', id + ' &amp; α &lt; math\n  $x^2$',
      'https://arxiv.org/abs/' + id, undefined, 'Abstract on arXiv');
    const contains = (html, value) => assert.ok(html?.includes(value), 'Missing ' + value + ' in ' + html);
    build();
    assert.deepEqual(sections('arxiv-pdf'), [
      { ...fetched('2401.01234v2'), embedUrl: 'https://example.org/original.pdf#page=7' },
      source('Preface', 'Supplied preface', 'https://example.org/preface.pdf#page=3'),
    ]);
    assert.deepEqual(sections('legacy'), [fetched('math/0311048')]);
    for (let i = 1; i <= 48; i++) {
      assert.deepEqual(sections('batch-' + i), [fetched('2601.' + String(i).padStart(5, '0'))]);
    }
    assert.deepEqual(sections('both-providers'), [source('Abstract', 'a z a b z', 'https://example.org/attribution')]);
    assert.deepEqual(sections('supplied-both'), [source('Abstract', 'Supplied abstract', 'https://example.org/supplied')]);
    assert.deepEqual(sections('supplied'), [source('Abstract', 'Supplied without link', 'https://example.org/supplied')]);
    const abstractPdf = 'https://example.org/abstract.pdf#page=2';
    const prefacePdf = 'https://example.org/preface.pdf#page=4';
    assert.deepEqual(sections('pdf-abstract'), [source('Abstract', undefined, abstractPdf, abstractPdf)]);
    assert.deepEqual(sections('pdf-preface'), [source('Preface', undefined, prefacePdf, prefacePdf)]);
    assert.deepEqual(sections('neither'), []);
    contains(detail('neither'), 'Separate notes.');
    contains(detail('neither'), 'Reason $x^2$');
    assert.ok(!existsSync(join(work, 'dist/reading/draft-source')));
    assert.ok(!existsSync(join(work, 'dist/reading/_excluded-source')));
    const records = readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse);
    const requests = records.filter(r => r.url);
    const arxiv = requests.filter(r => new URL(r.url).hostname === 'export.arxiv.org');
    const batches = arxiv.map(r => new URL(r.url).searchParams.get('id_list').split(','));
    assert.deepEqual(batches.map(batch => batch.length), [50, 1]);
    assert.ok(arxiv[1].at - arxiv[0].at >= 3000, 'arXiv pacing');
    assert.deepEqual([...batches.flat()].sort(), ['2401.01234v2', 'math/0311048', ...Array.from({ length: 49 }, (_, i) => '2601.' + String(i).padStart(5, '0'))].sort());
    assert.deepEqual(requests.slice(2).map(r => new URL(r.url).pathname).sort(), ['/works/W123', '/works/W124']);
    assert.deepEqual(records.filter(r => 'timeout' in r).map(r => r.timeout), [30000, 30000, 30000, 30000]);
    for (const name of ['arxiv-pdf', 'legacy', 'both-providers', 'supplied-both', ...Array.from({ length: 48 }, (_, i) => 'batch-' + (i + 1))]) {
      rmSync(join(content, name + '.md'));
    }
    fixture('failure-arxiv', { arxiv: '2401.01234v2' });
    const failure = (mode, message, provider) => {
      assert.throws(() => build(mode), error => message.test(String(error.stderr)), mode);
      const calls = readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse).filter(r => r.url);
      assert.deepEqual(calls.map(r => new URL(r.url).hostname), [provider], mode);
    };
    failure('missing', /No arXiv metadata.*2401\.01234v2/, 'export.arxiv.org');
    failure('wrong-version', /No arXiv metadata.*2401\.01234v2/, 'export.arxiv.org');
    failure('arxiv-http', /503/, 'export.arxiv.org');
    failure('arxiv-network', /arxiv fixture network failure/, 'export.arxiv.org');
    rmSync(join(content, 'failure-arxiv.md'));
    fixture('failure-openalex', { openAlex: 'W123' });
    failure('openalex-http', /503/, 'api.openalex.org');
    failure('openalex-network', /openalex fixture network failure/, 'api.openalex.org');
    rmSync(join(content, 'failure-openalex.md'));
    build('no-provider');
    assert.equal(readFileSync(log, 'utf8'), '');
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
