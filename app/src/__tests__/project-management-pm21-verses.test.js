// @vitest-environment node
// =============================================================================
// project-management-pm21-verses — the gate for pm21, "Be not ye called Rabbi"
// =============================================================================
// WHO TAUGHT THIS: NOBODY. Gmail thread `1a1f08b0a6ba3fec`, the Morning Brew
// newsletter of 2026-11-11, forwarded by Darrell on 2026-11-18 at 21:23 UTC
// (3:23 PM Central) with one word, Lessons. A many-story daily; this lesson
// takes one item, a newsletter platform doing away with internal job titles,
// and every claim about it is taught as Morning Brew reported it.
//
// Modelled on the pm20 gate (wide on purpose, DR-1467) AND mounted on the shared
// per-lesson checks of helpers/living-lesson-gate.js (DR-1477).
//
// WHAT THIS GATE DOES NOT COVER (DR-0076 §8): it proves each quotation is the
// verse it names, not that it was the right verse for the point.
//
// Recorded as DR-1787. Built by scripts/pm21-fill.mjs; every quotation was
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

const ID = 'pm21-be-not-ye-called-rabbi';
const PREV = 'pm20-a-man-set-under-authority';
const THREAD = '1a1f08b0a6ba3fec';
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
const REPORTER = /\b(?:Morning Brew|reported)\b/;

const SPINE = [
  ['Mark 9:34', 'who should be the greatest'],
  ['Matthew 20:24', 'they were moved with indignation against the two brethren'],
  ['Matthew 20:26', 'whosoever will be great among you, let him be your minister'],
  ['Matthew 23:8', 'But be not ye called Rabbi'],
  ['3 John 1:9', 'who loveth to have the preeminence among them'],
  ['John 1:29', 'Behold the Lamb of God'],
];

describe('pm21 exists, is whole, and sits after pm20', () => {
  it('the module is in PROJECT_MANAGEMENT_MODULES with an adult lesson and all four bands', () => {
    expect(M, `${ID} must be in PROJECT_MANAGEMENT_MODULES`).toBeTruthy();
    for (const b of FOUR_BANDS) expect(typeof M.levels[b], b).toBe('string');
    expect(M.lesson.length).toBeGreaterThan(8000);
  });

  it('the splice left no hole and no duplicate, and pm21 follows pm20 (contiguous weeks)', () => {
    expect(PROJECT_MANAGEMENT_MODULES.every((m) => m && typeof m.id === 'string')).toBe(true);
    const ids = PROJECT_MANAGEMENT_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.indexOf(PREV)).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf(ID)).toBe(ids.indexOf(PREV) + 1);
    expect(ids.indexOf(ID) + 1).toBe(21);
  });

  it('the course header tracks the module count rather than a literal (DR-0677)', () => {
    expect(PROJECT_MANAGEMENT_META.weeks).toBe(PROJECT_MANAGEMENT_MODULES.length);
  });

  it('it names the Gmail thread and the forward time, so the repo is a second witness (DR-1414)', () => {
    expect(M.bigIdea).toContain(THREAD);
    expect(M.bigIdea).toMatch(/2026-11-18 at 21:23 UTC \(3:23 PM Central\)/);
    expect(M.lesson).toMatch(/2026-11-18 at 21:23 UTC/);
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
    expect(named).toEqual(['teen drops Matthew 20:24']);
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

  it('PROVEN TO CATCH: the DR-0456 apostrophe class — John 13:14 carries U+2019 and is quoted as the corpus has it', () => {
    const curly = spans().find(([, , b, c, v]) => b === 'John' && c === 13 && v === 14);
    expect(curly, 'John 13:14 is quoted here').toBeTruthy();
    expect(curly[1]).toContain('’');
    expect(corpusVerse('John', 13, 14)).not.toBe(curly[1].replace(/’/g, "'"));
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

  it('provenance lives in sources, not in the prose, with its trust-but-verify note (DR-1689)', () => {
    expect(Array.isArray(M.sources) && M.sources.length).toBeTruthy();
    expect(M.sources[0].publisher).toBe('Morning Brew');
    expect(M.sources[0].read).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(M.sources[0].note).toMatch(/as Morning Brew reported it/);
  });

  it('every sentence that carries a figure names who reported it, anywhere in the module', () => {
    const faults = [];
    for (const [path, text] of ALL()) {
      for (const s of sentences(text)) if (FIGURE.test(s) && !REPORTER.test(s)) faults.push(`${path} :: ${s.slice(0, 90)}`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('the chief executive and the expert are told as reported, never put in double quotes', () => {
    expect(M.lesson).toMatch(/Here is what Morning Brew reported/);
    expect(M.lesson).toMatch(/as Morning Brew reported it: ego comes second, and winning comes first/);
    expect(M.lesson).toMatch(/Morning Brew also quoted an expert/);
    for (const [path, text] of ALL())
      expect(ourVoice(text), path).not.toMatch(/That means slower growth and less revenue|shadow politics are likely to emerge,? ?"/);
    const quoted = spans()
      .map(([, q]) => q)
      .join(' ');
    expect(quoted).not.toMatch(/\b(?:ego|Ego|winning)\b/);
  });

  it('the documented essay is named as documented, and the company figures are tiered as reported', () => {
    expect(M.lesson).toMatch(/Jo Freeman named it in a 1970 essay, The Tyranny of Structurelessness/);
    expect(M.lesson).toMatch(/roughly 130 employees/);
    expect(M.bigIdea).toMatch(/Morning Brew reported/);
  });
});

describe('Word first, and the seam is its own (DR-0127 / DR-0610)', () => {
  it('the trade terms are named, second, after the verse they name', () => {
    expect(M.lesson.indexOf('(Mark 9:34)')).toBeLessThan(M.lesson.indexOf('shadow org chart'));
    expect(M.lesson.indexOf('(Matthew 20:24)')).toBeLessThan(M.lesson.indexOf('internal equity'));
  });

  it('it names the earlier lesson it builds past (pm12, Titles and fruits) rather than re-teaching it', () => {
    expect(M.lesson).toMatch(/This course's twelfth lesson, Titles and fruits/);
    for (const ref of ['1 Samuel 16:7', 'Matthew 7:20', 'Proverbs 27:2', 'Luke 16:10']) {
      expect(M.anchor.ref, ref).not.toMatch(new RegExp(`(^|; )${ref}(;|$)`));
    }
  });

  it('the seam is new: no other lesson in this course stands on Mark 9:34, Matthew 20:24, Matthew 23:8 or 3 John 1:9', () => {
    const others = PROJECT_MANAGEMENT_MODULES.filter((m) => m.id !== ID);
    for (const ref of ['Mark 9:34', 'Matthew 20:24', 'Matthew 23:8', '3 John 1:9']) {
      const re = new RegExp(`(^|; )${ref}(;|$)`);
      expect(
        others.filter((m) => re.test(m.anchor.ref || '')).map((m) => m.id),
        ref
      ).toEqual([]);
    }
  });

  it('Matthew 23:8 is read whole: the scribes who loved the title (23:6-7) stand before it in every place that quotes 23:7', () => {
    expect(M.lesson.indexOf('(Matthew 23:7)')).toBeLessThan(M.lesson.indexOf('(Matthew 23:8)'));
    expect(M.anchor.ref).toMatch(/(^|; )Matthew 23:6(;|$)/);
  });

  it('it does not teach that titles are sin: the Word’s names for the work are on the anchor', () => {
    for (const ref of ['Ephesians 4:11', 'Acts 6:3', 'Romans 13:7']) expect(M.anchor.ref, ref).toMatch(new RegExp(`(^|; )${ref}(;|$)`));
    expect(M.lesson).toMatch(/Not that titles are sin/);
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

  it('our voice says Yahweh, and the KJV’s own God is left exactly as written inside quotations', () => {
    expect((M.lesson.match(/Yahweh/g) || []).length).toBeGreaterThanOrEqual(2);
    const quoted = spans()
      .map(([, q]) => q)
      .join(' ');
    expect(quoted).toMatch(/\bGod\b/);
    expect(quoted).not.toMatch(/Yahweh/);
  });

  it('no reader place, bigIdea or theme recites a decision record (DR-1467)', () => {
    expect(M.bigIdea).not.toMatch(/\bDR-\d{3,4}\b/);
    expect(M.anchor.theme).not.toMatch(/\bDR-\d{3,4}\b/);
    for (const [place, text] of Object.entries(READER_PLACES())) expect(text, place).not.toMatch(/\bDR-\d{3,4}\b/);
  });
});
