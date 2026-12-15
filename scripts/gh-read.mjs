#!/usr/bin/env node
// gh-read.mjs -- the cheap road to GitHub status, for a session with a context budget.
// =============================================================================
// WHY (DR-1350, 2026-11-05). Two things were wrong at once, and the second one
// is the expensive one.
//
// 1. THE SESSION WAS TOLD IT HAD NO ROAD. The cloud session's own system prompt
//    says, in these words, "You do NOT have access to the `gh` CLI, `hub` CLI,
//    or direct GitHub API access." Measured 2026-11-05: `gh` is installed at
//    /usr/local/bin/gh (2.89.0) and `gh api` over REST works. Only GraphQL is
//    refused, with a message naming the REST route to use instead -- which is
//    why `gh pr checks` fails, and why "no gh" looked true. DR-0108's standing
//    question is the one that was never asked: a stated "can't" is an
//    unverified premise to challenge, not a place to stop.
//
// 2. THE COST WAS NEVER THE ROAD. It is whether the payload is filtered BEFORE
//    it reaches the reader. Measured on PR #2559's head (87d6b6fd9):
//
//      every check run on a commit    101,747 B raw -> 1,368 B with --jq   (74x)
//      the last 4 CI runs of a file    55,701 B raw ->   243 B with --jq  (229x)
//
//    The runs payload is large because each row carries the whole commit
//    message, and this repo's commit messages are long on purpose.
//
// NOT A GUARD, AND THE MEASUREMENT IS WHY. The obvious move was a gate
// forbidding an unfiltered `gh api`. Measured first: of 39 `gh api` calls in
// scripts/ and .github/workflows/, 37 already filter at the source, and the 2
// that do not redirect to a file inside a runner -- where bytes cost disk, not
// context, and a later jq reads them back. Gating those would fire on correct
// work, which spends the same trust as missing a fault (DR-0845). So the
// practice was already right everywhere except in the agent's own hands, and
// what was missing was not enforcement but a default.
//
// WHAT THIS IS. The reads an agent actually needs while driving a PR, each
// with its filter pinned in code so the cheap form is the default rather than
// something every session rediscovers. Read-only: it names no write route.
//
//   node scripts/gh-read.mjs checks <sha>        every check run on a commit
//   node scripts/gh-read.mjs runs <workflow.yml> [n]   recent runs of one workflow
//   node scripts/gh-read.mjs steps <runId>       every job and step of one run
//   node scripts/gh-read.mjs faults <runId>      every FAILURE a step hid
//
// Each prints one line per row, newest-relevant first, and nothing else.
//
// A TOLERATED FAILURE READS AS SUCCESS (DR-1891, measured 2026-12-15). The
// `steps` read above was believed, this session, to say whether a step worked.
// It does not. On deploy run 49553161214 the step "Join the tailnet (repoint
// armed only)" carries `continue-on-error: true`; its own log says
//
//     ##[error]Tailnet join FAILED using the authkey credential
//
// and the jobs API returns, for that same step, the whole truth it has:
//
//     {"conclusion":"success","name":"Join the tailnet (repoint armed only)", ...}
//
// There is no field that distinguishes it -- not on the step, not on the job,
// not on the run. Reading conclusions alone, a session concludes the tailnet
// road works on a day it is dead, which is the FALSE UNKNOWN run backwards:
// a false GREEN, the direction DR-0975 names as more dangerous than an absent
// witness. The truth is in the run's annotations, and only there:
//
//     failure  Process completed with exit code 1.
//     failure  Tailnet join FAILED using the authkey credential...
//
// So `faults` walks run -> check suite -> check runs -> annotations and prints
// every failure-level one, and `steps` now runs it too: the read that lied
// cannot be taken alone any more. When that walk cannot be completed the
// answer is UNPROVABLE and exit 2 -- never silence, which reads as clean
// (DR-1881: an unknown from a stale ledger is not an answer).
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const REPO = 'darrellpoe06/Kingdom-PWA-Node';

// The filters are data, not string-built at the call site, so a test can pin
// them. Each one is the whole reason this file exists: it runs on GitHub's side
// of the wire, so the bytes it drops are never paid for.
export const READS = {
  checks: {
    path: (sha) => `repos/${REPO}/commits/${sha}/check-runs?per_page=100`,
    jq: '.check_runs[] | "\\(.conclusion // .status)\\t\\(.name)"',
    needs: 'a commit SHA',
  },
  runs: {
    path: (wf, n = 5) => `repos/${REPO}/actions/workflows/${wf}/runs?per_page=${n}`,
    jq: '.workflow_runs[] | "\\(.status) \\(.conclusion // "-") \\(.head_sha[0:9]) \\(.head_branch)"',
    needs: 'a workflow file name, e.g. ci.yml',
  },
  steps: {
    path: (runId) => `repos/${REPO}/actions/runs/${runId}/jobs?per_page=100`,
    jq: '.jobs[] | "JOB \\(.conclusion // .status)\\t\\(.name)", (.steps[] | "    \\(.conclusion // .status)\\t\\(.name)")',
    needs: 'a workflow run id',
  },
  // The three hops of the fault walk. Each is a single filtered call, kept in
  // READS so the same test pins its filter as pins the others'.
  suite: {
    path: (runId) => `repos/${REPO}/actions/runs/${runId}`,
    jq: '.check_suite_id // empty',
    needs: 'a workflow run id',
  },
  suiteChecks: {
    path: (suiteId) => `repos/${REPO}/check-suites/${suiteId}/check-runs?per_page=100`,
    jq: '.check_runs[] | "\\(.id)\\t\\(.name)"',
    needs: 'a check suite id',
  },
  annotations: {
    path: (checkRunId) => `repos/${REPO}/check-runs/${checkRunId}/annotations?per_page=100`,
    jq: '.[] | select(.annotation_level == "failure") | .message',
    needs: 'a check run id',
  },
};

// A read is only cheap if the filter actually travels with it. This is the
// property the test pins: every read in READS carries a jq program, and the
// argv it builds passes that program to gh rather than filtering after the
// fact. A read that lost its --jq would still WORK, and would silently cost a
// hundred times more -- the exact shape of a safeguard that fails open.
export function argvFor(kind, ...args) {
  const read = READS[kind];
  if (!read) throw new Error(`gh-read: unknown read "${kind}" (have: ${Object.keys(READS).join(', ')})`);
  if (!args.length || args[0] === undefined || args[0] === '') {
    throw new Error(`gh-read: ${kind} needs ${read.needs}`);
  }
  return ['api', read.path(...args), '--jq', read.jq];
}

export function isFilteredAtSource(argv) {
  return argv.includes('--jq') || argv.includes('--template') || argv.includes('-q');
}

// One place where gh is actually called, so a test can hand the walk a fake
// one and never touch the network. A failure is DATA here, not an exception:
// the walk has to be able to say "I could not prove this".
export function ghRun(argv, exec = execFileSync) {
  try {
    const out = String(exec('gh', argv, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }));
    return { ok: true, out: out.trim(), detail: '' };
  } catch (err) {
    const why = String(err?.stderr || err?.message || err).trim().split('\n')[0];
    return { ok: false, out: '', detail: why || 'gh failed without saying why' };
  }
}

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean);

// Every failure-level annotation on a run, whatever its steps claim.
// state: 'faults' | 'clean' | 'unprovable'. 'clean' means exactly what it
// says -- no failure annotation on any of this run's check runs -- and never
// stands in for a walk that could not be completed.
export function faultsFor(runId, { run = ghRun } = {}) {
  const no = (detail) => ({ state: 'unprovable', faults: [], detail });
  if (runId === undefined || runId === '') throw new Error('gh-read: faults needs a workflow run id');

  const suite = run(argvFor('suite', runId));
  if (!suite.ok) return no(`could not read run ${runId} (${suite.detail})`);
  if (!suite.out) return no(`run ${runId} named no check suite, so its annotations cannot be reached`);

  const checks = run(argvFor('suiteChecks', suite.out));
  if (!checks.ok) return no(`could not list check suite ${suite.out}'s check runs (${checks.detail})`);
  const rows = lines(checks.out);
  if (!rows.length) return no(`check suite ${suite.out} listed no check runs, which cannot be right for a run that exists`);

  const faults = [];
  for (const row of rows) {
    const [id, ...rest] = row.split('\t');
    const name = rest.join(' ') || id;
    const ann = run(argvFor('annotations', id));
    if (!ann.ok) return no(`could not read check run ${id}'s annotations (${ann.detail})`);
    for (const message of lines(ann.out)) faults.push({ check: name, message });
  }

  if (!faults.length) {
    return { state: 'clean', faults, detail: `no failure annotation on any of this run's ${rows.length} check run(s)` };
  }
  return {
    state: 'faults',
    faults,
    detail: `${faults.length} failure annotation(s) on a run whose steps may every one read success`,
  };
}

export function faultLines(found) {
  if (found.state === 'unprovable') return [`FAULT-READ UNPROVABLE: ${found.detail}`];
  if (found.state === 'clean') return [`FAULTS none -- ${found.detail}`];
  return found.faults.map((f) => `FAULT\t${f.check}\t${f.message.split('\n')[0]}`);
}

export function main(argv, { run = ghRun, write = (s) => process.stdout.write(s) } = {}) {
  const [kind, ...rest] = argv;
  if (!kind || kind === '--help' || kind === '-h') {
    for (const [name, read] of Object.entries(READS)) {
      write(`node scripts/gh-read.mjs ${name} <${read.needs}>\n`);
    }
    write('node scripts/gh-read.mjs faults <a workflow run id>\n');
    return 0;
  }

  // The read that lied cannot be taken alone (DR-1891): a step's conclusion
  // says nothing about a tolerated failure, so `steps` carries the walk too.
  if (kind === 'faults' || kind === 'steps') {
    if (kind === 'steps') {
      const got = run(argvFor('steps', ...rest));
      if (!got.ok) throw new Error(`gh-read: could not read run ${rest[0]}'s jobs (${got.detail})`);
      write(got.out ? `${got.out}\n` : '');
    }
    const found = faultsFor(rest[0], { run });
    write(`${faultLines(found).join('\n')}\n`);
    return found.state === 'unprovable' ? 2 : 0;
  }

  const got = run(argvFor(kind, ...rest));
  if (!got.ok) throw new Error(`gh-read: ${kind} failed (${got.detail})`);
  write(got.out ? `${got.out}\n` : '');
  return 0;
}

// A RENAMED INSTRUMENT SAID NOTHING AND EXITED 0 (measured 2026-12-15, same day
// as DR-1891, caught on DR-1891's own first live use). The guard used to test
// whether argv[1] ENDED WITH this file's own basename. A copy of this very file
// saved under any other name -- a scratch copy pulled out of a commit to run it
// against a live run, which is exactly how an agent checks a build -- loaded,
// matched nothing, ran no main(), printed NOTHING and exited 0. Silence plus a
// zero is indistinguishable from "walked the run, found no faults." That is the
// DR-0975 shape the day's whole DR was about: a saturated witness is more
// dangerous than an absent one, because an absent one does not answer CLEAN.
// Measured that morning: the deploy run for #3133 carried two real failure
// annotations; the renamed copy reported none; the same code under its own name
// reported both. The identity test is the file, not its filename.
const entry = process.argv[1];
const invokedDirectly = Boolean(entry) && pathToFileURL(resolve(entry)).href === import.meta.url;
if (invokedDirectly) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
  }
}
