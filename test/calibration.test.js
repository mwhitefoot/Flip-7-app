/**
 * Plays 800 full games with the official rules and checks the odds helper
 * against what really happened (see tools/odds_calibration.mjs).
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../tools/odds_calibration.mjs', import.meta.url));
const run = (...flags) => spawnSync(process.execPath, [tool, '--games=800', ...flags], { encoding: 'utf8' });

test('the odds shown match how often players really bust', () => {
  const r = run('--check');
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('still fair when the table shuffles every round, with the setting on or off', () => {
  for (const flags of [['--every-round'], ['--every-round', '--no-carry'], ['--no-carry']]) {
    const out = run(...flags).stdout;
    const gap = +out.match(/Every card entered\n\s+average gap from the true chance: ([\d.]+)%/)[1];
    assert.ok(gap < 3, `${flags.join(' ')}: average gap ${gap}%`);
  }
});
