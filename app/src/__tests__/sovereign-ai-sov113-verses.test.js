// @vitest-environment node
// =============================================================================
// sov113 — every quotation is the corpus verbatim, the Word frames the hour,
// the week's events stay reported, the house's three keys are traced to their
// real files, and the lesson is whole in every band (DR-1798)
// =============================================================================
// Sovereign A.I. week 113, "Do nothing rashly", is built from a daily business
// newsletter on the week's encryption scare that Darrell forwarded with one
// word, Lesson (thread 1a24625d17277cf9). Built by scripts/sov113-fill.mjs,
// every verse filled from the KJV on disk.
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the store signing
// key, the message keys, the passkeys and the deploy host is what those files
// say. It cannot prove the week's events (they are reported by one newsletter
// and taught as reported), nor whether a visitor's connection to the site is
// post-quantum today; those are the re-review.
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

const ID = 'sov113-do-nothing-rashly';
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
  ['Acts 19:36', 'ye ought to be quiet, and to do nothing rashly'],
  ['Nehemiah 6:8', 'There are no such things done as thou sayest'],
];
const REVIEW = 're-review: 2027-01-15';

// MEASURED 2026-12-08 on the spliced module (scripts/sov113-fill.mjs output):
// 19 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 19;
const QUOTED_FLOOR = 80;

describe('sov113 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 113, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov113-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('to do nothing rashly', 'to do nothing quickly');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: a vendor chief executive quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The chief executive posted "this is not a drill."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the keys. Satan steals them.';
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
    expect(refs.slice(0, 2)).toEqual(['Acts 19:36', 'Nehemiah 6:8']);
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
    expect(earlier).not.toContain('Acts 19:36');
    expect(earlier).not.toContain('Nehemiah 6:8');
  });

  it('week 102 already taught Psalms 112:7, Proverbs 14:15, Proverbs 18:17, Proverbs 22:3 and Deuteronomy 19:15; this week does not re-teach them', () => {
    const sov102 = SOVEREIGN_AI_MODULES.find((m) => /^sov102-/.test(m.id));
    expect(sov102).toBeTruthy();
    for (const r of ['Psalms 112:7', 'Proverbs 14:15', 'Proverbs 18:17', 'Proverbs 22:3', 'Deuteronomy 19:15']) {
      expect(sov102.anchor.ref, `sov102 carries ${r}`).toContain(r);
      expect(refs, `sov113 leaves ${r} to sov102`).not.toContain(r);
    }
    expect(MODULE.lesson).toMatch(/Week one hundred two taught the heart that is fixed/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Acts 19:36 is quoted before the first word about encryption', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(encryption|encrypt|internet|computer|RSA|crypto)\w*\b/i);
      expect(tech, `${p} teaches the machinery`).toBeGreaterThan(0);
      expect(body.indexOf('(Acts 19:36)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place sorts rumor, report and fact, and asks who gains from the fear', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} rumor`).toMatch(/\brumor\b/i);
      expect(t, `${p} report`).toMatch(/\breport\b/i);
      expect(t, `${p} measured fact`).toMatch(/measured fact|\bfact\b|measurement/i);
      expect(t, `${p} the interest`).toMatch(/who (gains|gets something|profits|benefits)/i);
    }
  });

  it('every teaching place teaches the settled ground: old locks can fall, new ones exist, and a copy taken now can be read later', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} new locks`).toMatch(/post-quantum|new locks/i);
      expect(t, `${p} harvest now`).toMatch(/harvest now|copy a locked note today|copied today|copy locked messages|copied and stored today/i);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/1994/);
      expect(place(MODULE, p), p).toMatch(/2024/);
      expect(place(MODULE, p), p).toMatch(/AES/);
    }
  });

  it('every teaching place says move early, without haste and without waiting', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), p).toMatch(/strategic/i);
      expect(place(MODULE, p), p).toMatch(/tactical|emergency/i);
    }
    expect(place(MODULE, 'child')).toMatch(/He did not panic\. He did not wait\. He got ready\./);
  });

  it('every teaching place carries Ephesus, the wall, Berea, the haste, Joseph, the thief and the watchman', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Acts 19:36)',
        '(Acts 19:25)',
        '(Acts 19:32)',
        '(Nehemiah 6:6)',
        '(Nehemiah 6:8)',
        '(Nehemiah 6:9)',
        '(Acts 17:11)',
        '(Proverbs 19:2)',
        '(Genesis 41:35)',
        '(Genesis 41:36)',
        '(Luke 12:39)',
        '(Psalms 127:1)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('THE BRIGHT LINE: every teaching place says no lock keeps the city', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Yahweh (who )?keeps the city/);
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

  it('no decision record is recited at a reader, no link, and the sponsors are left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|subscribe|sponsor|\bETF\b/i);
    }
  });

  it("the newsletter's other stories stay out: no chip maker's hearing, no candy maker's purchase, no token formats", () => {
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/Huang|Nvidia|Megaspeed|Hershey|GLP-1|protein bar|Built Brands|\bJWT\b|PASETO|Tesla|SpaceX|Deepwater/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remain open/i);
    }
  });

  it('the week is introduced as reported by one newsletter in the lesson and the older bands, and the lab’s interest is disclosed', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/(comes|drawn) from (one|a single) (forwarded )?newsletter|from one forwarded newsletter/i);
      expect(t, p).toMatch(/as reported|taught as report|call it reported|Treat all of this as reported/i);
      expect(t, `${p} discloses the model maker`).toMatch(/(makes|maker of) the (A\.I\. )?model that (helped|assisted)/i);
    }
  });

  it('no market figure is stated as measured', () => {
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/measured[^.]{0,80}(thirteen|percent|bitcoin|shares)/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, a key, a curve or the deploy host
// changed: edit the words in scripts/sov113-fill.mjs and run it with --rebuild
// so the page keeps telling the truth, in either direction (DR-0100). A change
// that makes a key post-quantum is the good kind of failure here.
// -----------------------------------------------------------------------------
function filesUnder(dir, re) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.') || name === '__tests__') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p, re));
    else if (re.test(name)) out.push(p);
  }
  return out;
}

describe('our own house: every claim the lesson makes about our keys is still true of the repository', () => {
  it('the store signing key is RSA-2048 on a twenty-five-year certificate', () => {
    const s = src('app/src/lib/store-signing.js');
    expect(s).toMatch(/forge\.pki\.rsa\.generateKeyPair\(\{ bits: 2048 \}\)/);
    expect(s).toMatch(/25 \* 365 \* 24 \* 3600 \* 1000/);
    expect(MODULE.lesson).toMatch(/The key that signs this app's store updates is RSA-2048/);
    expect(MODULE.lesson).toMatch(/certificate meant to last twenty-five years/);
  });

  it('direct messages agree their key by ECDH on P-256 and lock the words with AES-256-GCM', () => {
    const s = src('app/src/lib/dm-encryption.js');
    expect(s).toMatch(/const ECDH_PARAMS = \{ name: 'ECDH', namedCurve: 'P-256' \}/);
    expect(s).toMatch(/const AES_PARAMS = \{ name: 'AES-GCM', length: 256 \}/);
    expect(MODULE.lesson).toMatch(/on the P-256 elliptic curve, then lock the words with AES-256/);
  });

  it('passkeys register ES256 and RS256', () => {
    const s = src('app/src/lib/webauthn.js');
    expect(s).toMatch(/const ALG_ES256 = -7;/);
    expect(s).toMatch(/const ALG_RS256 = -257;/);
    expect(MODULE.lesson).toMatch(/sign with P-256 or, as a fallback, with RSA/);
  });

  it('no post-quantum algorithm is named anywhere in the app source', () => {
    const hits = filesUnder(join(REPO, 'app', 'src'), /\.(js|jsx|mjs)$/)
      // 2026-12-14 (DR-1865): sov121 is the first per-file week (DR-1830) to teach
      // post-quantum in its prose. A week file is lesson text, as the class file it
      // replaces is, so sovereign-ai-lessons/ joins the lesson-text exclusions; the
      // claim about the app's CODE is unchanged (sov121 pins dm-encryption.js itself).
      .filter((p) => !/-class\.js$|-course(-part\d+)?\.js$|living-lessons|sovereign-ai-lessons/.test(p))
      .filter((p) => /ML-KEM|ML-DSA|SLH-DSA|Kyber|Dilithium|X25519MLKEM|post-quantum/i.test(readFileSync(p, 'utf8')));
    expect(hits).toEqual([]);
    expect(MODULE.lesson).toMatch(/no post-quantum method is named anywhere in the app/);
  });

  it('the site deploys to Cloudflare Pages, the company whose chief executive called it not a drill', () => {
    expect(src('.github/workflows/deploy-cloudflare-pages.yml')).toMatch(/pages deploy dist --project-name=poetech-app/);
    expect(MODULE.lesson).toMatch(/The site is served through the same company/);
  });

  it('this lesson changed none of the key code: it names the exposure, and the move is its own decision', () => {
    expect(MODULE.lesson).toMatch(/This lesson does not change that code/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov113-fill.mjs');
    expect(g).toMatch(/1a24625d17277cf9/);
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
    // MEASURED 2026-12-08 by scripts/sov113-fill.mjs: adult 2,268 prose words;
    // child 0.523 / youth 0.610 / teen 0.619 / senior 0.791; grades 1.52 <
    // 4.42 < 5.70 < 8.82. Pinned with tolerance.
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
