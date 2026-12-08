// @vitest-environment node
// =============================================================================
// sov114 — every quotation is the corpus verbatim, the Word frames the hour,
// the newsletter's claim stays its report, the house is traced to its real
// files, and the lesson is whole in every band (DR-1799)
// =============================================================================
// Sovereign A.I. week 114, "An open letter in his hand", is built from a
// weekly system design newsletter Darrell forwarded with one word, Lessons
// (thread 1a24717b56e23709). One piece of it compared cookies, sessions, JWT
// and PASETO; this week teaches the one idea no earlier week does: the checker,
// never the token, chooses how a token is checked. Built by
// scripts/sov114-fill.mjs, every verse filled from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the key minter's
// checker, the two sign-in doors and the token lifetime is what those files
// say. It cannot prove the newsletter's claim that the stricter format reduces
// configuration mistakes (reported), nor how the sign-in service and the
// database's web layer treat the header inside their own code (still open,
// re-review 2027-01-15).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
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

const ID = 'sov114-an-open-letter-in-his-hand';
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
  ['Nehemiah 6:5', 'with an open letter in his hand'],
  ['Daniel 6:8', 'sign the writing, that it be not changed'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-08 on the spliced module (scripts/sov114-fill.mjs output):
// 17 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 17;
const QUOTED_FLOOR = 70;

describe('sov114 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 114, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov114-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('with an open letter in his hand', 'with a sealed letter in his hand');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "This design reduces configuration mistakes."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God checks the seal. Satan forges it.';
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
    expect(refs.slice(0, 2)).toEqual(['Nehemiah 6:5', 'Daniel 6:8']);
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
    expect(earlier).not.toContain('Nehemiah 6:5');
    expect(earlier).not.toContain('Daniel 6:8');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Nehemiah 6:5 and Daniel 6:8 are quoted before the first word about the machinery', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(website|computer|software|program|token|JWT|cookie)s?\b/);
      expect(tech, `${p} teaches the machinery`).toBeGreaterThan(0);
      expect(body.indexOf('(Nehemiah 6:5)'), `${p}: the open letter stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Daniel 6:8)'), `${p}: the fixed writing stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place teaches the header that names its own test, and the checker that refuses it', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the none trick`).toMatch(/\bnone\b/);
      expect(t, `${p} the note or header names the method`).toMatch(/header|note on (top|the pass)|heading/i);
      expect(t, `${p} the checker decides first`).toMatch(
        /decides? (the method|how to check)|picks the way to check|settles the method|Pin the algorithm|picks its own way|chooses how/i
      );
    }
  });

  it('every teaching place teaches the stricter format: methods fixed per version, upgraded on purpose', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} fixed per version`).toMatch(/version/i);
      expect(t, `${p} on purpose`).toMatch(/on purpose|deliberately/i);
    }
  });

  it('every teaching place says what no format fixes: the key, and how long a pass lives', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the key`).toMatch(/key/i);
      expect(t, `${p} the lifetime`).toMatch(/last (too )?long|lasts for months|last for months|runs out|expir/i);
    }
  });

  it('the Daniel 6:8 caution is taught in every teaching place: a fixed rule is only as good as what it fixes', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/trap|snare/);
    }
  });

  it('every teaching place carries the wall, the refusal, the simple, the weights, the bright line and the Door', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Nehemiah 6:2)',
        '(Nehemiah 6:3)',
        '(Nehemiah 6:5)',
        '(Nehemiah 6:8)',
        '(Daniel 6:8)',
        '(Proverbs 14:15)',
        '(Deuteronomy 25:13)',
        '(Deuteronomy 25:15)',
        '(Proverbs 21:31)',
        '(John 10:9)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('THE BRIGHT LINE: every teaching place says the format is not what keeps the house', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/safety is of the LORD/);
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

  it('no decision record is recited at a reader, no link, and no sponsor', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor|ByteByteGo/i);
  });

  it('the newsletter’s other pieces are NAMED as earlier weeks in the adult lesson, not re-taught anywhere', () => {
    expect(MODULE.lesson).toMatch(/Week twenty-two/);
    expect(MODULE.lesson).toMatch(/Week twenty teaches/);
    expect(MODULE.lesson).toMatch(/one hundred eleven/);
    expect(MODULE.lesson).toMatch(/Week one hundred three/);
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).not.toMatch(/GraphRAG|vector index|context window|post-quantum|microservice|chunk/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remains an open question/i);
    }
  });

  it("the stricter format's benefit is introduced as the newsletter's claim, never as measured", () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/newsletter('s own (view|claim)| reports| says this| describes)|That is its claim|is the newsletter's claim/i);
    }
  });

  it('both parables are marked as illustrations', () => {
    for (const s of MODULE.stories) expect(s.body).toMatch(/^ILLUSTRATIVE, NOT A REAL EVENT\./);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the key minter, a sign-in door
// or the home stack's token lifetime changed: edit the words in
// scripts/sov114-fill.mjs and run it with --rebuild so the page keeps telling
// the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  const minter = src('infra/nas-supabase/mint_keys.py');
  const verifyBody = () => {
    const at = minter.indexOf('def verify_jwt(');
    const end = minter.indexOf('\ndef ', at + 1);
    return minter.slice(at, end);
  };

  it('the minter’s checker never reads the header: one method, HMAC-SHA256, fixed by the checker', () => {
    const body = verifyBody();
    expect(body).toMatch(/hashlib\.sha256/);
    expect(body).not.toMatch(/\balg\b/);
    expect(body).not.toMatch(/parts\[0\]/);
  });

  it('PROVEN-TO-CATCH: a checker body that consults the header is refused by the pin above', () => {
    const patched = verifyBody().replace('signing_input =', 'hdr = json.loads(parts[0]); algo = hdr["alg"]\n    signing_input =');
    expect(/\balg\b/.test(patched) || /parts\[0\]/.test(patched)).toBe(true);
  });

  it('the selftest carries the two new checks: alg none and a self-chosen HS512, both refused', () => {
    expect(minter).toMatch(/CATCHES a token whose header claims alg none/);
    expect(minter).toMatch(/CATCHES a token that names its own algorithm \(HS512\)/);
    expect(minter).toMatch(/hashlib\.sha512/);
    expect(src('.github/workflows/ci.yml')).toMatch(/python3 mint_keys\.py --selftest/);
    expect(src('infra/nas-supabase/README.md')).toMatch(/14 checks/);
  });

  it('the two sign-in doors hand the token to the sign-in service instead of checking it themselves', () => {
    const checkout = src('app/functions/api/checkout.js');
    const edge = src('infra/cf-roads-worker/edge.js');
    expect(checkout).toMatch(/\/auth\/v1\/user`, \{ headers: \{ apikey: anon, Authorization: `Bearer \$\{jwt\}`/);
    expect(edge).toMatch(/\/sb\/auth\/v1\/user`, \{ headers: \{ apikey: env\.SB_ANON_KEY, authorization: `Bearer \$\{m\[1\]\}`/);
    for (const f of [checkout, edge]) expect(f).not.toMatch(/jwtVerify|createHmac|crypto\.subtle\.verify/);
  });

  it('the home stack’s sign-in tokens expire after one hour', () => {
    expect(src('infra/nas-supabase/docker-compose.yml')).toMatch(/GOTRUE_JWT_EXP: 3600/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov114-fill.mjs');
    expect(g).toMatch(/1a24717b56e23709/);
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
    // MEASURED 2026-12-08 by scripts/sov114-fill.mjs: adult 2,190 prose words;
    // child 0.541 / youth 0.628 / teen 0.614 / senior 0.657; grades 1.11 <
    // 4.30 < 5.39 < 8.65; worst overlap 0.097. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2100);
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
