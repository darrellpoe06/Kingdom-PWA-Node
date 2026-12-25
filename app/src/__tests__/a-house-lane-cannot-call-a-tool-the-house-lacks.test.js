// A house lane cannot call a tool the house does not have.
// =============================================================================
// DR-1916. Measured 2026-12-15 on run 49647194311, the first run of
// inbox-lessons-waiting.yml on a house runner:
//
//   /volume1/PoeTech/house-runner/3/_work/_temp/....sh: line 42: gh: command not found
//
// and the step reported SUCCESS, because its three calls are tolerated
// (`|| num=""`, `|| echo "::warning::..."`). The lane kept naming its rows --
// what it was moved for -- while the rolling run log silently stopped. That
// log is what makes SILENCE on it mean "the witness did not run" rather than
// "nothing waits" (DR-0125, DR-1186), so losing it quietly is worse than red.
//
// 38 workflows are queued to move onto the house road one at a time (DR-1904),
// and 30 of them call `gh`. A ratchet is cheaper than finding out 30 times.
//
// Deliberately offline: it reads .github/workflows on disk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan, jobsOf, runsInTheHouse, absentToolsCalled, ABSENT_IN_THE_HOUSE } from '../../../scripts/house-lane-tools-guard.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const WF = join(ROOT, '.github', 'workflows');

describe('the fleet is clean', () => {
  it('no job running in the house calls a tool the house lacks', () => {
    const { findings } = scan(WF);
    expect(findings).toEqual([]);
  });

  it('and there is at least one house job, so a green is not vacuous', () => {
    // A guard that passes because it found nothing to check is not a guard.
    expect(scan(WF).inHouse).toBeGreaterThan(0);
  });
});

describe('the lane that was measured no longer calls gh', () => {
  const intake = () => readFileSync(join(WF, 'inbox-lessons-waiting.yml'), 'utf8');

  it('reaches the run log over the REST API instead', () => {
    const s = intake();
    expect(s).toContain('api.github.com/repos/');
    expect(s).toContain('Authorization: Bearer');
  });

  it('keeps the measurement that found it', () => {
    expect(intake()).toContain('49647194311');
  });

  it('still records a failed write rather than passing silently', () => {
    // The point was never to make the call succeed quietly; it is that a
    // failure says so. Both warnings stay.
    const s = intake();
    expect(s).toContain('could not append to the run log');
    expect(s).toContain('could not open the run log');
  });
});

describe('PER JOB, not per file', () => {
  // The first version of this guard asked whether the FILE mentioned a house
  // runner and whether the FILE called gh, and reported house-runner-arm.yml --
  // whose gh calls are in its two ubuntu-latest jobs while its house jobs call
  // nothing. That is DR-1912 inside the guard written to catch DR-1912.
  const MIXED = [
    'name: mixed',
    'jobs:',
    '  install:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - run: gh api repos/x/y',
    '  prove:',
    '    runs-on: house',
    '    steps:',
    '      - run: echo hello',
    '',
  ].join('\n');

  it('splits a workflow into its jobs', () => {
    expect(jobsOf(MIXED).map((j) => j.name)).toEqual(['install', 'prove']);
  });

  it('a hosted job may call gh; only the house job is judged', () => {
    const jobs = jobsOf(MIXED);
    const house = jobs.filter((j) => runsInTheHouse(j.text));
    expect(house.map((j) => j.name)).toEqual(['prove']);
    expect(absentToolsCalled(house[0].text)).toEqual([]);
  });

  it('PROVEN TO CATCH: gh inside the HOUSE job is a finding', () => {
    const bad = MIXED.replace('      - run: echo hello', '      - run: gh issue list --repo x/y');
    const house = jobsOf(bad).filter((j) => runsInTheHouse(j.text));
    expect(absentToolsCalled(house[0].text).map((t) => t.tool)).toEqual(['gh']);
  });

  it('a comment naming gh is not a call', () => {
    // DR-1912 again: prose is not behaviour.
    const commented = MIXED.replace('      - run: echo hello', '      # gh api would not work here');
    const house = jobsOf(commented).filter((j) => runsInTheHouse(j.text));
    expect(absentToolsCalled(house[0].text)).toEqual([]);
  });
});

describe('a tool is listed only with proof it is missing', () => {
  it('every entry names the run that measured it', () => {
    for (const entry of ABSENT_IN_THE_HOUSE) {
      expect(entry.proof).toMatch(/run \d{6,}/);
    }
  });

  it('gh is on the list', () => {
    expect(ABSENT_IN_THE_HOUSE.map((e) => e.tool)).toContain('gh');
  });
});

describe('the join door brings gh and a whole copy of the code (DR-2333)', () => {
  const lane = (steps) => `name: x\njobs:\n  one:\n    runs-on: house\n    steps:\n${steps}`;
  const DOOR = '      - uses: ./.github/actions/join-tailnet\n';
  const GH = '      - run: gh issue list\n';
  it('gh after the door is there; before it, it is not', () => {
    expect(absentToolsCalled(jobsOf(lane(DOOR + GH))[0].text)).toEqual([]);
    expect(absentToolsCalled(jobsOf(lane(GH + DOOR))[0].text)).toHaveLength(1);
  });
  it('the door itself fetches gh by its published sum and puts missing files back', () => {
    const door = readFileSync(join(ROOT, '.github', 'actions', 'join-tailnet', 'action.yml'), 'utf8');
    expect(door).toMatch(/912fdb1ca29cb005fb746fc5d2b787a289078923a29d0f9ec19a0b00272ded00.*sha256sum -c/);
    expect(door).toContain('--no-skip-worktree');
  });
  it('no house lane takes part of the code', () => {
    const { mkdtempSync, writeFileSync } = require('node:fs');
    const dir = mkdtempSync(join(require('node:os').tmpdir(), 'house-'));
    writeFileSync(join(dir, 'a.yml'), lane('      - uses: actions/checkout@v7\n        with:\n          sparse-checkout: scripts\n'));
    expect(scan(dir).findings[0]).toContain('only part of the code');
  });
});

it('node is there below its own setup step or the door, and nowhere above', () => {
  const job = (...steps) => jobsOf(`name: x\njobs:\n  one:\n    runs-on: house\n    steps:\n${steps.join('')}`)[0].text;
  const NODE = '      - run: node scripts/x.mjs\n';
  expect(absentToolsCalled(job(NODE, '      - uses: ./.github/actions/join-tailnet\n'))).toHaveLength(1);
  expect(absentToolsCalled(job('      - uses: actions/setup-node@v7\n', NODE))).toEqual([]);
});
