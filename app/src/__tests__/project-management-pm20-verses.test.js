// @vitest-environment node
// =============================================================================
// project-management-pm20-verses — the gate for pm20, "A man set under authority"
// =============================================================================
// WHO TAUGHT THIS: NOBODY. Gmail thread `1a17ed7b8e867d36`, the IT Brew
// newsletter of 2026-10-27 (Morning Brew), forwarded by Darrell that day at
// 19:30 UTC (2:30 PM Central) with one word, Lessons. The forward is a TEASER:
// each item gives its opening paragraphs and a link, and itbrew.com was refused
// by this session's network, so every claim is taught as reported.
//
// Modelled on the pm19 gate (wide on purpose, DR-1467) AND mounted on the shared
// per-lesson checks of helpers/living-lesson-gate.js (DR-1477): the spine in
// every place, verbatim quotations, no bare quotes, our voice, the adversary,
// the three directions, band shares, overlap, the ladder, ten questions, two
// parables (one light, one solemn) each on a verse that resolves.
//
// WHAT THIS GATE DOES NOT COVER (DR-0076 §8): it proves each quotation is the
// verse it names, not that it was the right verse for the point.
//
// Recorded as DR-1737. Built by scripts/pm20-fill.mjs; every quotation was
// filled from app/public/bible/kjv and never typed (DR-0456 / DR-1468).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECT_MANAGEMENT_MODULES, PROJECT_MANAGEMENT_META } from '../lib/project-management-course.js';
import { fourBandFaults, fk, overlapOf, FOUR_BANDS } from './fixtures/four-band-ladder.js';
import { hasAllThreeEverywhere, placesMissingDirections, missingDirections } from '../lib/talk-together.js';
import { quotesTheWord, lessonBodies } from '../lib/lesson-completeness.js';
import { lessonGateFaults } from './helpers/living-lesson-gate.js';
import { processLanguage, PROCESS_RE } from '../lib/process-language.js';

const ID = 'pm20-a-man-set-under-authority';
const PREV = 'pm19-let-these-also-first-be-proved';
const THREAD = '1a17ed7b8e867d36';
const M = PROJECT_MANAGEMENT_MODULES.find((m) => m.id === ID);

/** EVERY string in the module, at any depth, with the path it sits at. */
function deepStrings(value, path = '$', out = []) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => deepStrings(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) deepStrings(v, `${path}.${k}`, out);
  }
  return out;
}

const ALL = () => deepStrings(M);
const READER_PLACES = () => ({ lesson: M.lesson, ...M.levels });

// A Scripture span is a quotation followed immediately by its reference (DR-0402).
const SPAN = /"([^"]+)"\s*\(((?:[1-3]\s)?[A-Z][A-Za-z]+(?:\s[A-Z][A-Za-z]+)*)\s(\d+):(\d+)\)/g;

const spans = () => ALL().flatMap(([path, text]) => [...String(text).matchAll(SPAN)].map((m) => [path, m[1], m[2], Number(m[3]), Number(m[4])]));

const KJV = join(process.cwd(), 'public', 'bible', 'kjv');
const cache = new Map();

function bookFile(book) {
  const k = String(book).replace(/\s+/g, '');
  if (existsSync(join(KJV, `${k}.json`))) return k;
  if (existsSync(join(KJV, `${k}s.json`))) return `${k}s`;
  return null;
}

function corpusVerse(book, chapter, verse) {
  const f = bookFile(book);
  if (!f) throw new Error(`no corpus file for book "${book}"`);
  if (!cache.has(f)) cache.set(f, JSON.parse(readFileSync(join(KJV, `${f}.json`), 'utf8')));
  const ch = cache.get(f).chapters[chapter - 1];
  return (ch && ch[verse - 1]) || null;
}

// Our prose only: quotations removed, then split into sentences.
const ourVoice = (t) => String(t).replace(/"[^"]*"/g, ' ');
const sentences = (t) => ourVoice(t).split(/(?<=[.!?])\s+/);
const FIGURE = /\d\s?%|\bper ?cent\b/i;
const REPORTER = /\b(?:The Register|survey|Gartner|IT Brew)\b/;

const SPINE = [
  ['Luke 5:10', 'from henceforth thou shalt catch men'],
  ['Luke 7:8', 'For I also am a man set under authority, having under me soldiers'],
  ['Luke 14:32', 'while the other is yet a great way off, he sendeth an ambassage'],
  ['Luke 5:37', 'And no man putteth new wine into old bottles'],
  ['Nehemiah 4:19', 'The work is great and large, and we are separated upon the wall'],
  ['John 1:29', 'Behold the Lamb of God'],
];

describe('pm20 exists, is whole, and sits after pm19', () => {
  it('the module is in PROJECT_MANAGEMENT_MODULES with an adult lesson and all four bands', () => {
    expect(M, `${ID} must be in PROJECT_MANAGEMENT_MODULES`).toBeTruthy();
    for (const b of FOUR_BANDS) expect(typeof M.levels[b], b).toBe('string');
    expect(M.lesson.length).toBeGreaterThan(8000);
  });

  it('the splice left no hole and no duplicate, and pm20 follows pm19 (contiguous weeks)', () => {
    expect(PROJECT_MANAGEMENT_MODULES.every((m) => m && typeof m.id === 'string')).toBe(true);
    const ids = PROJECT_MANAGEMENT_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.indexOf(PREV)).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf(ID)).toBe(ids.indexOf(PREV) + 1);
    expect(ids.indexOf(ID) + 1).toBe(20);
  });

  it('the course header tracks the module count rather than a literal (DR-0677)', () => {
    expect(PROJECT_MANAGEMENT_META.weeks).toBe(PROJECT_MANAGEMENT_MODULES.length);
  });

  it('it names the Gmail thread and the forward time, so the repo is a second witness (DR-1414)', () => {
    expect(M.bigIdea).toContain(THREAD);
    expect(M.bigIdea).toMatch(/2026-10-27 at 19:30 UTC \(2:30 PM Central\)/);
    expect(M.lesson).toMatch(/2026-10-27 at 19:30 UTC/);
  });

  it('it says plainly that nobody taught it (DR-0719)', () => {
    expect(M.bigIdea).toMatch(/WHO TAUGHT THIS: NOBODY/);
    expect(M.lesson).toMatch(/WHO TAUGHT THIS: NOBODY/);
  });
});

describe('the shared per-lesson gate (helpers/living-lesson-gate.js, DR-1477)', () => {
  const faults = lessonGateFaults(M, { spine: SPINE, questions: 10 });
  for (const [name, list] of Object.entries(faults)) {
    it(`${name}: no faults`, () => {
      expect(list, list.join('\n')).toEqual([]);
    });
  }

  it('PROVEN TO CATCH: drop one spine verse from one band and the spine check names that band', () => {
    const teen = M.levels.teen.split(SPINE[1][1]).join('a soldier');
    const named = lessonGateFaults({ ...M, levels: { ...M.levels, teen } }, { spine: SPINE }).spine;
    expect(named).toEqual(['teen drops Luke 7:8']);
  });
});

describe('every quoted span anywhere in the module is the corpus verse, verbatim', () => {
  it('the sweep reads a real number of spans, so it cannot pass by checking nothing (DR-0076 §3)', () => {
    expect(spans().length).toBeGreaterThan(150);
  });

  it('the book list is DERIVED from the module and every derived book opens (DR-1467 case 2)', () => {
    const books = [...new Set(spans().map(([, , b]) => b))].sort();
    expect(books.length).toBeGreaterThan(12);
    expect(books.filter((b) => !bookFile(b))).toEqual([]);
  });

  it('the Psalm / Psalms spelling is handled, proved against the corpus (DR-1467 case 3)', () => {
    expect(bookFile('Psalm')).toBe('Psalms');
    expect(spans().some(([, , b]) => b === 'Psalms')).toBe(true);
  });

  it('each span equals its own named verse exactly — not merely found somewhere', () => {
    const bad = spans()
      .filter(([, quoted, b, c, v]) => corpusVerse(b, c, v) !== quoted)
      .map(([path, quoted, b, c, v]) => `${path} :: ${b} ${c}:${v} :: ${quoted.slice(0, 70)}`);
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('every reader place quotes Scripture of its own, so none passes on another’s back', () => {
    const byPlace = {};
    for (const [path] of spans()) byPlace[path] = (byPlace[path] || 0) + 1;
    for (const p of ['$.lesson', '$.levels.child', '$.levels.youth', '$.levels.teen', '$.levels.senior']) {
      expect(byPlace[p] || 0, `${p} quotes no Scripture with a reference`).toBeGreaterThan(20);
    }
  });

  it('PROVEN TO CATCH: one altered word and a wrong verse are each rejected', () => {
    const [, quoted, b, c, v] = spans()[0];
    expect(corpusVerse(b, c, v)).toBe(quoted);
    expect(corpusVerse(b, c, v)).not.toBe(quoted.replace(/\b(\w+)\b/, 'notaword'));
    const neighbour = corpusVerse(b, c, v + 1) || corpusVerse(b, c, Math.max(1, v - 1));
    expect(neighbour).not.toBe(quoted);
  });

  it('PROVEN TO CATCH: the DR-0456 apostrophe class — Luke 7:2 carries U+2019 and is quoted as the corpus has it', () => {
    const curly = spans().find(([, , b, c, v]) => b === 'Luke' && c === 7 && v === 2);
    expect(curly, 'Luke 7:2 is quoted here').toBeTruthy();
    expect(curly[1]).toContain('’');
    expect(corpusVerse('Luke', 7, 2)).not.toBe(curly[1].replace(/’/g, "'"));
  });

  it('EVERY body hands the reader a verse WITH its reference beside it (DR-0402)', () => {
    const bodies = lessonBodies(M);
    expect(bodies.length).toBe(5);
    expect(bodies.filter((b) => !quotesTheWord({ lesson: b })).length).toBe(0);
  });
});

describe('anchor.ref names every verse the lesson stands on, and nothing more (DR-0734)', () => {
  const anchorRefs = () =>
    M.anchor.ref
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

  it('it is derived, not typed: every anchor reference resolves in the corpus', () => {
    const bad = anchorRefs().filter((r) => {
      const m = /^(.+?)\s+(\d+):(\d+)$/.exec(r);
      return !m || !corpusVerse(m[1], Number(m[2]), Number(m[3]));
    });
    expect(bad).toEqual([]);
    expect(anchorRefs().length).toBeGreaterThan(35);
  });

  it('every verse quoted in a reader place is on the anchor, and nothing on the anchor goes unquoted', () => {
    const onAnchor = new Set(anchorRefs());
    const quotedInReader = new Set(
      spans()
        .filter(([path]) => path === '$.lesson' || path.startsWith('$.levels.'))
        .map(([, , b, c, v]) => `${b} ${c}:${v}`)
    );
    expect([...quotedInReader].filter((r) => !onAnchor.has(r))).toEqual([]);
    expect(anchorRefs().filter((r) => !quotedInReader.has(r))).toEqual([]);
    expect(new Set(anchorRefs()).size).toBe(anchorRefs().length);
  });
});

describe('the four bands clear the ladder, measured not claimed', () => {
  it('shares, reading ladder, child ceiling and differentiation all pass', () => {
    expect(fourBandFaults(M)).toEqual([]);
  });

  it('the ladder is monotone and each band sits under its own ceiling', () => {
    const t = READER_PLACES();
    expect(fk(t.child)).toBeLessThan(fk(t.youth));
    expect(fk(t.youth)).toBeLessThan(fk(t.teen));
    expect(fk(t.teen)).toBeLessThan(fk(t.senior));
    expect(fk(t.child)).toBeLessThanOrEqual(5.0);
    expect(fk(t.teen)).toBeLessThanOrEqual(6.0);
    expect(fk(t.senior)).toBeLessThanOrEqual(10.0);
  });

  it('no band is a truncation or a re-wording of another, nor of the adult lesson', () => {
    const t = READER_PLACES();
    const keys = Object.keys(t);
    for (let i = 0; i < keys.length; i += 1) {
      for (let j = i + 1; j < keys.length; j += 1) {
        expect(overlapOf(t[keys[i]], t[keys[j]]), `${keys[i]} vs ${keys[j]}`).toBeLessThan(0.25);
      }
    }
  });
});

describe('every reader place carries its own close (DR-0733 / DR-0795)', () => {
  it('every reader place ends in TALK ABOUT IT TOGETHER and sends the reader all three ways', () => {
    for (const [place, text] of Object.entries(READER_PLACES())) {
      expect(text.slice(-2600), `${place}'s close is not at its close`).toMatch(/TALK ABOUT IT TOGETHER/);
      expect(text, `${place}`).toMatch(/Deuteronomy 6:7/);
      expect(text, `${place}`).toMatch(/one friend this week/i);
      expect(text, `${place}`).toMatch(/teach (?:them|each other) one verse/i);
    }
    expect(placesMissingDirections(M)).toEqual([]);
    expect(hasAllThreeEverywhere(M)).toBe(true);
  });

  it('PROVEN TO CATCH: strip ONE band’s friend line and the per-band check names that band', () => {
    const youth = M.levels.youth.replace(/Then ask a friend this:[^]*?Teach each other one verse\./, 'Then carry on.');
    expect(youth).not.toBe(M.levels.youth);
    const named = placesMissingDirections({ ...M, levels: { ...M.levels, youth } });
    expect(named.map((x) => x.place)).toEqual(['youth']);
    expect(missingDirections('')).toEqual(['parents', 'children', 'friends']);
  });

  it('the close confesses Jesus as the Lamb and the Eternal Son of Yahweh, in every reader place', () => {
    for (const [place, text] of Object.entries(READER_PLACES())) {
      expect(text, place).toMatch(/the Lamb, "[^"]+" \(John 1:29\) the Eternal Son of Yahweh/);
    }
  });
});

describe('every claim is attributed, and the errand stays out of the prose (DR-0100 / DR-1689)', () => {
  it('no reader-facing field hands the reader our research errand (DR-1689)', () => {
    expect(processLanguage(M)).toEqual([]);
    expect(PROCESS_RE.test('WHAT WE COULD NOT CHECK AT THE SOURCE.'), 'PROVEN TO CATCH: the old shut-road heading').toBe(true);
  });

  it('provenance lives in sources, not in the prose (DR-1689)', () => {
    expect(Array.isArray(M.sources) && M.sources.length).toBeTruthy();
    expect(M.sources[0].publisher).toMatch(/IT Brew/);
    expect(M.sources[0].read).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('every sentence that carries a figure names who reported it, anywhere in the module', () => {
    const faults = [];
    for (const [path, text] of ALL()) {
      for (const s of sentences(text)) if (FIGURE.test(s) && !REPORTER.test(s)) faults.push(`${path} :: ${s.slice(0, 90)}`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
    expect(M.lesson).toMatch(/The Register reports a survey[^]{0,200}28%/);
  });

  it('PROVEN TO CATCH: an orphan figure is named, a tiered one is not', () => {
    const orphan = (s) => sentences(s).filter((x) => FIGURE.test(x) && !REPORTER.test(x));
    expect(orphan('Companies spend 28% of the budget on upgrades.')).toHaveLength(1);
    expect(orphan('The Register reports a survey finding 28% goes to upgrades.')).toHaveLength(0);
  });

  it('every person quoted is told as reported to IT Brew, never put in double quotes', () => {
    expect(M.lesson).toMatch(/An engineering director told IT Brew/);
    expect(M.lesson).toMatch(/A chief information officer told IT Brew/);
    expect(M.lesson).toMatch(/an IT services chief told IT Brew/);
    for (const [path, text] of ALL()) expect(ourVoice(text), path).not.toMatch(/Hunger Games|totally different job that most people/);
  });

  it('the house’s own old system and its own loss-cutting brake are named, measured from the repo', () => {
    expect(M.lesson).toMatch(/app\/functions\/n8n/);
    expect(existsSync(join(process.cwd(), 'functions', 'n8n'))).toBe(true);
    expect(M.lesson).toMatch(/docs\/00-foundations\/_root\/LESSONS-LEARNED\.md/);
    const ll = readFileSync(join(process.cwd(), '..', 'docs', '00-foundations', '_root', 'LESSONS-LEARNED.md'), 'utf8');
    expect(ll).toMatch(/2026-06-06/);
    expect(ll).toMatch(/a budget/);
  });
});

describe('Word first, and the seam is its own (DR-0127 / DR-0610)', () => {
  it('the industry terms are named, second, after the verse they name', () => {
    expect(M.lesson.indexOf('(Luke 5:10)')).toBeLessThan(M.lesson.indexOf('player-coach'));
    expect(M.lesson.indexOf('(Luke 7:8)')).toBeLessThan(M.lesson.indexOf('span of control'));
    expect(M.lesson.indexOf('(Luke 14:32)')).toBeLessThan(M.lesson.indexOf('sunk cost fallacy'));
    expect(M.lesson.indexOf('(Luke 5:38)')).toBeLessThan(M.lesson.indexOf('strangler pattern'));
  });

  it('it names the earlier lesson it builds past (pm2, Jethro) rather than re-teaching it', () => {
    expect(M.lesson).toMatch(/This course's second lesson taught Jethro's counsel/);
    expect(M.anchor.ref).not.toMatch(/Exodus 18/);
  });

  it('the seam is new: no other lesson in this course stands on Luke 7:8, Luke 5:10, Luke 14:32 or Luke 5:37', () => {
    const others = PROJECT_MANAGEMENT_MODULES.filter((m) => m.id !== ID);
    for (const ref of ['Luke 7:8', 'Luke 5:10', 'Luke 14:32', 'Luke 5:37']) {
      const re = new RegExp(`(^|; )${ref}(;|$)`);
      expect(
        others.filter((m) => re.test(m.anchor.ref || '')).map((m) => m.id),
        ref
      ).toEqual([]);
    }
  });

  it('it does not re-preach its siblings: no pm2, pm12 or pm18 anchor verse is on this anchor', () => {
    const mine = M.anchor.ref;
    for (const ref of ['Exodus 18:18', 'Exodus 4:2', 'Mark 3:14', '1 Samuel 16:7', 'Matthew 7:20']) {
      expect(mine, ref).not.toMatch(new RegExp(`(^|; )${ref}(;|$)`));
    }
  });
});

describe('typographic theology is kept, in our voice and not inside a quotation (CLAUDE.md, DR-0210)', () => {
  it('no name of the Godhead is lowered in our own voice, anywhere in the module', () => {
    const bad = [];
    for (const [path, text] of ALL()) {
      const v = ourVoice(text);
      for (const name of ['yahweh', 'jesus', 'christ', 'holy spirit', 'holy ghost']) {
        for (const m of v.matchAll(new RegExp(`(^|[^A-Za-z])${name}\\b`, 'g'))) bad.push(`${path} :: ${m[0].trim()}`);
      }
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('our voice says Yahweh, and the KJV’s own God / the LORD is left exactly as written inside quotations', () => {
    expect((M.lesson.match(/Yahweh/g) || []).length).toBeGreaterThanOrEqual(2);
    const quoted = spans()
      .map(([, q]) => q)
      .join(' ');
    expect(quoted).toMatch(/\bthe LORD\b/);
    expect(quoted).not.toMatch(/Yahweh/);
  });

  it('no reader place, bigIdea or theme recites a decision record (DR-1467)', () => {
    expect(M.bigIdea).not.toMatch(/\bDR-\d{3,4}\b/);
    expect(M.anchor.theme).not.toMatch(/\bDR-\d{3,4}\b/);
    for (const [place, text] of Object.entries(READER_PLACES())) expect(text, place).not.toMatch(/\bDR-\d{3,4}\b/);
  });
});
