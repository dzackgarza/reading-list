import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';

const workflow = parse(readFileSync(new URL('../.github/workflows/preview.yml', import.meta.url), 'utf8'));
const head = 'a'.repeat(40);
const merge = 'b'.repeat(40);
const repo = 'owner/site';

test('manual preview recovery declares an exact PR head and uses the existing preview action', () => {
  const inputs = workflow.on.workflow_dispatch?.inputs;
  assert.equal(inputs?.pr_number?.type, 'number');
  assert.equal(inputs.pr_number.required, true);
  assert.equal(inputs.head_sha.type, 'string');
  assert.equal(inputs.head_sha.required, true);
  const steps = workflow.jobs.preview.steps;
  const resolve = steps.find(step => step.id === 'resolve');
  const checkout = steps.find(step => step.uses?.startsWith('actions/checkout@'));
  const deploy = steps.find(step => step.uses?.startsWith('rossjrw/pr-preview-action@'));
  assert.equal(resolve.if, "github.event_name == 'workflow_dispatch'");
  assert.match(checkout.with.ref, /steps\.resolve\.outputs\.merge_sha/);
  assert.equal(deploy.with['umbrella-dir'], 'pr-preview');
  assert.match(deploy.with['pr-number'], /inputs\.pr_number/);
  assert.match(workflow.concurrency.group, /inputs\.pr_number/);
});

test('the manual resolver accepts only the exact open, mergeable, same-repository PR', () => {
  const resolver = workflow.jobs.preview.steps.find(step => step.id === 'resolve');
  assert.ok(resolver);
  const work = mkdtempSync(join(tmpdir(), 'preview-dispatch-'));
  try {
    const fixture = join(work, 'pr.json');
    const output = join(work, 'output');
    writeFileSync(join(work, 'gh'), '#!/bin/sh\n[ "$1" = api ] && [ "$2" = "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER" ] || exit 1\ncat "$PR_FIXTURE"\n', { mode: 0o700 });
    const valid = { state: 'open', head: { repo: { full_name: repo }, sha: head }, mergeable: true, merge_commit_sha: merge };
    const cases = [
      ['exact head', valid, {}, true],
      ['closed', { ...valid, state: 'closed' }, {}, false],
      ['fork', { ...valid, head: { ...valid.head, repo: { full_name: 'fork/site' } } }, {}, false],
      ['stale head', valid, { EXPECTED_HEAD: 'c'.repeat(40) }, false],
      ['conflict', { ...valid, mergeable: false }, {}, false],
      ['unknown mergeability', { ...valid, mergeable: null }, {}, false],
      ['missing merge SHA', { ...valid, merge_commit_sha: null }, {}, false],
      ['malformed PR number', valid, { PR_NUMBER: '1/../2' }, false],
      ['malformed expected SHA', valid, { EXPECTED_HEAD: 'main' }, false],
    ];
    for (const [label, response, overrides, expected] of cases) {
      writeFileSync(fixture, JSON.stringify(response));
      writeFileSync(output, '');
      const result = spawnSync('bash', ['-c', resolver.run], {
        encoding: 'utf8', env: { ...process.env, PATH: `${work}:${process.env.PATH}`, GITHUB_REPOSITORY: repo,
          GITHUB_OUTPUT: output, PR_FIXTURE: fixture, PR_NUMBER: '6', EXPECTED_HEAD: head, ...overrides },
      });
      assert.equal(result.status === 0, expected, `${label}: ${result.stderr}`);
      assert.equal(readFileSync(output, 'utf8'), expected ? `merge_sha=${merge}\n` : '', label);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
