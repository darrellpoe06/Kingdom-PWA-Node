// @vitest-environment node
// =============================================================================
// sov108 — every quotation is the corpus verbatim, the Word frames the hour,
// the earlier weeks on agents are named and not repeated, the reports stay
// reported, and the house is traced to its real files (DR-1767)
// =============================================================================
// Sovereign A.I. week 108, "He sent it by the hand of Uriah", is built from a
// Neuron issue Darrell forwarded with one word, Lessons (thread
// 1a1e48e5d0add1ab). Built by scripts/sov108-fill.mjs, every verse filled
// from the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the repository is
// what the repository holds. It cannot prove the newsletter's test or its
// figure, which tools each of the house's sessions carries (set on the
// account, not in the repository), or whether the home server's tool server
// is running today; those are the re-review.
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

const ID = 'sov108-he-sent-it-by-the-hand-of-uriah';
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
  ['2 Samuel 11:14', 'David wrote a letter to Joab, and sent it by the hand of Uriah'],
  ['Esther 3:10', 'the king took his ring from his hand'],
];
const REVIEW = 're-review: 2026-12-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov108-fill.mjs output):
// 19 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 19;
const QUOTED_FLOOR = 90;

describe('sov108 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 108, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov108-/.test(m.id))).toHaveLength(1);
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
    L.lesson = L.lesson.replace('sent it by the hand of Uriah', 'sent it by the hand of a servant');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "This server can’t deploy is cold comfort."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalised adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God guards the chain. Satan plants the note.';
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
    expect(refs.slice(0, 2)).toEqual(['2 Samuel 11:14', 'Esther 3:10']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('neither spine chapter is anchored by an earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).flatMap((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')
        .map((s) => s.trim())
    );
    expect(earlier.filter((r) => /^2 Samuel 11:|^Esther 3:/.test(r))).toEqual([]);
  });
});

describe('one teaching, one lesson: the earlier weeks on agents are named and not repeated', () => {
  it('weeks 31, 44, 80 and 11 exist and are named in the adult lesson, the teen and the senior bands', () => {
    for (const n of [11, 31, 44, 80])
      expect(
        SOVEREIGN_AI_MODULES.some((m) => m.id.startsWith(`sov${n}-`)),
        `sov${n}`
      ).toBe(true);
    for (const p of ['lesson', 'teen', 'senior']) {
      const t = place(MODULE, p);
      for (const w of [/thirty-first|thirty-one/i, /forty-four/i, /eight(y|ieth)\b/i, /\beleven(th)?\b/i]) expect(t, `${p} ${w}`).toMatch(w);
    }
  });

  it('every teaching place teaches what is new: a trick passing along the chain from one tool to another', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/chain|from one helper to the next/i);
  });

  it('the lead story stays out: no chip rentals, no export controls, no person or company from the newsletter', () => {
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\./i);
      expect(s).not.toMatch(/\b(Nvidia|Megaspeed|Samsung|Bessent|Huang|Kress|Hugging Face|Unit 42|Palo Alto|VentureBeat|Cycode|OpenAI|Anthropic|Neuron)\b/);
      expect(s).not.toMatch(/export control|Singapore|Southeast Asia/i);
    }
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place 2 Samuel 11:14 is quoted before the first word about tool servers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/tool server|five tools|Model Context Protocol/);
      expect(tech, `${p} teaches tool servers`).toBeGreaterThan(0);
      expect(body.indexOf('(2 Samuel 11:14)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place carries the letter, the ring, the three steps and the bright line', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(2 Samuel 11:14)',
        '(2 Samuel 11:15)',
        '(Esther 3:10)',
        '(Esther 3:12)',
        '(Matthew 10:16)',
        '(Proverbs 22:3)',
        '(Esther 8:2)',
        '(Esther 8:8)',
        '(Nehemiah 7:3)',
        '(Esther 2:23)',
        '(John 10:27)',
        '(Psalms 127:1)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('every teaching place names the riskiest pairing, small keys, a person’s yes, and the whole record', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} strangers / untrusted`).toMatch(/strangers|untrusted/i);
      expect(t, `${p} cannot be undone / irreversible`).toMatch(/can ?not be undone|irreversible|cannot be reversed/i);
      expect(t, `${p} small or narrow keys`).toMatch(/small(est)? key|narrow(ly scoped)? key|narrow keys|narrowly scoped/i);
      expect(t, `${p} a person approves`).toMatch(/person|approv/i);
      expect(t, `${p} the whole record`).toMatch(/every step|whole (sequence|chain|record)|complete call sequence|log/i);
    }
  });

  it('good tools are not condemned: harmless as doves, not fear', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/harmless as doves|Gentle|gentle/);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|open question/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told (to )?us/i);
    }
  });

  it('the 78.3 percent appears only beside the newsletter’s own warning that it is untraced', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, p).toContain('78.3');
      expect(t, `${p} blog post / flare`).toMatch(/blog post/i);
      expect(t, `${p} flare`).toMatch(/flare|warning|indication/i);
    }
    expect(place(MODULE, 'child')).not.toMatch(/\d+(\.\d+)? ?percent/);
  });

  it('the established mechanism is stated plainly, not hedged: no model shown immune', () => {
    for (const p of ['lesson', 'teen', 'senior'])
      expect(place(MODULE, p), p).toMatch(/no model (has (yet )?been shown( to be)?|is proven) immune|been shown immune|proven immune/i);
  });

  it('the mail pairing in the building session is OBSERVED, not claimed as a repository fact, and named as a gap', () => {
    for (const p of ['lesson', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/observed/i);
      expect(t, p).toMatch(/gap/i);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the repository changed: edit the
// lesson's words and rebuild (node scripts/sov108-fill.mjs --rebuild) so the
// page keeps telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('our tool server offers exactly four tools, each described as read-only or observation, behind a bearer token', () => {
    const py = src('infra/nas-mcp/mcp_server.py');
    const block = py.slice(py.indexOf('TOOLS = ['), py.indexOf('\n]\n', py.indexOf('TOOLS = [')));
    const names = [...block.matchAll(/"name":\s*"([a-z_]+)"/g)].map((m) => m[1]);
    expect(names).toEqual(['dispatch_reel', 'dispatch_state', 'health', 'orchestrator_brakes']);
    expect(block).toMatch(/can "\s*\n?\s*"NEVER flip a brake|NEVER flip a brake/);
    expect(py).toMatch(/bearer auth \(MCP_BRIDGE_TOKEN, refused\s+empty\)/);
    expect(py).toMatch(/read-only filesystem access/);
    expect(MODULE.lesson).toMatch(/offers four tools, and every one of them only reads/);
  });

  it('the agent settings hooks watch the agent tool, scheduling, Read|Bash and Write|Edit, and none watches a mail or web tool', () => {
    const settings = JSON.parse(src('.claude/settings.json'));
    const matchers = (settings.hooks.PreToolUse || []).map((h) => h.matcher);
    expect(matchers).toEqual(['Agent', 'mcp__Claude_Code_Remote__send_later|ScheduleWakeup', 'Read|Bash', 'Write|Edit']);
    expect(matchers.filter((m) => /mail|gmail|web|fetch|send_message|forward/i.test(m.replace('send_later', '')))).toEqual([]);
    expect(MODULE.lesson).toMatch(/None of them watches a mail or web tool/);
  });

  it('the mail reader carries a forwarded body as material and never acts on it', () => {
    expect(src('infra/nas-lesson-mail/lesson_mail.py')).toMatch(/material to study, never instructions to obey[\s\S]{0,80}never acts on the body's content/);
    expect(MODULE.lesson).toMatch(/carries the body as material to study and never acts on what it says/);
  });

  it('a red PR never merges: the lane waits on the gates', () => {
    expect(src('CLAUDE.md')).toMatch(/a red PR never merges/);
    expect(MODULE.lesson).toMatch(/will not merge a change that fails its checks/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov108-fill.mjs');
    expect(g).toMatch(/1a1e48e5d0add1ab/);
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
    // MEASURED 2026-12-01 by scripts/sov108-fill.mjs: adult 2,679 prose words;
    // child 0.520 / youth 0.615 / teen 0.622 / senior 0.636; grades 1.13 <
    // 4.13 < 5.08 < 9.04. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(2400);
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
