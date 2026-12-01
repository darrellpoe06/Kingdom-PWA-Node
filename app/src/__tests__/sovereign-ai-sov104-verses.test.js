// @vitest-environment node
// =============================================================================
// sov104 — every quotation is the corpus verbatim, the Word frames the hour,
// the house is traced to its real code, the newsletter stays reported, and the
// lesson is whole in every band (DR-1742)
// =============================================================================
// Sovereign A.I. week 104, "He stood between the dead and the living", is built
// from a system design newsletter post on circuit breakers that Darrell
// forwarded with one word, Lessons (thread 1a187e4e35ab686b). Built by
// scripts/sov104-fill.mjs, every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the reading voice is
// what voice-service.js, use-read-aloud.js and funnel-health.yml say. It cannot
// prove how often the reading voice rests in daily use (nothing counts it), nor
// the newsletter's Envoy counter name against Envoy's own documentation; those
// are the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } from './fixtures/four-band-ladder.js';
import {
  lessonGateFaults,
  stringsOf,
  corpusText,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
} from './helpers/living-lesson-gate.js';

const ID = 'sov104-he-stood-between-the-dead-and-the-living';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (['child', 'youth', 'teen', 'senior'].includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Numbers 16:48', 'And he stood between the dead and the living; and the plague was stayed.'],
  ['Genesis 8:8', 'to see if the waters were abated'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov104-fill.mjs output):
// 22 anchor references. The anchor exact; the quoted floor set a little low.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 100;

describe('sov104 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 104, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov104-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
  });
});

describe('the shared Living Lesson gate, run on this week check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('he stood between the dead and the living', 'he stood between the dead and the healthy');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "A circuit breaker is that stop."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God trips the breaker. Satan floods the queue.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('anchor.ref names every verse quoted in a reader place, and nothing more', () => {
  const refs = MODULE.anchor.ref
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const quoted = new Set(
    READER_PLACES.flatMap((p) =>
      quotedPairs(place(MODULE, p))
        .map((q) => q.ref)
        .filter(Boolean)
    )
  );

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Numbers 16:48', 'Genesis 8:8']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('neither spine verse is the anchor of an earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Numbers 16:48');
    expect(earlier).not.toContain('Genesis 8:8');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Numbers 16:48 and Genesis 8:8 are quoted before the first word about breakers or retries', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(breakers?|retr\w*|timeouts?|servers?|computers?)\b/i);
      expect(tech, `${p} teaches the breaker`).toBeGreaterThan(0);
      expect(body.indexOf('(Numbers 16:48)'), `${p}: the line before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Genesis 8:8)'), `${p}: the dove before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the three states, the half-open trial as the dove, and failing fast', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} closed`).toMatch(/\bClosed\b|closed state/i);
      expect(t, `${p} open`).toMatch(/\bOpen\b|open state/);
      expect(t, `${p} half-open`).toMatch(/half-open/i);
      expect(t, `${p} the dove`).toMatch(/dove/i);
      expect(t, `${p} a quick no`).toMatch(/quick no|instant no|fail(s)? fast|prompt refusal|refused at once/i);
    }
  });

  it('every teaching place puts a time limit first and names the fallback', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} time limit`).toMatch(/time limit|timeouts?|time to stop waiting/i);
      expect(t, `${p} fallback`).toMatch(/fallback|plan B|something smaller|reduced service|own voice/i);
    }
  });

  it('the four trips are named in the lesson and the older bands', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, `${p} in a row`).toMatch(/in a row|consecutive/i);
      expect(t, `${p} rate`).toMatch(/failure rate|share of recent|proportion of recent/i);
      expect(t, `${p} slow`).toMatch(/slow/i);
      expect(t, `${p} capacity`).toMatch(/capacity|load instead of health|watch load/i);
    }
  });

  it('every teaching place carries the line, the dove, the overload, the deferred hope, the watch and the Keeper', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Numbers 16:47)',
        '(Numbers 16:48)',
        '(Genesis 8:8)',
        '(Genesis 8:11)',
        '(Exodus 18:18)',
        '(Proverbs 13:12)',
        '(Philippians 4:12)',
        '(Habakkuk 2:1)',
        '(Ecclesiastes 3:6)',
        '(Proverbs 22:3)',
        '(Proverbs 25:16)',
        '(Genesis 18:25)',
        '(Psalms 121:4)',
        '(1 Timothy 2:5)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('the comparison table the newsletter drew as a picture is named as missing, never invented', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/did not (come through|survive|arrive)/i);
    }
  });

  it('THE BRIGHT LINE: every teaching place says the breaker is not the Keeper', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Yahweh never sleeps|Yahweh keeps us|Yahweh does not|The Keeper (does not|cannot)|is what keeps us/);
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited at a reader, and no link, sponsor or subscribe line came through', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor/i);
  });

  it('service level objectives and agreements are left to their own week; this one names indicators only', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).not.toMatch(/service level (objective|agreement)|\bSLO\b|\bSLA\b|error budget/i);
    expect(MODULE.lesson).toMatch(/service level indicators/);
  });

  it('boundaries are pointed to once, never re-taught: week one hundred three named, monolith words absent', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/week one hundred three|Another lesson taught how the parts of a computer are kept apart/i);
      expect(place(MODULE, p), p).not.toMatch(/monolith|microservice/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is not yet measured', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is not yet measured`).toMatch(/not yet measured/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told to us|not tested/i);
    }
  });

  it('the Envoy counter name appears only as the newsletter names it, never as checked', () => {
    const t = MODULE.lesson;
    expect(t).toContain('upstream_cx_overflow');
    expect(t).toMatch(/Envoy's own documentation, not the newsletter, is the authority on the counter name/);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the reading voice changed:
// rebuild the lesson's words (node scripts/sov104-fill.mjs --rebuild after
// editing them) so the page keeps telling the truth, in either direction
// (DR-0100).
// -----------------------------------------------------------------------------
function jsFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '__tests__' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...jsFiles(p));
    else if (/\.(js|jsx|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

describe('our own house: every claim the lesson makes is still true of the code', () => {
  const vs = src('app/src/lib/voice-service.js');
  const ra = src('app/src/lib/use-read-aloud.js');

  it('the voice studio is bounded: 45 seconds when last seen up, 6 when last seen dark', () => {
    expect(vs).toMatch(/export const SPEAK_TIMEOUT_MS = 45000;/);
    expect(vs).toMatch(/export const SPEAK_TIMEOUT_WHEN_DARK_MS = 6000;/);
    expect(vs).toMatch(/return health === 'down' \? SPEAK_TIMEOUT_WHEN_DARK_MS : SPEAK_TIMEOUT_MS;/);
    expect(MODULE.lesson).toMatch(/forty-five seconds when it was last seen answering, six when it was last seen dark/);
  });

  it('the reading voice rests after a miss, sized to the cause, never for a busy 503, ended by a new key', () => {
    expect(vs).toMatch(/export const LITE_DOWN_MS = 2 \* 60 \* 1000;/);
    expect(vs).toMatch(/LITE_REST_MS = Object\.freeze\(\{ timeout: 30 \* 1000, road: 45 \* 1000, locked: LITE_DOWN_MS \}\)/);
    expect(vs).toMatch(/if \(!r \|\| isPlayRefusal\(r\) \|\| r === 'voice-lite-503' \|\| r === 'empty-text'\) return 0;/);
    expect(vs).toMatch(/if \(now >= liteDownUntil\) return true;\s*return bridgeToken\(\) !== liteDownKey;/);
    expect(MODULE.lesson).toMatch(/thirty seconds after a slow answer, forty-five after no answer, two minutes after a locked door/);
  });

  it('a miss hands the reading to the device voice, and the road is asked again only when the rest allows', () => {
    expect(ra).toMatch(/markLiteVoiceMiss\(liteMissRef\.current\); return false;/);
    expect(ra).toMatch(/mayTryLiteVoice\(\)/);
    expect(MODULE.lesson).toMatch(/the device's own voice reads on from the same sentence/);
  });

  it('an outside witness asks the reading voice health route', () => {
    expect(src('.github/workflows/funnel-health.yml')).toMatch(/\("\/voice-lite", "\/health"\)/);
  });

  it('THE GAP, pinned: the files that touch the rest only mark a miss; none of them counts one', () => {
    const touching = jsFiles(join(REPO, 'app', 'src'))
      .concat(jsFiles(join(REPO, 'app', 'functions')))
      .filter((p) => !/__tests__/.test(p))
      .filter((p) => /markLiteVoiceMiss|markLiteVoiceDown|liteDownUntil/.test(readFileSync(p, 'utf8')))
      .map((p) => p.slice(REPO.length + 1))
      .sort();
    // lesson-audio-voice.js (DR-1705) joined on 2026-12-01: it marks a miss
    // for the screen-off reader, and counts nothing. A new caller fails here
    // so someone reads it for a counter before the lesson's claim is trusted.
    expect(touching).toEqual(['app/src/lib/lesson-audio-voice.js', 'app/src/lib/use-read-aloud.js', 'app/src/lib/voice-service.js']);
    for (const f of touching) {
      const code = src(f);
      expect(code, f).not.toMatch(/(miss|rest|down|open)(Count|Counter|Tally)\b|\b(count|tally)(LiteVoice|Miss|Rest)/i);
    }
    expect(MODULE.lesson).toMatch(/Nothing counts how often that rest happens/);
  });

  it('THE GAP, pinned: the doorway to the home server still sets no time limit of its own', () => {
    const proxy = src('app/functions/_lib/funnel-proxy.js');
    expect(proxy).toMatch(/status: 502/);
    expect(proxy).not.toMatch(/AbortSignal\.timeout|setTimeout\(/);
    expect(MODULE.lesson).toMatch(/sets no time limit of its own/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov104-fill.mjs');
    expect(g).toMatch(/1a187e4e35ab686b/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeFileSync(CATALOG'));
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-01 by scripts/sov104-fill.mjs: adult 2,052 prose words;
    // child 0.515 / youth 0.624 / teen 0.604 / senior 0.792; grades 2.02 <
    // 3.79 < 4.56 < 9.62. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1900);
    const g = Object.fromEntries(FOUR_BANDS.map((b) => [b, fk(MODULE.levels[b])]));
    expect(g.child).toBeLessThanOrEqual(5.0);
    expect(g.teen).toBeLessThanOrEqual(6.0);
    expect(g.senior).toBeLessThanOrEqual(10.0);
    let worst = 0;
    for (let i = 0; i < FOUR_BANDS.length; i += 1) {
      for (let j = i + 1; j < FOUR_BANDS.length; j += 1) worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.levels[FOUR_BANDS[j]]));
      worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.lesson));
    }
    expect(worst).toBeLessThan(0.25);
  });
});
