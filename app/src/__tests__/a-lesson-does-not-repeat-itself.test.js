// @vitest-environment node
// =============================================================================
// A lesson does not repeat itself (DR-2084)
// =============================================================================
// Darrell 2026-12-19: "Also are we still repeating the same thing or phrase or
// points multiple times inside the same lessons?!" Measured that day: 56 of the
// 59 Living Lessons the house's own model wrote on the NAS repeated themselves
// (L453 quoted one verse 16 times in one field; L459 leaned on Isaiah 45:17
// nineteen times), and 1 of the 127 built through the lesson train did. Nothing
// looked inside a band for it, so nothing could say no.
//
// The rule, per field (adult lesson and each age band, read alone): one verse
// is quoted at most twice, and no sentence of eight or more words outside
// quotation marks appears twice. A lesson already over it on 2026-12-19 is
// listed in lesson-repetition-baseline.json with its measured numbers; that
// list only shrinks. A rebuilt lesson must leave it; a new lesson never joins it.
import { describe, it, expect } from 'vitest';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import BASELINE from '../lib/lesson-repetition-baseline.json';
import { measureRepetition, measureLessonRepetition, isOverCeiling, QUOTE_CEILING } from '../../../scripts/lesson-repetition.mjs';

// Pinned 2026-12-19 at 84 (57 house-built lessons L408-L475, 27 older ones with
// a third quotation of one verse or one repeated sentence). Lower it as lessons
// are rebuilt; never raise it. 2026-12-19, 83: L431 folded into L384 (DR-2086);
// 82: L465 rebuilt (DR-2087); 81: L459 rebuilt (DR-2088);
// 80: L453 rebuilt (DR-2089); 79: L463 rebuilt (DR-2090);
// 78: L455 rebuilt (DR-2091); 77: L461 rebuilt (DR-2092);
// 76: L462 rebuilt (DR-2093); 75: L457 rebuilt (DR-2094).
// 2026-12-20: 74: L423 folded into L390 (DR-2097); 73: L460 rebuilt (DR-2098);
// 72: L458 rebuilt (DR-2099); 71: L439 rebuilt (DR-2100);
// 70: L437 rebuilt (DR-2101).
// 2026-12-20: 69: L409 folded into L389 (DR-2109); 68: L426 folded into L397 (DR-2110);
// 67: L440 rebuilt (DR-2111); 66: L468 rebuilt (DR-2112); 65: L451 rebuilt (DR-2113).
// 2026-12-21: 64: L425 folded into L383 (DR-2129); 63: L427 folded into L388 (DR-2130).
// 62: L428 folded into L379 (DR-2131); 61: L430 folded into L391 (DR-2132).
// 60: L433 folded into L392 (DR-2133).
// 2026-12-22: 59: L434 folded into L396 (DR-2141); 58: L436 folded into L398 (DR-2142).
// 57: L444 folded into L400 (DR-2143); 56: L445 folded into L378 (DR-2144).
// 55: L446 folded into L381 (DR-2145).
// 2026-12-22 (train 14): 54: L449 folded into L393 (DR-2153); 53: L473 rebuilt in place (DR-2154).
// 52: L452 rebuilt in place (DR-2155); 51: L450 rebuilt in place (DR-2156).
// 50: L441 rebuilt in place (DR-2157), the train's target.
// 2026-12-22 (train 15): 49: L429 folded into L382 (DR-2164).
// 48: L442 rebuilt in place (DR-2166).
// 47: L443 rebuilt in place (DR-2167).
// 46: L447 rebuilt in place (DR-2168).
// 45: L454 rebuilt in place (DR-2169), the train's target.
// 2026-12-22 (train 16): 44: L456 rebuilt in place (DR-2179).
// 43: L464 rebuilt in place (DR-2180).
// 42: L471 rebuilt in place (DR-2181).
// 41: L467 rebuilt in place (DR-2182).
// 39: L348 and L322 trimmed, each sentence said once (DR-2185), the train's target.
// 35: L73, L140, L254 and L304 trimmed, each verse quoted at most twice (DR-2195), the train's target.
// 28: L126, L128, L139, L151, L206, L247 and L258 trimmed, each sentence said once (DR-2207), the train's target.
// 2026-12-23 (train 19): 15: L131, L138, L142, L172, L173, L174, L175, L177, L192, L193, L209, L245 and L248 trimmed,
// each sentence said once (DR-2223), the train's target; the fifteen left are the church's lessons.
const PINNED_BASELINE_SIZE = 15;

describe('a lesson does not repeat itself', () => {
  const byId = new Map(LIVING_LESSONS_MODULES.map((L) => [L.id, L]));

  it('every lesson outside the baseline is within the ceiling', () => {
    const over = [];
    for (const L of LIVING_LESSONS_MODULES) {
      if (BASELINE[L.id]) continue;
      const m = measureLessonRepetition(L);
      if (isOverCeiling(m)) over.push(`${L.id}: ${JSON.stringify(m)}`);
    }
    expect(over, 'a new or rebuilt lesson repeats itself').toEqual([]);
  });

  it('no baseline lesson grew worse, and a fixed one leaves the list', () => {
    const worse = [];
    const fixed = [];
    for (const [id, was] of Object.entries(BASELINE)) {
      const L = byId.get(id);
      if (!L) continue;
      const m = measureLessonRepetition(L);
      if (m.verseMax > was.verseMax || m.sentenceRepeats > was.sentenceRepeats) worse.push(`${id}: ${JSON.stringify(m)} > ${JSON.stringify(was)}`);
      else if (!isOverCeiling(m)) fixed.push(id);
      else if (m.verseMax < was.verseMax || m.sentenceRepeats < was.sentenceRepeats) fixed.push(`${id} (lower the recorded numbers)`);
    }
    expect(worse).toEqual([]);
    expect(fixed, 'measured better: update lesson-repetition-baseline.json').toEqual([]);
  });

  it('the baseline only shrinks and names only real lessons', () => {
    const ids = Object.keys(BASELINE);
    expect(ids.length).toBeLessThanOrEqual(PINNED_BASELINE_SIZE);
    expect(ids.filter((id) => !byId.has(id))).toEqual([]);
  });

  it('proven to catch: a third quotation of one verse, and a repeated sentence', () => {
    const v = '"The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein." (Psalms 24:1)';
    expect(measureRepetition(`${v} One. ${v} Two.`).verseMax).toBe(QUOTE_CEILING);
    expect(isOverCeiling(measureRepetition(`${v} One. ${v} Two. ${v} Three.`))).toBe(true);
    const s = 'Yahweh owns the whole earth and everyone who lives on it.';
    expect(isOverCeiling(measureRepetition(`${s} Then more. ${s}`))).toBe(true);
    expect(isOverCeiling(measureRepetition(`${s} Then something new entirely here.`))).toBe(false);
    const L459 = byId.get('ll459-breaking-free-from-invisible-chains-understanding-global-financial-imperialism-and-seeking-yahwehs');
    const copy = { ...L459, levels: { ...L459.levels, child: `${L459.levels.child} ${v} ${v} ${v}` } };
    expect(measureLessonRepetition(copy).verseMax).toBeGreaterThan(BASELINE[L459.id]?.verseMax ?? QUOTE_CEILING);
  });
});
