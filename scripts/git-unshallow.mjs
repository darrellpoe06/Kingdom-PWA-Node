// =============================================================================
// git-unshallow — a shallow clone is a condition to FIX, not a message to print
// (DR-1756).
//
// A cloud session's checkout arrives shallow and `.git/shallow` comes back, so
// a guard that only *reports* the condition hands the same `git fetch
// --unshallow` to a human every session. `derive-lesson-dates --check` refused
// four separate sessions that way on 2026-11-24..30, each answered by the same
// hand-run command. This does once, in code, what was being re-read and
// re-obeyed by hand — the shape format-guard already uses for its own base
// (DR-1350: the guard fetches what it needs instead of telling you to).
//
// Tolerant by design: no network, no `origin`, or an already-complete clone all
// answer through the final check rather than throwing. The caller still decides
// what to do when the history is genuinely out of reach.
// =============================================================================
import { execFileSync } from 'node:child_process';

const FETCH_TIMEOUT_MS = 900_000;

export function isShallow(cwd) {
  try {
    return (
      execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'], // a non-repo is answered, not printed
      }).trim() === 'true'
    );
  } catch {
    return false; // not a repo at all: not this helper's problem to report
  }
}

/**
 * Deepen `cwd` to full history if it is shallow.
 * @returns {boolean} whether full history is reachable NOW — the only claim
 *   worth making, since the fetch itself may legitimately fail.
 */
export function unshallow(cwd, { quiet = true } = {}) {
  if (!isShallow(cwd)) return true;
  try {
    execFileSync('git', ['fetch', '--no-tags', '--unshallow', 'origin'], {
      cwd,
      stdio: quiet ? 'ignore' : 'inherit',
      timeout: FETCH_TIMEOUT_MS,
    });
  } catch {
    /* answered by the check below, never by the attempt */
  }
  return !isShallow(cwd);
}
