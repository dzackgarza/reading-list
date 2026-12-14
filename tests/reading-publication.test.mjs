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
