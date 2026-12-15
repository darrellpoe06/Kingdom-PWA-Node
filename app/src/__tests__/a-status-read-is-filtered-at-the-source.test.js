// A status read is filtered at the source, or it is a hundred times its size.
// =============================================================================
// DR-1350. scripts/gh-read.mjs exists because a read that loses its server-side
// filter STILL WORKS -- it just costs 74x to 229x more, measured. That is a
// safeguard that fails open, so the property has to be pinned rather than
// trusted to whoever edits the file next.
//
// Deliberately offline. Every case reads the module's own exported data; none
// calls gh, none touches the network. A test that needed a live token would be
// skipped in CI, which is the same as not existing.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { READS, argvFor, isFilteredAtSource, REPO, faultsFor, faultLines, main } from '../../../scripts/gh-read.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, '..', '..', '..', 'scripts', 'gh-read.mjs');

describe('every read carries its filter', () => {
  it('names the reads an agent needs to drive a PR, and the fault walk', () => {
    expect(Object.keys(READS).sort()).toEqual([
      'annotations', 'checks', 'runs', 'steps', 'suite', 'suiteChecks',
    ]);
  });

  for (const [kind, read] of Object.entries(READS)) {
    it(`${kind} declares a jq program`, () => {
      expect(typeof read.jq, `${kind} has no jq program, so its whole payload would be paid for`).toBe('string');
      expect(read.jq.length).toBeGreaterThan(10);
    });

    it(`${kind} builds an argv that passes the filter to gh`, () => {
      const argv = argvFor(kind, kind === 'checks' ? 'deadbeef' : kind === 'runs' ? 'ci.yml' : '123');
      expect(argv[0]).toBe('api');
      expect(isFilteredAtSource(argv), `${kind} would filter after the fact, which is where the cost already landed`).toBe(true);
      expect(argv[argv.indexOf('--jq') + 1]).toBe(read.jq);
    });

    it(`${kind} refuses to run with nothing to read`, () => {
      expect(() => argvFor(kind)).toThrow(/needs/);
      expect(() => argvFor(kind, '')).toThrow(/needs/);
    });
  }

  it('refuses a read it does not know, and says what it has', () => {
    expect(() => argvFor('everything', 'x')).toThrow(/unknown read "everything"/);
    expect(() => argvFor('everything', 'x')).toThrow(/checks, runs, steps/);
  });
});

describe('proven to catch', () => {
  // The defect this guards against is a filter being dropped. Simulate it the
  // way it would really happen -- someone "simplifies" the argv builder -- and
  // require the check to fail.
  it('an argv with the filter stripped is NOT read as filtered', () => {
    const bent = argvFor('checks', 'deadbeef').filter((a) => a !== '--jq' && a !== READS.checks.jq);
    expect(bent).not.toContain('--jq');
    expect(isFilteredAtSource(bent), 'a stripped argv must not read as filtered, or this file proves nothing').toBe(false);
  });

  it('--template and -q also count, because both filter on the far side of the wire', () => {
    expect(isFilteredAtSource(['api', 'x', '--template', '{{.name}}'])).toBe(true);
    expect(isFilteredAtSource(['api', 'x', '-q', '.name'])).toBe(true);
    expect(isFilteredAtSource(['api', 'x'])).toBe(false);
  });
});

describe('the read stays a read', () => {
  it('no write verb reaches gh from this module', () => {
    const src = readFileSync(SOURCE, 'utf8');
    // Only the comment header may discuss other routes; the code must not.
    const code = src.replace(/^\/\/.*$/gm, '');
    for (const verb of ['--method POST', '--method PUT', '--method PATCH', '--method DELETE', '-X POST', '-X DELETE']) {
      expect(code, `gh-read.mjs must not carry ${verb}; it is a read`).not.toContain(verb);
    }
  });

  it('every path is scoped to this repository', () => {
    expect(REPO).toBe('darrellpoe06/Kingdom-PWA-Node');
    expect(READS.checks.path('abc')).toContain(`repos/${REPO}/`);
    expect(READS.runs.path('ci.yml')).toContain(`repos/${REPO}/`);
    expect(READS.steps.path('1')).toContain(`repos/${REPO}/`);
  });
});

// A TOLERATED FAILURE READS AS SUCCESS (DR-1891).
// =============================================================================
// Measured on deploy run 49553161214, 2026-12-15: the step "Join the tailnet
// (repoint armed only)" logged ##[error] Tailnet join FAILED, and the jobs API
// returned conclusion "success" for it, because the step carries
// continue-on-error. Nothing on the step, the job or the run distinguishes it.
// Reading conclusions alone, this session concluded the tailnet road worked on
// a day it was dead -- a false GREEN, which DR-0975 names as worse than an
// absent witness. These cases pin the walk that finds the truth, offline.
const fakeGh = (table) => (argv) => {
  const path = argv[1];
  for (const [needle, reply] of table) if (path.includes(needle)) return reply;
  return { ok: false, out: '', detail: `the test wrote no fake for ${path}` };
};
const ok = (out) => ({ ok: true, out, detail: '' });
const failed = (detail) => ({ ok: false, out: '', detail });

// The real shape of run 49553161214, as the API really answered it.
const THE_REAL_RUN = [
  ['/annotations', ok('Process completed with exit code 1.\nTailnet join FAILED using the authkey credential.')],
  ['check-suites/', ok('152572597549\tbuild + deploy to Cloudflare Pages')],
  ['actions/runs/', ok('133950929911')],
];

describe('a step conclusion is not an answer about a tolerated failure', () => {
  it('finds the failure the step reported as success', () => {
    const found = faultsFor('49553161214', { run: fakeGh(THE_REAL_RUN) });
    expect(found.state).toBe('faults');
    expect(found.faults.map((f) => f.message)).toEqual([
      'Process completed with exit code 1.',
      'Tailnet join FAILED using the authkey credential.',
    ]);
    expect(found.faults[0].check).toBe('build + deploy to Cloudflare Pages');
  });

  it('says clean only when it really walked every check run and found none', () => {
    const found = faultsFor('1', {
      run: fakeGh([
        ['/annotations', ok('')],
        ['check-suites/', ok('11\tone check\n12\tanother check')],
        ['actions/runs/', ok('99')],
      ]),
    });
    expect(found.state).toBe('clean');
    expect(found.detail).toContain('2 check run(s)');
  });

  // Every way the walk can be cut short answers UNPROVABLE, never clean.
  // Silence would read as "nothing failed", which is the defect, not the fix.
  const cutShort = [
    ['the run cannot be read', [['actions/runs/', failed('gh: Not Found (HTTP 404)')]]],
    ['the run names no check suite', [['actions/runs/', ok('')]]],
    ['the check runs cannot be listed', [['check-suites/', failed('gh: 403')], ['actions/runs/', ok('99')]]],
    ['the check-run list comes back empty', [['check-suites/', ok('')], ['actions/runs/', ok('99')]]],
    ['the annotations cannot be read', [
      ['/annotations', failed('gh: 500')],
      ['check-suites/', ok('11\tone check')],
      ['actions/runs/', ok('99')],
    ]],
  ];
  for (const [why, table] of cutShort) {
    it(`answers unprovable, not clean, when ${why}`, () => {
      const found = faultsFor('1', { run: fakeGh(table) });
      expect(found.state, `${why} must not read as clean`).toBe('unprovable');
      expect(found.faults).toEqual([]);
      expect(found.detail.length).toBeGreaterThan(10);
    });
  }

  it('refuses to walk with no run to walk', () => {
    expect(() => faultsFor(undefined, { run: fakeGh([]) })).toThrow(/needs a workflow run id/);
    expect(() => faultsFor('', { run: fakeGh([]) })).toThrow(/needs a workflow run id/);
  });
});

describe('the walk is never silent, and steps carries it', () => {
  it('prints a line in all three states, so silence can never read as clean', () => {
    expect(faultLines(faultsFor('49553161214', { run: fakeGh(THE_REAL_RUN) }))).toHaveLength(2);
    expect(faultLines({ state: 'clean', faults: [], detail: 'none on 3 check run(s)' })[0]).toMatch(/^FAULTS none/);
    expect(faultLines({ state: 'unprovable', faults: [], detail: 'gh: 404' })[0]).toMatch(/^FAULT-READ UNPROVABLE/);
  });

  it('steps prints the steps AND the faults its conclusions hid', () => {
    let out = '';
    const code = main(['steps', '49553161214'], {
      run: fakeGh([['jobs?per_page=100', ok('JOB success\tbuild + deploy\n    success\tJoin the tailnet')], ...THE_REAL_RUN]),
      write: (s) => { out += s; },
    });
    expect(code).toBe(0);
    expect(out).toContain('success\tJoin the tailnet');
    expect(out, 'a steps read that shows only conclusions is the defect').toContain('Tailnet join FAILED');
  });

  it('exits 2 when the walk could not be proved, so a script cannot read it as clean', () => {
    let out = '';
    const code = main(['faults', '1'], {
      run: fakeGh([['actions/runs/', failed('gh: Not Found (HTTP 404)')]]),
      write: (s) => { out += s; },
    });
    expect(code).toBe(2);
    expect(out).toContain('UNPROVABLE');
  });
});

describe('the measurement that justifies the file is written down', () => {
  // DR-0076 section 4: a quantitative claim comes from a measurement on the
  // real artifact. These numbers were measured against PR #2559's head and the
  // record cites them; if someone edits the header and drops them, the reason
  // the file exists goes with them.
  it('the header states both measured ratios and the commit they came from', () => {
    const src = readFileSync(SOURCE, 'utf8');
    expect(src).toContain('101,747 B raw');
    expect(src).toContain('1,368 B');
    expect(src).toContain('55,701 B raw');
    expect(src).toContain('243 B');
    expect(src).toContain('87d6b6fd9');
  });

  it('the header records that a guard was measured and rejected, not forgotten', () => {
    const src = readFileSync(SOURCE, 'utf8');
    expect(src).toContain('37 already filter at the source');
  });

  it('the header keeps the run and the exact answer that proved a conclusion lies', () => {
    const src = readFileSync(SOURCE, 'utf8');
    expect(src).toContain('49553161214');
    expect(src).toContain('"conclusion":"success"');
    expect(src).toContain('Tailnet join FAILED using the authkey credential');
  });
});

describe('the instrument answers under any filename, or it is silent and green', () => {
  // Measured 2026-12-15, on DR-1891's own first live use: a copy of this file
  // saved under another name printed NOTHING and exited 0, which reads exactly
  // like "walked the run, found no faults." The old guard asked the FILENAME
  // whether to run. These cases spawn the real file under a name it cannot
  // recognise and require it to still speak. Offline: `--help` needs no gh.
  const runCopy = (basename) => {
    const dir = mkdtempSync(join(tmpdir(), 'gh-read-rename-'));
    const copy = join(dir, basename);
    writeFileSync(copy, readFileSync(SOURCE, 'utf8'));
    try {
      return execFileSync(process.execPath, [copy, '--help'], { encoding: 'utf8' });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it('prints its usage when run under its own name', () => {
    expect(runCopy('gh-read.mjs')).toContain('faults <a workflow run id>');
  });

  it('still prints its usage when run under a different name', () => {
    // This is the case that was red before the fix: silence and exit 0.
    expect(runCopy('gh-read-main.mjs')).toContain('faults <a workflow run id>');
  });

  it('names every read under a different name too, so nothing is quietly dropped', () => {
    const out = runCopy('status.mjs');
    for (const name of Object.keys(READS)) expect(out).toContain(`gh-read.mjs ${name} <`);
  });

  it('the guard compares the module identity, not the filename', () => {
    const src = readFileSync(SOURCE, 'utf8');
    expect(src).toContain('import.meta.url');
    expect(src).not.toContain("endsWith('gh-read.mjs')");
  });
});
