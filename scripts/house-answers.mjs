#!/usr/bin/env node
// house-answers — somebody outside asks whether the house still picks up its work (DR-2333).
// The checks that watch the NAS run on runners in the house. If the house goes dark they do not
// fail, they wait, and a waiting check says nothing. This runs on a hosted runner, reads the
// lane's own record, and opens one issue when the house has picked up nothing for 45 minutes
// while work waited that long. It closes the issue when the house answers.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { jobsOf, runsInTheHouse } from './house-lane-tools-guard.mjs';

export const SILENT_MINUTES = 45;
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.github', 'workflows');

/** The workflows every job of which runs in the house, so a queued run means the house has not come. */
export const houseWorkflows = (dir = DIR) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.yml'))
    .filter((f) => {
      const jobs = jobsOf(readFileSync(join(dir, f), 'utf8'));
      return jobs.length > 0 && jobs.every((j) => runsInTheHouse(j.text));
    });

/** Pure. runs: [{file, status, created_at, updated_at}] of house workflows, any age. */
export function houseVerdict(runs, now = Date.now()) {
  const mins = (t) => (now - Date.parse(t)) / 60000;
  const waiting = runs.filter((r) => r.status === 'queued' && mins(r.created_at) >= SILENT_MINUTES);
  const answered = runs.filter((r) => ['completed', 'in_progress'].includes(r.status)).map((r) => mins(r.updated_at));
  const last = answered.length ? Math.min(...answered) : null;
  const silent = waiting.length > 0 && (last === null || last >= SILENT_MINUTES);
  return { silent, waiting: waiting.length, lastAnswerMinutes: last === null ? null : Math.round(last) };
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY;
  const api = async (path, init = {}) => {
    const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      ...init,
      headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`${path.split('?')[0]} answered ${r.status}`);
    return r.json();
  };
  const files = new Set(houseWorkflows());
  const fileOf = (r) =>
    String(r.path || '')
      .split('/')
      .pop()
      .split('@')[0];
  const [queued, recent] = await Promise.all([api('actions/runs?status=queued&per_page=100'), api('actions/runs?per_page=100')]);
  let runs = [...queued.workflow_runs, ...recent.workflow_runs].filter((r) => files.has(fileOf(r)));
  // The newest hundred can hold no house run at all; ask one lane that runs often before calling it silent.
  if (houseVerdict(runs).silent) runs = [...runs, ...(await api('actions/workflows/loops-health.yml/runs?per_page=5')).workflow_runs];
  const v = houseVerdict(runs);
  const [open] = await api('issues?state=open&labels=house-silent&per_page=1');
  const said = v.lastAnswerMinutes === null ? 'no answer on record' : `last answer ${v.lastAnswerMinutes} minutes ago`;
  if (v.silent && !open) {
    await api('issues', {
      method: 'POST',
      body: JSON.stringify({
        title: 'The house is not answering its work',
        labels: ['incident', 'house-silent'],
        body: `${v.waiting} check(s) have waited over ${SILENT_MINUTES} minutes for a runner in the house; ${said}. While this holds, every NAS check is unknown, not well. Look first: is the NAS on, and are the house runners up (infra/house-runner).`,
      }),
    });
  } else if (!v.silent && open && v.lastAnswerMinutes !== null && v.lastAnswerMinutes < SILENT_MINUTES) {
    await api(`issues/${open.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });
  }
  process.stdout.write(`house: ${v.silent ? 'SILENT' : 'answering'}; ${v.waiting} waiting too long; ${said}\n`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((e) => {
    process.stdout.write(`::error::house-answers could not read the lane: ${e.message}. Unknown, not well.\n`);
    process.exit(1);
  });
}
