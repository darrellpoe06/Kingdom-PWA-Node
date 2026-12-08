// @vitest-environment node
// =============================================================================
// project-management-pm22-verses — the gate for pm22, "Draw it out"
// =============================================================================
// WHERE IT CAME FROM: a lesson row Darrell sent through the app's lesson door
// (row 65241324-4953-4336-a2cf-df3d9965add1), his own account of a meeting at
// work with an assistant's reflection pasted beneath. A personal work story, so
// it is taught generically: no person, office, unit, product, employer or date.
//
// Modelled on the pm21 gate (wide on purpose, DR-1467) AND mounted on the shared
// per-lesson checks of helpers/living-lesson-gate.js (DR-1477).
//
// WHAT THIS GATE DOES NOT COVER (DR-0076 §8): it proves each quotation is the
// verse it names, not that it was the right verse for the point.
//
// Recorded as DR-1827. Built by scripts/pm22-fill.mjs; every quotation was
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

const ID = 'pm22-draw-it-out-the-question-under-the-question';
const PREV = 'pm21-be-not-ye-called-rabbi';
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

const SPINE = [
  ['Proverbs 20:5', 'a man of understanding will draw it out'],
  ['Exodus 33:11', 'departed not out of the tabernacle'],
  ['1 Corinthians 12:21', 'I have no need of thee'],
  ['Numbers 11:29', 'that all the LORD’s people were prophets'],
  ['Psalms 78:6', 'That the generation to come might know them'],
  ['John 1:29', 'Behold the Lamb of God'],
];

describe('pm22 exists, is whole, and sits after pm21', () => {
  it('the module is in PROJECT_MANAGEMENT_MODULES with an adult lesson and all four bands', () => {
    expect(M, `${ID} must be in PROJECT_MANAGEMENT_MODULES`).toBeTruthy();
    for (const b of FOUR_BANDS) expect(typeof M.levels[b], b).toBe('string');
    expect(M.lesson.length).toBeGreaterThan(8000);
  });

  it('the splice left no hole and no duplicate, and pm22 follows pm21 (contiguous weeks)', () => {
    expect(PROJECT_MANAGEMENT_MODULES.every((m) => m && typeof m.id === 'string')).toBe(true);
    const ids = PROJECT_MANAGEMENT_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.indexOf(PREV)).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf(ID)).toBe(ids.indexOf(PREV) + 1);
    expect(ids.indexOf(ID) + 1).toBe(22);
  });

  it('the course header tracks the module count rather than a literal (DR-0677)', () => {
    expect(PROJECT_MANAGEMENT_META.weeks).toBe(PROJECT_MANAGEMENT_MODULES.length);
  });

  it('it says where it came from, and names no person, office, unit, product, employer or date (lesson-row privacy)', () => {
    expect(M.bigIdea).toMatch(/WHERE THIS CAME FROM: Darrell/);
    expect(M.lesson).toMatch(/WHERE THIS CAME FROM\. Darrell sent this through the lesson door of this app/);
    // sources[].read is the day this lesson was built, not a date from the story.
    const all = ALL()
      .filter(([path]) => !path.startsWith('$.sources'))
      .map(([, t]) => ourVoice(t))
      .join(' ');
    expect(all).not.toMatch(/\b20\d\d-\d\d-\d\d\b/);
    expect(all).not.toMatch(/\b(?:CRM|Salesforce|HubSpot|Dynamics|University|College|Institute)\b/);
    expect(all).not.toMatch(/https?:\/\//);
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
    const teen = M.levels.teen.split(SPINE[1][1]).join('went home');
    const named = lessonGateFaults({ ...M, levels: { ...M.levels, teen } }, { spine: SPINE }).spine;
    expect(named).toEqual(['teen drops Exodus 33:11']);
  });
});

describe('every quoted span anywhere in the module is the corpus verse, verbatim', () => {
  it('the sweep reads a real number of spans, so it cannot pass by checking nothing (DR-0076 §3)', () => {
    expect(spans().length).toBeGreaterThan(130);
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
      expect(byPlace[p] || 0, `${p} quotes no Scripture with a reference`).toBeGreaterThan(35);
    }
  });

  it('PROVEN TO CATCH: one altered word and a wrong verse are each rejected', () => {
    const [, quoted, b, c, v] = spans()[0];
    expect(corpusVerse(b, c, v)).toBe(quoted);
    expect(corpusVerse(b, c, v)).not.toBe(quoted.replace(/\b(\w+)\b/, 'notaword'));
    const neighbour = corpusVerse(b, c, v + 1) || corpusVerse(b, c, Math.max(1, v - 1));
    expect(neighbour).not.toBe(quoted);
  });

  it('PROVEN TO CATCH: the DR-0456 apostrophe class — Numbers 11:29 carries U+2019 and is quoted as the corpus has it', () => {
    const curly = spans().find(([, , b, c, v]) => b === 'Numbers' && c === 11 && v === 29);
    expect(curly, 'Numbers 11:29 is quoted here').toBeTruthy();
    expect(curly[1]).toContain('’');
    expect(corpusVerse('Numbers', 11, 29)).not.toBe(curly[1].replace(/’/g, "'"));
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

describe('the account is tiered, and the errand stays out of the prose (DR-0100 / DR-1689)', () => {
  it('no reader-facing field hands the reader our research errand (DR-1689)', () => {
    expect(processLanguage(M)).toEqual([]);
    expect(PROCESS_RE.test('WHAT WE COULD NOT CHECK AT THE SOURCE.'), 'PROVEN TO CATCH: the old shut-road heading').toBe(true);
  });

  it('provenance lives in sources, with its trust-but-verify note: his account, and a reading taught as a reading', () => {
    expect(Array.isArray(M.sources) && M.sources.length).toBeTruthy();
    expect(M.sources[0].publisher).toMatch(/^Darrell/);
    expect(M.sources[0].read).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(M.sources[0].note).toMatch(/taught as a reading, never as the other person’s own words/);
  });

  it('every reader place says the realization is a reading, not the other person’s words', () => {
    for (const [place, text] of Object.entries(READER_PLACES())) {
      if (place === 'child') continue;
      expect(text, place).toMatch(/a reading/);
    }
    expect(M.lesson).toMatch(/That is a reading of what happened, not the other person's own words/);
  });

  it('his closing aim is rendered for meaning, never put in double quotes (DR-0331)', () => {
    expect(M.lesson).toMatch(/in our words: to make an experience, curated/);
    const quoted = spans()
      .map(([, q]) => q)
      .join(' ');
    expect(quoted).not.toMatch(/curated|independent of the system/);
  });
});

describe('Word first, and the seam is its own (DR-0127 / DR-0610)', () => {
  it('the industry terms are named, second, after the verse they name', () => {
    expect(M.lesson.indexOf('(Proverbs 20:5)')).toBeLessThan(M.lesson.indexOf('requirements elicitation'));
    expect(M.lesson.indexOf('(Exodus 33:11)')).toBeLessThan(M.lesson.indexOf('experiential learning, apprenticeship'));
    expect(M.lesson.indexOf('(1 Corinthians 12:21)')).toBeLessThan(M.lesson.indexOf('the software development lifecycle'));
    expect(M.lesson.indexOf('(Numbers 11:29)')).toBeLessThan(M.lesson.indexOf('communities of practice'));
  });

  it('it names the earlier lessons it builds past (pm3, pm11, pm15) rather than re-teaching them', () => {
    expect(M.lesson).toMatch(/This course's third, eleventh and fifteenth lessons taught nearby ground/);
    for (const ref of ['Exodus 35:34', 'Mark 3:14', '2 Timothy 2:2']) {
      expect(M.anchor.ref, ref).not.toMatch(new RegExp(`(^|; )${ref}(;|$)`));
    }
  });

  it('the seam is new: no other lesson in this course stands on Proverbs 20:5, Exodus 33:11 or Numbers 11:29', () => {
    const others = PROJECT_MANAGEMENT_MODULES.filter((m) => m.id !== ID);
    for (const ref of ['Proverbs 20:5', 'Exodus 33:11', 'Numbers 11:29']) {
      const re = new RegExp(`(^|; )${ref}(;|$)`);
      expect(
        others.filter((m) => re.test(m.anchor.ref || '')).map((m) => m.id),
        ref
      ).toEqual([]);
    }
  });

  it('Numbers 11:29 is read with the request it answers: Joshua’s forbid them (11:28) stands before it', () => {
    expect(M.lesson.indexOf('(Numbers 11:28)')).toBeLessThan(M.lesson.indexOf('(Numbers 11:29)'));
  });

  it('it does not teach that study is wasted, nor pass a verdict on any school, office or person', () => {
    expect(M.lesson).toMatch(/Not that study is wasted/);
    expect(M.lesson).toMatch(/Not a verdict on any school, office or person in the story/);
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
