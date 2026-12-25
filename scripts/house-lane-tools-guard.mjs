#!/usr/bin/env node
// =============================================================================
// house-lane-tools-guard -- a lane that runs in the house may not call a tool
// the house does not have (DR-1916)
// =============================================================================
// MEASURED 2026-12-15, run 49647194311, the first run of inbox-lessons-waiting
// on a house runner:
//
//   /volume1/PoeTech/house-runner/3/_work/_temp/....sh: line 42: gh: command not found
//
// and the step still reported SUCCESS, because its three calls are tolerated
// (`|| num=""`, `|| echo "::warning::..."`). The lane kept naming its rows --
// the thing it was moved for -- while the rolling run log silently stopped.
// That log is what makes SILENCE on it mean "the witness did not run" rather
// than "nothing waits" (DR-0125, DR-1186), so losing it quietly is worse than
// a red run. It is DR-1891's shape in a lane moved two hours after DR-1891
// shipped, and DR-1912's shape too: a green step describing work it did not do.
//
// WHY A GUARD AND NOT A README LINE. DR-1904 opened the house road and 38
// workflows are queued to move onto it one at a time. MEASURED on the same
// day: 30 of them call `gh`. Every one would move green and lose a witness
// exactly this way. A ratchet is cheaper than finding out 30 times.
//
// The fix in a lane: go through the one join door, which brings `gh` into the
// house (DR-2333), before the first call. A lane that does not join uses the
// REST API over `curl`, which is what inbox-lessons-waiting.yml does.
//
// Pure: reads .github/workflows, no network, no writes.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, '.github', 'workflows');

// Tools a GitHub-hosted runner has and a house runner does not. Measured, not
// assumed: `gh` is the one proven absent on run 49647194311. Add a tool here
// only with a run id that shows it missing.
export const ABSENT_IN_THE_HOUSE = [
  { tool: 'gh', pattern: /(^|[\s|(&;`"'])gh\s+(api|issue|pr|release|run|workflow|auth|repo|search|label)\b/, proof: 'run 49647194311' },
  { tool: 'node', pattern: /(^|[\s|(&;`"'])node\s+(-|scripts\/|\.\/)/, proof: 'run 51691648563', setup: /uses:\s*actions\/setup-node@/ },
];

// PER JOB, NOT PER FILE. The first version of this guard asked whether the
// FILE mentioned a house runner and whether the FILE called `gh`, and reported
// house-runner-arm.yml -- whose gh calls are in its two ubuntu-latest jobs,
// while its house jobs call nothing. That is DR-1912 inside the guard written
// to catch DR-1912: judging the describer instead of the thing judged. So the
// file is split into its jobs and each is asked on its own.

/** Split a workflow into [{name, text}] for each top-level job. */
export function jobsOf(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (start < 0) return [];
  const out = [];
  let current = null;
  for (const line of lines.slice(start + 1)) {
    // A job key is indented exactly two spaces: "  build:" / "  prove:".
    const header = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (header) {
      if (current) out.push(current);
      current = { name: header[1], text: '' };
      continue;
    }
    // Anything back at column 0 has left the jobs block.
    if (current && /^\S/.test(line)) {
      out.push(current);
      current = null;
      continue;
    }
    if (current) current.text += line + '\n';
  }
  if (current) out.push(current);
  return out;
}

/** Does this ONE job run on a house runner? */
export function runsInTheHouse(jobText) {
  return /^\s*runs-on:\s*(house|\[\s*house\s*\]|\[\s*self-hosted\s*,\s*house\s*\])\s*$/m.test(jobText);
}

/** The text of each repository script a line runs: a tool called one file away is still called (run 51693030596). */
function scriptsOf(line) {
  return [...line.matchAll(/\bbash\s+((?:scripts|infra)\/[\w./-]+\.sh)/g)].map((m) => join(ROOT, m[1])).filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8'));
}

/** The absent tools this ONE job calls, ignoring comment lines. */
export function absentToolsCalled(jobText) {
  // Everything above the join door, or the whole job when it has none: below it, the tool is there.
  // Node is also there below its own setup step.
  const lines = jobText.split('\n');
  const code = (line) => !/^\s*#/.test(line);
  const door = /^\s*(- )?uses:\s*\.\/\.github\/actions\/join-tailnet\s*(#.*)?$/;
  return ABSENT_IN_THE_HOUSE.filter(({ pattern, setup }) => {
    const from = lines.findIndex((line) => code(line) && (door.test(line) || (setup && setup.test(line))));
    return (from < 0 ? lines : lines.slice(0, from)).some((line) => code(line) && (pattern.test(line) || scriptsOf(line).some((t) => t.split('\n').some((l) => code(l) && pattern.test(l)))));
  }).map(({ tool, proof }) => ({ tool, proof }));
}

export function scan(dir = DIR) {
  const findings = [];
  let inHouse = 0;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))) {
    const text = readFileSync(join(dir, file), 'utf8');
    for (const job of jobsOf(text)) {
      if (!runsInTheHouse(job.text)) continue;
      inHouse += 1;
      if (/^\s*sparse-checkout:/m.test(job.text)) {
        findings.push(
          `${file} job \`${job.name}\` runs in the house and checks out only part of the code. The folder is kept between jobs, ` +
            'so the next lane finds files missing (run 51677219572). Check out all of it.'
        );
      }
      for (const { tool, proof } of absentToolsCalled(job.text)) {
        findings.push(
          `${file} job \`${job.name}\` runs in the house and calls \`${tool}\`, which the house runners do not have (${proof}). ` +
            'Use the REST API over curl with GITHUB_TOKEN; it works on both runner kinds. ' +
            'A tolerated call here stays GREEN while its witness goes silent (DR-1891, DR-1912).'
        );
      }
    }
  }
  return { inHouse, findings };
}

// Identity, not filename (DR-1912 clause 3): a copy of this file under
// another name must still run, not load silently and exit 0.
const entry = process.argv[1];
if (entry && pathToFileURL(resolve(entry)).href === import.meta.url) {
  const { inHouse, findings } = scan();
  if (findings.length) {
    process.stdout.write(`✗ house-lane-tools-guard: ${findings.length} finding(s):\n`);
    for (const f of findings) process.stdout.write(`\n  - ${f}\n`);
    process.exit(1);
  }
  process.stdout.write(`✓ house-lane-tools-guard: ${inHouse} lane(s) run in the house; none calls a tool the house lacks.\n`);
}
