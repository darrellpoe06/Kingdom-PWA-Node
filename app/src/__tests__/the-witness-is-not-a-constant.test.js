// =============================================================================
// The witness is not a constant (DR-0975)
// =============================================================================
// MEASURED on the instrument itself, 2026-10-12:
//
//   last green site-health run ... 37952054170, 2026-10-09T15:28:55Z
//   every run since ............. 22 consecutive FAILURES, ~65 hours
//   incident issue #2057 ........ 29 comments, all one cause
//
// A witness whose output has not changed in two and a half days cannot report
// a new fault. The case that matters most here is the one the old code could
// not express at all: A NEW FAULT ARRIVING DURING THE KNOWN OUTAGE. It used to
// append a clause to the same string inside an already-red run — same
// conclusion, same title, comment #30 on an unreadable issue.
//
// The reason strings below are the REAL ones, copied from run 38222589060's
// own `REASONS` env and from issue #2057's body, not paraphrases.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import {
  classifyReasons,
  shouldWriteLedger,
  carveIsLive,
  oneLine,
  KNOWN_OUTAGES,
  KNOWN_MARKER,
} from '../../../scripts/site-health-verdict.mjs';

// Verbatim from run 38222589060, 2026-10-12T08:17:08Z, the REASONS env line.
const REAL_PAGES_REASON =
  "NO PAGES FUNCTION IS RUNNING — GET poetech.us/automation-status answered with 'text/html; charset=utf-8', the SPA shell, instead of its Function's JSON. When this is true EVERY NAS-backed road is dark at once: /sb sign-in, /n8n, /cams, /taxes, /openers, /llm, /reviews, /voice, /nas-photos, /ways, /scribe. Measured 2026-10-09 while a deploy logged 'Uploading Functions bundle' and '_routes.json' and the Functions still never ran, on the custom domain, on poetech-app.pages.dev AND on the per-deployment host — so it is Cloudflare-side and no code change reaches it";

// Verbatim from issue #2057's opening body, 2026-10-09T15:46:45Z.
const REAL_SIGNIN_REASON =
  "SIGN-IN IS DOWN — a POST to the app's own auth road (poetech.us/sb/auth/v1/token) returned an EMPTY BODY twice. The browser calls .json() on that and fails with 'Unexpected end of JSON input', so nobody can sign in by email link or by phone PIN. Note that GET /sb/auth/v1/health can still answer 200 while this is broken: a GET is not a sign-in";

// Inside the carve-out window for #2057 (since 2026-10-09, until 2026-10-26).
const DURING = '2026-10-12T08:17:08Z';

describe('the known outage is recognised, and still fails', () => {
  it('reads the REAL reason as KNOWN, naming the issue and the day', () => {
    const r = classifyReasons(REAL_PAGES_REASON, { now: DURING });
    expect(r.verdict).toBe('KNOWN');
    expect(r.anyNew).toBe(false);
    expect(r.knownIds).toEqual(['cf-pages-functions']);
    expect(r.days, '2026-10-09 to 2026-10-12 is day 2').toBe(2);
    expect(r.runName).toMatch(/#2057/);
    expect(r.runName).toMatch(/day 2/);
  });

  it('NEVER reports a broken site as healthy — KNOWN is still broken', () => {
    const r = classifyReasons(REAL_PAGES_REASON, { now: DURING });
    expect(r.broken, 'a known outage that read as not-broken would be the DR-0973 decision-4 violation').toBe(true);
    expect(r.verdict).not.toBe('UP');
  });

  it('says what it is and that nothing here reaches it', () => {
    const r = classifyReasons(REAL_PAGES_REASON, { now: DURING });
    expect(r.headline).toMatch(/nothing new/i);
    expect(r.headline).toMatch(/Cloudflare-side/);
    expect(r.headline).toMatch(/#2057/);
  });
});

describe('PROVEN-TO-CATCH: a new fault during the known outage', () => {
  it('a NEW reason alongside the known one reads NEW, not known', () => {
    const both = `${REAL_PAGES_REASON}; ${REAL_SIGNIN_REASON}`;
    const r = classifyReasons(both, { now: DURING });
    expect(r.verdict, 'THE CASE THE OLD CODE COULD NOT EXPRESS: a family locked out while #2057 ran would have looked identical to #2057 alone').toBe('NEW');
    expect(r.anyNew).toBe(true);
    expect(r.newPieces).toHaveLength(1);
    expect(r.newPieces[0]).toMatch(/SIGN-IN IS DOWN/);
    expect(r.knownIds, 'the known one is still acknowledged, not forgotten').toEqual(['cf-pages-functions']);
  });

  it('the run name puts NEW FAULT first, because that is all the Actions list shows', () => {
    const r = classifyReasons(`${REAL_PAGES_REASON}; ${REAL_SIGNIN_REASON}`, { now: DURING });
    expect(r.runName.startsWith('NEW FAULT'), `run name was: ${r.runName}`).toBe(true);
    expect(r.runName).toMatch(/known outage/);
  });

  it('SIGN-IN is deliberately NOT carved — a family locked out is always news', () => {
    const r = classifyReasons(REAL_SIGNIN_REASON, { now: DURING });
    expect(r.verdict).toBe('NEW');
    expect(
      KNOWN_OUTAGES.some((k) => /SIGN-IN/i.test(k.signature)),
      'carving sign-in would hide the worst fault this app has',
    ).toBe(false);
  });

  it('an unrecognised reason reads NEW — unknown is not pass', () => {
    const r = classifyReasons('root returned HTTP 503', { now: DURING });
    expect(r.verdict).toBe('NEW');
    expect(r.newPieces).toEqual(['root returned HTTP 503']);
    expect(r.days, 'no known hit, so no day count to report').toBe(null);
  });
});

describe('the carve-out expires, and expiry makes it LOUDER', () => {
  it('past `until`, the same known reason reads NEW again', () => {
    const r = classifyReasons(REAL_PAGES_REASON, { now: '2026-10-27T00:00:01Z' });
    expect(r.verdict, 'an expired carve-out must restore the loud behaviour, never extend itself').toBe('NEW');
    expect(r.knownIds).toEqual([]);
  });

  it('`until` is inclusive to the end of its own day', () => {
    expect(carveIsLive(KNOWN_OUTAGES[0], '2026-10-26T23:59:00Z')).toBe(true);
    expect(carveIsLive(KNOWN_OUTAGES[0], '2026-10-27T00:00:01Z')).toBe(false);
  });

  it('an entry with a missing or unparseable `until` is treated as expired', () => {
    expect(carveIsLive({ until: undefined }, DURING)).toBe(false);
    expect(carveIsLive({ until: 'soon' }, DURING)).toBe(false);
  });

  it('every shipped entry carries the four things that make it auditable', () => {
    for (const k of KNOWN_OUTAGES) {
      expect(k.signature, 'a carve-out with no signature matches everything').toBeTruthy();
      expect(k.issue, 'a carve-out with no issue has no evidence behind it').toBeTruthy();
      expect(Number.isFinite(Date.parse(k.since)), `since unparseable: ${k.since}`).toBe(true);
      expect(Number.isFinite(Date.parse(`${k.until}T00:00:00Z`)), `until unparseable: ${k.until}`).toBe(true);
      expect(Date.parse(`${k.until}T00:00:00Z`) > Date.parse(k.since), 'until must be after since').toBe(true);
    }
  });
});

describe('a bad parse makes it louder, never quieter', () => {
  it("THE REAL REASON CONTAINS AN EMBEDDED '; ' — the first version of this code split on it and broke", () => {
    // 'text/html; charset=utf-8' sits inside the one reason the carve-out
    // exists for. A '; ' split cut it in half, left the second half matching
    // nothing, and read NEW on every run. This case is why the fixture is the
    // verbatim string: a tidy paraphrase would have passed and shipped broken.
    expect(REAL_PAGES_REASON).toContain('; charset=utf-8');
    const r = classifyReasons(REAL_PAGES_REASON, { now: DURING });
    expect(r.verdict, 'the embedded semicolon must not defeat the carve-out').toBe('KNOWN');
    expect(r.newPieces).toEqual([]);
  });

  it('an unrecognised reason carrying its own semicolon still reads NEW', () => {
    const messy = 'app shell 200 but no #root mount (body starts: <!doctype html>; charset=utf-8)';
    const r = classifyReasons(messy, { now: DURING });
    expect(r.verdict).toBe('NEW');
    expect(r.newPieces.length).toBeGreaterThanOrEqual(1);
  });

  it('PROVEN-TO-CATCH: the head WITHOUT its tail is not carved — a re-worded add_fail goes loud', () => {
    // Excision needs both ends. If somebody re-words the end of that add_fail,
    // the carve-out stops working and the witness starts shouting again, which
    // is the only safe direction for a change nobody remembered to make here.
    const reworded = REAL_PAGES_REASON.replace('and no code change reaches it', 'and nothing here fixes it');
    const r = classifyReasons(reworded, { now: DURING });
    expect(r.verdict).toBe('NEW');
    expect(r.knownIds).toEqual([]);
  });

  it('a passing mention of the phrase is not carved either, for the same reason', () => {
    const r = classifyReasons('something else entirely mentioning NO PAGES FUNCTION IS RUNNING', { now: DURING });
    expect(r.verdict).toBe('NEW');
  });

  it('an empty reasons string is UP, and nothing claims a day count', () => {
    for (const empty of ['', '   ', null, undefined]) {
      const r = classifyReasons(empty, { now: DURING });
      expect(r.verdict).toBe('UP');
      expect(r.broken).toBe(false);
      expect(r.days).toBe(null);
    }
  });
});

describe('a reason carrying page bytes cannot corrupt $GITHUB_OUTPUT', () => {
  // Step 4 of the probe interpolates served page BODY BYTES into its reason
  // ("body starts: $(head -c 120 ...)"), so a reason really can contain
  // newlines — and a newline in a key=value file is both corruption and the
  // shape an injected `verdict=UP` line would take.
  const NASTY = 'app shell 200 but no #root mount (body starts: <!doctype html>\nverdict=UP\n<html lang="en">)';

  it('PROVEN-TO-CATCH: newlines are flattened, so no second key can be injected', () => {
    const flat = oneLine(NASTY);
    expect(flat).not.toMatch(/[\r\n]/);
    expect(flat.split('\n')).toHaveLength(1);
    expect(flat).toContain('verdict=UP'); // present as TEXT, not as a line
  });

  it('and such a reason still reads NEW, newlines and all', () => {
    const r = classifyReasons(NASTY, { now: DURING });
    expect(r.verdict).toBe('NEW');
    expect(oneLine(r.headline)).not.toMatch(/[\r\n]/);
  });

  it('oneLine is total — null, undefined and numbers all come back as one line', () => {
    expect(oneLine(null)).toBe('');
    expect(oneLine(undefined)).toBe('');
    expect(oneLine(2)).toBe('2');
    expect(oneLine('  padded\r\n ')).toBe('padded');
  });
});

describe('the ledger stays readable', () => {
  it('a NEW fault is always written, however recently anything else was', () => {
    const d = shouldWriteLedger({ anyNew: true, lastKnownAt: DURING, now: DURING });
    expect(d.write).toBe(true);
  });

  it('PROVEN-TO-CATCH: a known-only run within the day is NOT written', () => {
    // This is the 29-comments-in-65-hours behaviour. Each run wrote one.
    const d = shouldWriteLedger({ anyNew: false, lastKnownAt: '2026-10-12T02:18:52Z', now: DURING });
    expect(d.write, 'six hours after the last identical note, writing again is how a ledger stops being read').toBe(false);
    expect(d.why).toMatch(/nothing is new/);
  });

  it('a known-only run writes once the day has passed, so the record still shows duration', () => {
    const d = shouldWriteLedger({ anyNew: false, lastKnownAt: '2026-10-11T08:00:00Z', now: DURING });
    expect(d.write).toBe(true);
    expect(d.why).toMatch(/24h|2[4-9]h|\d\dh/);
  });

  it('nothing on record yet always writes', () => {
    expect(shouldWriteLedger({ anyNew: false, lastKnownAt: null, now: DURING }).write).toBe(true);
  });

  it('an undateable last note writes — unknown is not pass', () => {
    expect(shouldWriteLedger({ anyNew: false, lastKnownAt: 'who knows', now: DURING }).write).toBe(true);
  });

});

// Verbatim from run 39551336752, 2026-10-21T05:45:56Z, the REASONS env line:
// the one reason the probe has reported since #2285 taught it to look for the
// Worker (DR-1124). Not a paraphrase, for the reason note 3 of the script
// gives: the text carries 'text/html; charset=utf-8', and a split on '; '
// would cut it in half.
const REAL_WORKER_REASON =
  "THE WORKER ROADS ARE DARK TOO — GET poetech.us/edge/whoami answered 200 with 'text/html; charset=utf-8' instead of the JSON 401 edge.js returns to any unauthenticated caller. This is a DIFFERENT layer from the Pages Functions above: /edge/* is the poetech-roads Worker on a zone route, and it is the only road the Edge Guard and the Admin visitor count ride. If the Function probe above is failing too, the outage is wider than Pages and the wrangler zone route or the Worker's own deploy is the place to look";

// The four runs that each wrote "A FAULT NOT ALREADY ON RECORD" for this same
// unchanged reading, 2026-10-20/21 (issue #2057, comments 6303066583,
// 6303818861, 6305786987, 6309027619).
const FOUR_RUNS = ['2026-10-20T22:20:24Z', '2026-10-20T23:08:55Z', '2026-10-21T01:32:07Z', '2026-10-21T05:45:56Z'];

describe('the Worker roads are on the record too (DR-1158)', () => {
  it('reads the REAL Worker-roads reason as KNOWN, naming #2057, the day and the hand that fixes it', () => {
    const r = classifyReasons(REAL_WORKER_REASON, { now: FOUR_RUNS[3] });
    expect(r.verdict).toBe('KNOWN');
    expect(r.broken, 'still a failing run — the Worker really is dark').toBe(true);
    expect(r.knownIds).toEqual(['cf-roads-worker']);
    expect(r.days, '2026-10-20T22:20 to 2026-10-21T05:45 is day 0').toBe(0);
    expect(r.headline).toMatch(/#2057/);
    expect(r.headline).toMatch(/Workers Scripts:Edit/);
    expect(r.headline).toMatch(/zero zones/);
  });

  it('PROVEN-TO-CATCH: without the entry the same reading is NEW on every run — four notes in eight hours', () => {
    const without = KNOWN_OUTAGES.filter((k) => k.id !== 'cf-roads-worker');
    let notes = 0;
    for (const now of FOUR_RUNS) {
      const r = classifyReasons(REAL_WORKER_REASON, { now, known: without });
      expect(r.verdict).toBe('NEW');
      if (shouldWriteLedger({ anyNew: r.anyNew, lastKnownAt: null, now }).write) notes += 1;
    }
    expect(notes, 'the shape DR-0975 was written to end').toBe(4);
  });

  it('with the entry, the second, third and fourth runs of the night are not written', () => {
    let last = null;
    let notes = 0;
    for (const now of FOUR_RUNS) {
      const r = classifyReasons(REAL_WORKER_REASON, { now });
      const d = shouldWriteLedger({ anyNew: r.anyNew, lastKnownAt: last, now });
      if (d.write) { notes += 1; last = now; }
    }
    expect(notes, 'one note for the night, then silence until a day has passed').toBe(1);
  });

  it('both known outages at once read KNOWN, both acknowledged, the day counted from the older', () => {
    const r = classifyReasons(`${REAL_PAGES_REASON}; ${REAL_WORKER_REASON}`, { now: FOUR_RUNS[3] });
    expect(r.verdict).toBe('KNOWN');
    expect(r.knownIds.sort()).toEqual(['cf-pages-functions', 'cf-roads-worker']);
    expect(r.days, 'counted from 2026-10-09, the older of the two').toBe(11);
  });

  it('SIGN-IN arriving beside the known Worker outage is still NEW — the carve is one signature', () => {
    const r = classifyReasons(`${REAL_WORKER_REASON}; ${REAL_SIGNIN_REASON}`, { now: FOUR_RUNS[3] });
    expect(r.verdict).toBe('NEW');
    expect(r.newPieces).toHaveLength(1);
    expect(r.newPieces[0]).toMatch(/SIGN-IN IS DOWN/);
    expect(r.knownIds).toEqual(['cf-roads-worker']);
  });

  // THE DATE IS READ OFF THE RECORD THAT GOVERNS IT (2026-10-29, DR-1291).
  //
  // This case used to pin the literal '2026-10-28' and call it "the date the
  // token is re-reviewed". It was not. The carve was sized on 2026-10-20 to "a
  // week for the token to land"; the NEXT DAY DR-1180 decided the token is
  // asked for once and then the system stops asking, and set its own re-review
  // at 2026-11-18. The entry kept the dead premise's date, expired three weeks
  // early, and produced the exact four-notes-in-eight-hours shape the case
  // above exists to prevent — this time with a priority-5 phone alarm on each.
  //
  // So the date is no longer a literal in two places. It is asserted EQUAL to
  // DR-1180's own re-review, read from the record on disk, which is the only
  // way these two stop drifting.
  it("the entry dies on DR-1180's own re-review date, read from the record, not a literal", () => {
    const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
    const dr = readFileSync(
      join(REPO_ROOT, 'docs/decisions/DR-1180-the-second-door-is-optional-while-the-first-is-open.md'),
      'utf8',
    );
    const governing = (dr.match(/re-review:\s*(\d{4}-\d{2}-\d{2})/) || [])[1];
    expect(governing, 'DR-1180 must carry a re-review date for this entry to track').toBeTruthy();
    const entry = KNOWN_OUTAGES.find((k) => k.id === 'cf-roads-worker');
    expect(
      entry.until,
      `the carve-out must expire with the decision that governs it (DR-1180: ${governing}), not on a date of its own`,
    ).toBe(governing);
  });

  it('it is still a real cliff: live to the end of its last day, loud the moment after', () => {
    const entry = KNOWN_OUTAGES.find((k) => k.id === 'cf-roads-worker');
    expect(classifyReasons(REAL_WORKER_REASON, { now: `${entry.until}T23:59:00Z` }).verdict).toBe('KNOWN');
    const r = classifyReasons(REAL_WORKER_REASON, { now: '2026-11-19T00:00:01Z' });
    expect(r.verdict).toBe('NEW');
    expect(r.knownIds).toEqual([]);
  });

  // THE EXPIRY THAT ACTUALLY HAPPENED. Four site-health runs on 2026-10-29
  // (01:17, 01:28, 01:50, 02:58) each read NEW on this unchanged seven-day-old
  // reading and each rang the phone at priority 5. Pinned against the OLD date
  // so the cost of the premature cliff stays measurable, not recalled.
  it('PROVEN-TO-CATCH: with the old 2026-10-28 date, 2026-10-29 reads NEW and writes on every run', () => {
    const stale = KNOWN_OUTAGES.map((k) => (k.id === 'cf-roads-worker' ? { ...k, until: '2026-10-28' } : k));
    const FOUR = ['2026-10-29T01:17:00Z', '2026-10-29T01:28:30Z', '2026-10-29T01:50:53Z', '2026-10-29T02:58:44Z'];
    let notes = 0;
    let last = null;
    for (const now of FOUR) {
      const r = classifyReasons(REAL_WORKER_REASON, { now, known: stale });
      expect(r.verdict).toBe('NEW');
      const d = shouldWriteLedger({ anyNew: r.anyNew, lastKnownAt: last, now });
      if (d.write) { notes += 1; last = now; }
    }
    expect(notes, 'a NEW fault is never throttled — four writes, four alarms').toBe(4);

    // And with the date it has now, the same four runs are one note at most.
    let kept = 0;
    last = null;
    for (const now of FOUR) {
      const r = classifyReasons(REAL_WORKER_REASON, { now });
      expect(r.verdict).toBe('KNOWN');
      const d = shouldWriteLedger({ anyNew: r.anyNew, lastKnownAt: last, now });
      if (d.write) { kept += 1; last = now; }
    }
    expect(kept, 'one note, then silence until a day has passed').toBe(1);
  });

  it('the head and tail are the words the workflow really writes, so a re-wording goes loud', () => {
    const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
    const wf = readFileSync(join(REPO_ROOT, '.github/workflows/site-health.yml'), 'utf8');
    const entry = KNOWN_OUTAGES.find((k) => k.id === 'cf-roads-worker');
    expect(wf).toContain(`add_fail "${entry.signature}`);
    expect(wf).toContain(`${entry.tail}"`);
  });
});

// SOURCE PINS. The classifier is pure and testable; the behaviour that keeps
// the witness honest lives in the workflow, so these read the real file.
// Without them the whole change could be reverted a line at a time and this
// suite would stay green (P44: a green check that never checked is not a check).
describe('source pins — the workflow still does what this record claims', () => {
  const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const wf = readFileSync(join(REPO_ROOT, '.github/workflows/site-health.yml'), 'utf8');

  it('A FAILING RUN STILL FAILS — the throttle never turns red into green', () => {
    expect(wf, 'the `exit 1` that makes a broken site a failing run must survive').toContain(
      'exit 1 # a failing probe is a failing run',
    );
  });

  it('the run log is written on EVERY run, with no throttle', () => {
    // DR-0514's contract: silence on the run log means the witness did not
    // run. Throttling that log would destroy it. Only the incident ledger and
    // the bell are throttled, and only for an unchanged observation.
    const logStep = wf.slice(wf.indexOf('Record the run (rolling log, pass or fail)'));
    const upToNext = logStep.slice(0, logStep.indexOf('Record the incident'));
    expect(upToNext).not.toMatch(/WRITE_LEDGER/);
    expect(upToNext).toMatch(/if: always\(\)/);
  });

  it('the marker the workflow writes is the marker it looks for, and both are this constant', () => {
    const inner = KNOWN_MARKER.replace('<!-- ', '').replace(' -->', '');
    expect(wf, 'the note must carry the marker').toContain(KNOWN_MARKER);
    expect(wf, 'the lookup must grep for the same text').toContain(`contains("${inner}")`);
  });

  it('the verdict is computed BEFORE the ledger and the bell can read it', () => {
    expect(wf.indexOf('id: verdict')).toBeGreaterThan(-1);
    expect(wf.indexOf('id: verdict')).toBeLessThan(wf.indexOf('Record the incident'));
    expect(wf.indexOf('id: verdict')).toBeLessThan(wf.indexOf('Record the run (rolling log'));
  });

  it('a crashed probe is given a reason that matches no carve-out, so it reads NEW', () => {
    expect(wf).toContain('REASONS="the probe crashed before reporting"');
    expect(classifyReasons('the probe crashed before reporting', { now: DURING }).verdict).toBe('NEW');
  });

  it('the verdict job exists only to put the label where a run name cannot go', () => {
    expect(wf).toMatch(/name: \$\{\{ needs\.probe\.outputs\.verdict_label/);
    expect(wf).toContain('verdict_label: ${{ steps.verdict.outputs.run_name }}');
  });
});

// =============================================================================
// UP and FRESH are two readings (2026-12-08)
// =============================================================================
// MEASURED on run 48075909105, the probe's own step summary:
//
//   - served build: **116c4ae** · main tip: **48a52e6**
//   **UP.** **But STALE** — dispatching the deploy heal.
//   site-health-verdict: UP — the probe found nothing wrong.
//   run_name=UP · fresh
//
// The probe measured stale, dispatched the heal, and the run was still LABELLED
// `fresh` — and the summary contradicted itself four lines apart. The verdict
// step was never handed the one fact it needed. DR-1041's lesson on the other
// axis: a reader who is misled by a label twice stops reading it.
describe('a stale build is never called fresh', () => {
  const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const wf = readFileSync(join(REPO_ROOT, '.github/workflows/site-health.yml'), 'utf8');

  it('PROVEN TO CATCH: the real run 48075909105 shape no longer reads fresh', () => {
    const r = classifyReasons('', { now: '2026-12-08T14:08:25Z', stale: true });
    expect(r.runName).toBe('UP · stale');
    expect(r.runName).not.toMatch(/fresh/i);
    expect(r.headline).toMatch(/stale/i);
    expect(r.headline).toMatch(/heal/i);
  });

  it('NO VERDICT MOVES: stale is still UP, still nothing new, so no incident is filed', () => {
    const stale = classifyReasons('', { now: DURING, stale: true });
    const fresh = classifyReasons('', { now: DURING, stale: false });
    for (const r of [stale, fresh]) {
      expect(r.verdict).toBe('UP');
      expect(r.anyNew).toBe(false);
      expect(r.broken).toBe(false);
      expect(r.knownIds).toEqual([]);
      expect(r.days).toBe(null);
    }
  });

  it('the fresh wording is unchanged, byte for byte', () => {
    const r = classifyReasons('', { now: DURING, stale: false });
    expect(r.runName).toBe('UP · fresh');
    expect(r.headline).toBe('the probe found nothing wrong.');
  });

  it('a missing or malformed flag can never INVENT staleness', () => {
    // No option at all -- the pre-2026-12-08 call shape.
    expect(classifyReasons('', { now: DURING }).runName).toBe('UP · fresh');
    for (const bad of [undefined, null, '', 'TRUE', 'yes', '1', 0, 1, 'false']) {
      expect(classifyReasons('', { now: DURING, stale: bad }).runName).toBe('UP · fresh');
    }
    // ...and BOTH shapes a real caller can hand over DO read as stale: the
    // boolean from a test, and the string from the workflow's own output.
    expect(classifyReasons('', { now: DURING, stale: true }).runName).toBe('UP · stale');
    expect(classifyReasons('', { now: DURING, stale: 'true' }).runName).toBe('UP · stale');
  });

  it('staleness only reaches the wording of an UP run, never a failing one', () => {
    // A real fault with stale also true: the fault still decides everything.
    const r = classifyReasons(REAL_SIGNIN_REASON, { now: DURING, stale: true });
    expect(r.verdict).not.toBe('UP');
    expect(r.broken).toBe(true);
    expect(r.runName).not.toMatch(/stale/i);
  });

  it('the workflow hands the verdict step the probe’s own stale reading', () => {
    expect(wf).toContain('STALE="${{ steps.probe.outputs.stale }}"');
  });

  it('ONE PRODUCER: the heading no longer claims freshness of its own', () => {
    // The heading asserted "Fresh." while the script's headline, printed
    // directly beneath it, said stale -- two producers of one sentence, which
    // is how they came to disagree. The heading now states only what it knows,
    // and the fresh/stale word comes from the one place that measured it.
    expect(wf).toContain('UP)    head="**UP.**" ;;');
    expect(wf).not.toContain('**UP. Fresh.**');
    expect(classifyReasons('', { stale: true }).headline).toMatch(/stale/i);
    expect(classifyReasons('', { stale: false }).headline).not.toMatch(/stale/i);
  });

  it('the fix costs the workflow budget nothing, which is a down-only ceiling', () => {
    // workflow-register freezes .github/workflows' line count DOWN ONLY. A fix
    // that needed the ceiling raised would be paying for its own comments with
    // budget the house means to shrink. This one is net zero lines.
    expect(wf.split('\n').length).toBe(1185);
  });

  it('an UP headline can never reach the incident ledger (the guard that makes this safe)', () => {
    // This is why changing the UP wording cannot file an incident for a stale
    // build: the incident step only runs when there are real fail reasons.
    expect(wf).toMatch(
      /Record the incident[\s\S]{0,200}?if: \$\{\{ always\(\) && \(steps\.probe\.outputs\.fail_reasons != '' \|\| steps\.probe\.outcome == 'failure'\) \}\}/,
    );
  });
});

// ── A TIMEOUT MUST NOT KILL THE WITNESS (DR-1875) ───────────────────────────
// MEASURED, run 49423054132 at 2026-12-15T00:08Z, the sixth day of the sign-in
// outage. The probe read every road, printed them, reached
//
//   - `GET poetech.us/sb/auth/v1/health` (sovereign transport) -> **000**
//
// and then, exactly one --max-time 20 later, died:
//
//   ##[error]Process completed with exit code 28
//
// 28 is curl's "operation timed out". The probe step runs under GitHub's
// default `bash -e {0}` AND sets `-o pipefail`, so a timeout inside a captured
// PIPELINE takes the whole step down. The next step received `REASONS:` empty
// and `OUTCOME: failure`, so the verdict said, correctly and uselessly, "the
// probe crashed before reporting" -- and SIGN-IN IS DOWN, true for six days
// and already measured moments earlier, never reached the ledger at all.
//
// This is the DR-0975 failure in its purest form: the witness did not lie, it
// died, and a dead witness reports a crash instead of the outage it had in
// hand. The fix is one `||` fallback, like every neighbouring call already
// has. These cases pin the WHOLE class, not the one line that bit.
describe('a timeout must not kill the witness (DR-1875)', () => {
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const probeWf = readFileSync(join(ROOT, '.github/workflows/site-health.yml'), 'utf8');
  const after = probeWf.indexOf('id: verdict');
  const probeStep = probeWf.slice(probeWf.indexOf('id: probe'), after > 0 ? after : undefined);

  it('the probe step is still the strict shell that makes a bare timeout fatal', () => {
    // If this ever stops being true the gate below is theatre, so it is read
    // rather than assumed.
    expect(probeStep).toContain('set -uo pipefail');
  });

  it('PROVEN-TO-CATCH: every captured curl in the probe survives a non-zero exit', () => {
    // A capture can span lines with a trailing backslash, so the statements
    // are rejoined before they are judged -- a line-by-line reading calls a
    // guarded multi-line call unguarded, which is how a gate starts lying.
    const statements = probeStep.replace(/\\\n\s*/g, ' ').split('\n');
    const unguarded = statements
      .filter((line) => /^\s*[A-Z_][A-Z0-9_]*=\$\(curl /.test(line))
      .filter((line) => !/\)\s*\|\|\s*(\S+=|continue|true|:)/.test(line));
    expect(
      unguarded.map((line) => line.trim().slice(0, 90)),
      'a captured curl with no || fallback: a timeout here kills the probe and loses every reason it already measured (run 49423054132)',
    ).toEqual([]);
  });

  it('the road that actually bit is guarded by name', () => {
    expect(probeStep).toMatch(/FN_HDRS=\$\(curl[^\n]*automation-status[^\n]*\|\| FN_HDRS=""/);
  });
});
