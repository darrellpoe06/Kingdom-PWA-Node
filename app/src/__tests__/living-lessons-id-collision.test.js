// @vitest-environment node
// =============================================================================
// Living Lessons — lesson-number collision gate
// =============================================================================
// THE INCIDENT (2026-09-02). Three sessions authored Living Lessons the same
// day, each off its own branch. Two of them independently claimed L114, and a
// third claimed L115. Nothing in the repo noticed: the collision surfaced only
// because both L114 branches happened to name their verse test
// `living-lessons-l114-verses.test.js`, so git raised an add/add conflict on the
// FILENAME. That was luck, not a check. Had the two sessions named their test
// files differently — or had one shipped without a per-lesson test — both would
// have merged green and the catalog would silently carry two lessons numbered
// L114, with `weeks` counting them as two while every human reference ("see
// L114") became ambiguous.
//
// A lesson number is an identifier the teaching material refers to by hand:
// facilitator run-sheets open with "Recap (10): L115 — …", session notes cite
// lesson numbers, and DR/REV records name them. A duplicate number corrupts all
// of those silently, and no existing test looked for it — the per-lesson verse
// tests each assert only their OWN id, and the catalog-wide tests (format, age,
// research-integrity) never look at numbering at all.
//
// WHAT THIS GATE ASSERTS, and why it asserts exactly this and no more. The
// numbering was MEASURED before the gate was written (DR-0076 §5 — characterize
// before you change), and two properties a naive gate would have demanded are
// NOT true of this catalog:
//   • NOT CONTIGUOUS. Number 79 is absent: 115 lessons span ll1..ll116. A
//     "sequential" assertion would fail the build on a historical gap that has
//     nothing to do with the hazard. The gap is instead RATCHETED below, so a
//     NEW gap — the signature of a session picking the wrong next number — fails
//     while the old one is recorded rather than hidden.
//   • NOT MONOTONIC IN FILE ORDER. Two inversions predate this gate:
//     ll61 → ll60 (index 60) and ll94 → ll90 (index 92). This is worth knowing
//     because `buildLivingLessonsSchedule()` assigns `week: i + 1` from FILE
//     order, so for those entries the week number and the lesson number differ.
//     That is pre-existing and out of scope here; it is recorded so a future
//     reader does not mistake it for something this gate blessed.
// So the gate holds the one property the incident proves must hold: a lesson
// number is claimed at most once.
import { describe, it, expect, beforeAll } from 'vitest';
import { join } from 'node:path';
import { LIVING_LESSONS_MODULES, LIVING_LESSONS_META } from '../lib/living-lessons-class.js';
import { reservedNumbersOnOrigin, landedLessonNumbersOnOrigin, holesNotReserved } from '../../../scripts/lib/reserve-ref.mjs';
import { LIVING_LESSONS_DIR_REL } from '../../../scripts/lib/living-lesson-files.mjs';

// A number reserved on origin (refs/heads/reserve/ll-NNN, DR-1468) is a lesson
// in flight on its own branch, not a skip (DR-1477): lessons land in any order.
// Read the way new-lesson.mjs reads them, origin first; offline it excuses none.
const REPO = join(__dirname, '..', '..', '..');
let RESERVED = { numbers: new Set(), source: 'none', reason: 'not read yet' };
// A number main ALREADY CARRIES is not a skip either. Its reservation is swept
// when it lands, so a branch cut before that landing read it as a hole nobody
// held, and every open lesson branch went red each time another lesson landed
// (L324 at 02:25Z and L325 at 03:21Z on 2026-11-19). Read from origin's main;
// offline it excuses none.
let LANDED = { numbers: new Set(), source: 'none', reason: 'not read yet' };
beforeAll(() => {
  RESERVED = reservedNumbersOnOrigin({ kind: 'll', cwd: REPO });
  LANDED = landedLessonNumbersOnOrigin({ dir: LIVING_LESSONS_DIR_REL, cwd: REPO });
}, 60_000);

const ID_SHAPE = /^ll(\d+)-[a-z0-9-]+$/;

const numbered = (mods) => mods.map((m) => {
  const hit = ID_SHAPE.exec(m.id);
  return { id: m.id, n: hit ? Number(hit[1]) : null };
});

// The one historical gap, measured 2026-09-02. THIS LIST MAY ONLY SHRINK: fill
// the gap and delete the entry. A gap that is NOT in this list is a session that
// skipped a number, which is the same race that produced the duplicate above.
// 193 was held for L193 (What It Costs to Keep Your Soul, DR-0642) while it was
// in flight on PR #1803 and L194 landed first (DR-0646). L193 filled it in the
// merge that brought L194 in, so the entry is deleted, as this list requires.
// 203 is held for L203 (a promise-line lesson another session is authoring in
// parallel) while L204 (The Word Checks Every Teller, DR-0714) lands first, the
// same way 193 was held. Delete the entry in the merge that brings L203 in.
// 210 WAS held here (2026-10-06) while its lesson was in flight on its own
// branch. It merged first, so the entry is deleted in this merge, which is the
// convention working: the ratchet below fails if a held number is quietly
// filled and left here, and it did.
// 211 and 212 are PERMANENT gaps, not holds. Both were built the same day and
// both landed in the Sovereign A.I. course, as sov34 (DR-0763) and sov33
// (DR-0761), where the ids are `sov<number>`, so no `ll211` and no `ll212` will
// ever exist. The two numbers were spent as build-sequence labels before the
// course was settled. Their entries stay for the same reason 79 stays: the
// number was passed over, and the header says so rather than hiding it.
// 236, 237 and 238 were all recorded here on 2026-10-09, when five lessons were
// built from five forwarded threads at the same time, one number each, and L239
// landed while the others were still in flight on their own branches. All three
// are now deleted, which is the convention working rather than failing: L237
// (His Knowledge Is the Highest and the Standard, DR-0861) landed on main, L238
// filled the number recorded just below, and THIS merge brings L236 in (The Bill
// You Cannot Read, DR-0860). The second check below fails on a held number that
// was quietly filled, and it caught each one in turn — which is how the
// convention tells the later merge what to remove.
// 238 WAS recorded here as a PERMANENT gap by the L237 merge, on the ground
// that the Stop Wasting LLM Tokens teaching assigned to it was already built as
// sov37 in the Sovereign A.I. course (DR-0824) and nothing would ever fill it.
// This merge fills it instead, and the entry is deleted: the hurricane lesson
// built from a forwarded storm digest and labelled L240 while its siblings held
// 236-238 took 238 rather than leave Living Lessons a hole for a numbering slip
// (DR-0864). Closing a hole beats documenting one, and the second check below is
// what makes a filled-but-still-recorded number impossible to leave behind.
// 79 WAS FILLED on 2026-10-14 (DR-1013) and its entry is deleted, which is the
// second check below doing its job for the fourth time. "A Gospel With a Hole In
// It — Why Justice and Righteousness Travel Together" was mined out of PR #1255,
// whose own catalog held 81 modules against main's 238 so the file could never
// be merged, rebuilt to the band floors in all four bands, and spliced between
// ll78 and ll80. Closing a hole beats documenting one.
// 235 IS A PERMANENT GAP as of 2026-10-21, and the first one made on purpose.
// Darrell, with two screenshots side by side: "Same lesson from before?!!!!!!!!
// Really?!!!!!!" L235 and L257 were ONE teaching -- the same spoken street
// interview -- built twice, which the new one-teaching-one-lesson guard now
// measures at 23 shared verses, 85% of the smaller lesson's ground. L257 is the
// superset, so L235 was FOLDED INTO IT and removed: its four verses that L257
// lacked (Genesis 32:10, 1 Chronicles 29:14, Hebrews 9:27, Job 1:21) are taught
// in L257 in L235's own sentences, and its two parables are told there. Nothing
// was deleted that was not first carried across. Unlike 193 / 203 / 210 this is
// NOT a hold: no `ll235` will ever exist again, so the entry is permanent and
// the second check below cannot ask for it back.
// 259, 260 and 261 WERE HELD here (2026-10-27), the same way 193 / 203 / 210
// and 236-238 were, and for the same reason at a larger scale: eight lesson
// builders ran in parallel on one machine against a main whose highest number
// was ll258, and the coordinator issued fixed ids rather than letting each
// session compute "lowest free" -- which five of them had already answered
// identically. 259 was held for "His Name Kept in Stone and Silver" (PR #2414)
// and 260 for "The Amarna Letters" (PR #2415) while THIS lesson, L262, was
// written; both have since merged, so BOTH ENTRIES ARE DELETED IN THIS MERGE,
// which is the convention working exactly as the second check below demands.
// 261 is still held for the sons-of-God lesson on
// `claude/ll261-sons-of-god-taught-from-the-word`, pushed and in flight. Delete
// that entry in the merge that fills it.
// 431 IS A PERMANENT GAP as of 2026-12-19, made on purpose the same way as
// 235: L431 was built by the house builder from row 6e2c27fb, which L384 had
// already taught (DR-1839), so the lesson train of #3292 FOLDED it into L384
// (DR-2086; FOLDED_AWAY in living-lessons-numbers-are-unique.test.js, the
// RETIRED_LESSONS redirect in lib/lesson-links.js). No `ll431` will exist
// again. That merge left this list behind, so every PR after it read 431 as a
// skipped number; recorded here by #3293.
// 423 IS A PERMANENT GAP as of 2026-12-20, made on purpose the same way as
// 235 and 431: L423 (house-built, DR-1957) was a second lesson on the rows
// L390 (DR-1846) already teaches whole, so it was FOLDED INTO L390 and
// removed (DR-2097; FOLDED_AWAY in living-lessons-numbers-are-unique.test.js,
// the RETIRED_LESSONS redirect in lib/lesson-links.js). No `ll423` will exist
// again.
// 409 IS A PERMANENT GAP as of 2026-12-20, made on purpose the same way as
// 235, 423 and 431: L409 was folded into L389 (DR-2109; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll409` will exist again.
// 426 IS A PERMANENT GAP as of 2026-12-20, made on purpose the same way as
// 235, 409, 423 and 431: L426 was folded into L397 (DR-2110; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll426` will exist again.
// 425 IS A PERMANENT GAP as of 2026-12-21, made on purpose the same way as
// 235, 423 and 431: L425 was folded into L383 (DR-2129; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll425` will exist again.
// 427 IS A PERMANENT GAP as of 2026-12-21, made on purpose the same way as
// 235, 423 and 431: L427 was folded into L388 (DR-2130; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll427` will exist again.
// 428 IS A PERMANENT GAP as of 2026-12-21, made on purpose the same way as
// 235, 423 and 431: L428 was folded into L379 (DR-2131; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll428` will exist again.
// 430 IS A PERMANENT GAP as of 2026-12-21, made on purpose the same way as
// 235, 423 and 431: L430 was folded into L391 (DR-2132; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll430` will exist again.
// 433 IS A PERMANENT GAP as of 2026-12-21, made on purpose the same way as
// 235, 423 and 431: L433 was folded into L392 (DR-2133; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll433` will exist again.
// 434 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L434 was folded into L396 (DR-2141; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll434` will exist again.
// 436 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L436 was folded into L398 (DR-2142; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll436` will exist again.
// 444 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L444 was folded into L400 (DR-2143; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll444` will exist again.
// 445 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L445 was folded into L378 (DR-2144; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll445` will exist again.
// 446 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L446 was folded into L381 (DR-2145; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll446` will exist again.
// 449 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L449 was folded into L393 (DR-2153; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll449` will exist again.
// 429 IS A PERMANENT GAP as of 2026-12-22, made on purpose the same way as
// 235, 423 and 431: L429 was folded into L382 (DR-2164; FOLDED_AWAY and the
// RETIRED_LESSONS redirect). No `ll429` will exist again.
const KNOWN_MISSING = [211, 212, 235, 409, 423, 425, 426, 427, 428, 429, 430, 431, 433, 434, 436, 444, 445, 446, 449];

describe('every lesson id is shaped ll<number>-<slug>', () => {
  it('no lesson carries an unparseable id', () => {
    const bad = numbered(LIVING_LESSONS_MODULES).filter((x) => x.n === null).map((x) => x.id);
    expect(bad, `ids that do not match ll<number>-<slug>: ${bad.join(', ')}`).toEqual([]);
  });
});

describe('a lesson number is claimed at most once — the collision gate', () => {
  it('NO two lessons share a number', () => {
    const seen = new Map();
    const collisions = [];
    for (const { id, n } of numbered(LIVING_LESSONS_MODULES)) {
      if (seen.has(n)) collisions.push(`L${n}: ${seen.get(n)} AND ${id}`);
      else seen.set(n, id);
    }
    expect(
      collisions,
      `two sessions claimed the same lesson number:\n${collisions.map((c) => ` - ${c}`).join('\n')}`,
    ).toEqual([]);
  });

  it('NO two lessons share a full id', () => {
    const ids = LIVING_LESSONS_MODULES.map((m) => m.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, `duplicate lesson ids: ${dupes.join(', ')}`).toEqual([]);
  });

  it('the painted lesson count is the real one', () => {
    expect(LIVING_LESSONS_META.weeks).toBe(LIVING_LESSONS_MODULES.length);
  });
});

describe('the numbering gaps are recorded, not hidden — shrink-only ratchet', () => {
  it('the only missing numbers are the ones on the record', () => {
    const claimed = new Set(numbered(LIVING_LESSONS_MODULES).map((x) => x.n));
    const highest = Math.max(...claimed);
    const missing = [];
    for (let n = 1; n <= highest; n += 1) if (!claimed.has(n)) missing.push(n);
    const accounted = new Set([...RESERVED.numbers, ...LANDED.numbers]);
    const { holes } = holesNotReserved(missing.filter((n) => !KNOWN_MISSING.includes(n)), accounted);
    const unexplained = [...missing.filter((n) => KNOWN_MISSING.includes(n)), ...holes].sort((a, b) => a - b);
    expect(
      unexplained,
      `unrecorded gap(s) in the lesson numbering — a session skipped a number: ${holes.join(', ')} (reservations read from ${RESERVED.source}; main read from ${LANDED.source})`,
    ).toEqual(KNOWN_MISSING);
  });

  it('no number in the record has quietly been filled', () => {
    const claimed = new Set(numbered(LIVING_LESSONS_MODULES).map((x) => x.n));
    const filled = KNOWN_MISSING.filter((n) => claimed.has(n));
    expect(filled, `these are no longer missing — delete them from KNOWN_MISSING: ${filled.join(', ')}`).toEqual([]);
  });
});

describe('PROVEN-TO-CATCH — the gate fails on the exact 2026-09-02 collision', () => {
  // The real catalog is correct, so the checks above pass on it and prove
  // nothing by themselves. These replay the incident against the same logic.
  const collisionsIn = (mods) => {
    const seen = new Map();
    const out = [];
    for (const { id, n } of numbered(mods)) {
      if (seen.has(n)) out.push(`L${n}: ${seen.get(n)} AND ${id}`);
      else seen.set(n, id);
    }
    return out;
  };

  it('CATCHES two sessions claiming L114 with different slugs', () => {
    const collided = [
      { id: 'll113-the-spirit-is-willing' },
      { id: 'll114-what-makes-having-you-better-covenant-not-contract' },
      { id: 'll114-the-thirty-day-experiment-action-produces-information' },
    ];
    const found = collisionsIn(collided);
    expect(found.length).toBe(1);
    expect(found[0]).toContain('L114');
  });

  it('does NOT fire on the differently-numbered lessons that actually shipped', () => {
    const shipped = [
      { id: 'll114-what-makes-having-you-better-covenant-not-contract' },
      { id: 'll115-meek-and-quiet-strength-the-ornament-of-great-price' },
      { id: 'll116-the-thirty-day-experiment-action-produces-information' },
    ];
    expect(collisionsIn(shipped)).toEqual([]);
  });

  it('CATCHES a session that skips a free number instead of taking it', () => {
    // ll117 free, a session jumps to ll118 — the same race, different symptom.
    const skipped = [{ id: 'll116-a' }, { id: 'll118-b' }];
    const claimed = new Set(numbered(skipped).map((x) => x.n));
    const gaps = [];
    for (let n = 116; n <= 118; n += 1) if (!claimed.has(n)) gaps.push(n);
    expect(gaps).toEqual([117]);
  });

  it('CATCHES a skipped number with no reservation, and lets the same number pass while reserve/ll-NNN holds it (DR-1477)', () => {
    const missing = [307];
    expect(holesNotReserved(missing, new Set()).holes).toEqual([307]);
    expect(holesNotReserved(missing, new Set([307])).holes).toEqual([]);
    expect(holesNotReserved(missing, new Set([306, 308])).holes, 'a neighbour’s reservation excuses nothing').toEqual([307]);
  });

  it('PROVEN TO CATCH: a number main already carries is read from origin and is not a hole; a failed read excuses none', () => {
    const calls = [];
    const run = (args) => {
      calls.push(args.join(' '));
      if (args[0] === 'rev-parse') return 'true\n';
      if (args[0] === 'fetch') return '';
      return ['app/src/lib/living-lessons/ll323-a.js', 'app/src/lib/living-lessons/ll324-b.js', 'app/src/lib/living-lessons/ll325-c-d.js', 'app/src/lib/living-lessons/README.md'].join('\n');
    };
    const landed = landedLessonNumbersOnOrigin({ dir: 'app/src/lib/living-lessons', run });
    expect([...landed.numbers]).toEqual([323, 324, 325]);
    expect(landed.source).toBe('origin');
    // A shallow checkout (CI) is fetched at depth 1; a full clone is never made shallow.
    expect(calls[1]).toContain('--depth=1');
    const full = [];
    landedLessonNumbersOnOrigin({ dir: 'x', run: (a) => { full.push(a.join(' ')); return a[0] === 'rev-parse' ? 'false\n' : ''; } });
    expect(full[1]).not.toContain('--depth');
    // The branch is behind main by one landed lesson: 325 is not a hole, 326 still is.
    expect(holesNotReserved([325, 326], new Set()).holes).toEqual([325, 326]);
    expect(holesNotReserved([325, 326], landed.numbers).holes).toEqual([326]);
    // Offline, or a refused fetch: nothing is excused.
    const offline = landedLessonNumbersOnOrigin({ dir: 'x', run: () => { throw new Error('could not resolve host'); } });
    expect([...offline.numbers]).toEqual([]);
    expect(offline.source).toBe('none');
  });

  it('CATCHES an id that is not shaped like a lesson id at all', () => {
    expect(numbered([{ id: 'the-thirty-day-experiment' }])[0].n).toBe(null);
  });
});
