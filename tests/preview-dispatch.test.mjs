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
  const recheck = steps.find(step => step.id === 'recheck');
  assert.ok(steps.indexOf(recheck) > steps.indexOf(steps.find(step => step.run === 'npm run build')));
  assert.ok(steps.indexOf(recheck) < steps.indexOf(deploy));
  assert.match(recheck.env.EXPECTED_ACTION, /steps\.resolve\.outputs\.action/);
  assert.match(recheck.env.EXPECTED_SNAPSHOT, /steps\.resolve\.outputs\.merge_sha/);
  assert.match(deploy.with.action, /steps\.resolve\.outputs\.action/);
  assert.match(deploy.with.comment, /workflow_dispatch/);
  const comment = steps.find(step => step.uses?.startsWith('marocchino/sticky-pull-request-comment@'));
  assert.equal(comment.with.header, 'pr-preview');
  assert.match(comment.with.number, /inputs\.pr_number/);
  assert.match(comment.with.message, /steps\.deploy\.outputs\.preview-url/);
  assert.match(comment.with.message, /removed/);
  for (const step of steps.filter(step => step.uses?.startsWith('actions/setup-node@') || ['npm ci', 'npm run build'].includes(step.run))) {
    assert.match(step.if, /steps\.resolve\.outputs\.action != 'remove'/);
    assert.match(step.if, /github\.event\.action != 'closed'/);
  }
  assert.match(workflow.jobs['build-check'].if, /github\.event_name == 'pull_request'/);
});

test('the manual resolver recovers the exact open or closed same-repository PR and refuses changed snapshots', () => {
  const resolver = workflow.jobs.preview.steps.find(step => step.id === 'resolve');
  const recheck = workflow.jobs.preview.steps.find(step => step.id === 'recheck');
  assert.ok(resolver);
  assert.ok(recheck);
  const work = mkdtempSync(join(tmpdir(), 'preview-dispatch-'));
  try {
    const fixture = join(work, 'pr.json');
    const output = join(work, 'output');
    writeFileSync(join(work, 'gh'), '#!/bin/sh\n[ "$1" = api ] && [ "$2" = "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER" ] || exit 1\ncat "$PR_FIXTURE"\n', { mode: 0o700 });
    const valid = { state: 'open', head: { repo: { full_name: repo }, sha: head }, mergeable: true, merge_commit_sha: merge };
    const env = { ...process.env, PATH: `${work}:${process.env.PATH}`, GITHUB_REPOSITORY: repo,
      GITHUB_OUTPUT: output, PR_FIXTURE: fixture, PR_NUMBER: '6', EXPECTED_HEAD: head, RUNNER_TEMP: work };
    writeFileSync(fixture, JSON.stringify(valid));
    const initialize = spawnSync('bash', ['-c', resolver.run], { encoding: 'utf8', env });
    assert.equal(initialize.status, 0, initialize.stderr);
    const cases = [
      ['exact head', valid, {}, 'deploy'],
      ['closed', { ...valid, state: 'closed', mergeable: null, merge_commit_sha: null }, {}, 'remove'],
      ['unknown state', { ...valid, state: 'unknown' }, {}, false],
      ['closed fork', { ...valid, state: 'closed', head: { ...valid.head, repo: { full_name: 'fork/site' } } }, {}, false],
      ['closed stale head', { ...valid, state: 'closed' }, { EXPECTED_HEAD: 'c'.repeat(40) }, false],
      ['fork', { ...valid, head: { ...valid.head, repo: { full_name: 'fork/site' } } }, {}, false],
      ['stale head', valid, { EXPECTED_HEAD: 'c'.repeat(40) }, false],
      ['conflict', { ...valid, mergeable: false }, {}, false],
      ['unknown mergeability', { ...valid, mergeable: null }, {}, false],
      ['missing merge SHA', { ...valid, merge_commit_sha: null }, {}, false],
      ['malformed PR number', valid, { PR_NUMBER: '1/../2' }, false],
      ['malformed expected SHA', valid, { EXPECTED_HEAD: 'main' }, false],
      ['unchanged deployment', valid, { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: merge }, 'deploy'],
      ['changed merge snapshot', { ...valid, merge_commit_sha: 'd'.repeat(40) }, { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: merge }, false],
      ['closed during build', { ...valid, state: 'closed' }, { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: merge }, false],
      ['reopened before removal', valid, { EXPECTED_ACTION: 'remove', EXPECTED_SNAPSHOT: '' }, false],
      ['unchanged removal', { ...valid, state: 'closed', mergeable: null, merge_commit_sha: null }, { EXPECTED_ACTION: 'remove', EXPECTED_SNAPSHOT: '' }, 'remove'],
    ];
    for (const [label, response, overrides, expected] of cases) {
      writeFileSync(fixture, JSON.stringify(response));
      writeFileSync(output, '');
      const result = spawnSync('bash', ['-c', overrides.EXPECTED_ACTION ? recheck.run : resolver.run], {
        encoding: 'utf8', env: { ...env, ...overrides },
      });
      assert.equal(result.status === 0, Boolean(expected), `${label}: ${result.stderr}`);
      assert.equal(readFileSync(output, 'utf8'),
        expected ? `action=${expected}\nmerge_sha=${expected === 'deploy' ? merge : ''}\n` : '', label);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
