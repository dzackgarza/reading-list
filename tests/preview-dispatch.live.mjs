import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const resolver = fileURLToPath(new URL('../scripts/resolve-preview.sh', import.meta.url));
const repo = process.env.GITHUB_REPOSITORY;
const open = process.env.PREVIEW_TEST_OPEN_PR;
const closed = process.env.PREVIEW_TEST_CLOSED_PR;

function pull(repository, number) {
  return JSON.parse(execFileSync('gh', ['api', 'repos/' + repository + '/pulls/' + number], { encoding: 'utf8', timeout: 15000 }));
}

test('resolve and recheck real GitHub pull requests', () => {
  assert.ok(repo && open && closed, 'Set GITHUB_REPOSITORY, PREVIEW_TEST_OPEN_PR and PREVIEW_TEST_CLOSED_PR');
  const active = pull(repo, open);
  const inactive = pull(repo, closed);
  assert.equal(active.state, 'open');
  assert.equal(active.head.repo.full_name, repo);
  assert.equal(active.mergeable, true);
  assert.match(active.merge_commit_sha, /^[0-9a-f]{40}$/);
  assert.equal(inactive.state, 'closed');
  assert.equal(inactive.head.repo.full_name, repo);
  const work = mkdtempSync(join(tmpdir(), 'preview-live-'));
  const output = join(work, 'output');
  const zero = '0'.repeat(40);
  const stale = active.head.sha === zero ? '1'.repeat(40) : zero;
  const staleClosed = inactive.head.sha === zero ? '1'.repeat(40) : zero;
  const wrongSnapshot = active.merge_commit_sha === zero ? '1'.repeat(40) : zero;
  const deployment = 'action=deploy\nmerge_sha=' + active.merge_commit_sha + '\n';
  const removal = 'action=remove\nmerge_sha=\n';
  function check(label, repository, number, head, overrides, expected) {
    writeFileSync(output, '');
    const result = spawnSync('bash', [resolver], {
      encoding: 'utf8',
      timeout: 15000,
      env: { ...process.env, GITHUB_REPOSITORY: repository, PR_NUMBER: String(number),
        EXPECTED_HEAD: head, EXPECTED_ACTION: '', EXPECTED_SNAPSHOT: '',
        GITHUB_OUTPUT: output, ...overrides },
    });
    assert.ifError(result.error);
    assert.equal(result.status === 0, expected !== '', label + ': ' + result.stderr);
    assert.equal(readFileSync(output, 'utf8'), expected, label);
    console.log('PASS: ' + label);
  }
  try {
    check('open exact head', repo, open, active.head.sha, {}, deployment);
    check('closed exact head', repo, closed, inactive.head.sha, {}, removal);
    check('open stale head', repo, open, stale, {}, '');
    check('closed stale head', repo, closed, staleClosed, {}, '');
    check('malformed PR number', repo, '1/../2', active.head.sha, {}, '');
    check('malformed SHA', repo, open, 'main', {}, '');
    check('unchanged deployment', repo, open, active.head.sha,
      { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: active.merge_commit_sha }, deployment);
    check('different merge snapshot', repo, open, active.head.sha,
      { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: wrongSnapshot }, '');
    check('closed instead of open', repo, closed, inactive.head.sha,
      { EXPECTED_ACTION: 'deploy', EXPECTED_SNAPSHOT: active.merge_commit_sha }, '');
    check('open instead of closed', repo, open, active.head.sha,
      { EXPECTED_ACTION: 'remove' }, '');
    check('unchanged removal', repo, closed, inactive.head.sha,
      { EXPECTED_ACTION: 'remove' }, removal);
    for (const [kind, repository, number] of [
      ['fork', process.env.PREVIEW_TEST_FORK_REPO, process.env.PREVIEW_TEST_FORK_PR],
      ['conflict', process.env.PREVIEW_TEST_CONFLICT_REPO, process.env.PREVIEW_TEST_CONFLICT_PR],
    ]) {
      if (!repository && !number) continue;
      assert.ok(repository && number, 'Provide both repository and PR for ' + kind);
      const pr = pull(repository, number);
      if (kind === 'fork') {
        assert.ok(pr.head.repo && pr.head.repo.full_name !== repository);
      } else {
        assert.equal(pr.state, 'open');
        assert.equal(pr.head.repo.full_name, repository);
        assert.equal(pr.mergeable, false);
      }
      check(kind + ' rejected', repository, number, pr.head.sha, {}, '');
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
