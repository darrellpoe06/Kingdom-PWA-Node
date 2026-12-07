// @vitest-environment node
// =============================================================================
// dsi18 — How a link becomes a Word-first lesson
// =============================================================================
// Darrell, 2026-11-30, through the coordinating session, once the builder mend
// landed: one Technology lesson on how a link becomes a Word-first lesson, the
// whole road, Word first, nothing invented.
//
// THIS LESSON'S PARTICULAR DANGER is that it teaches our own pipeline, so a
// sentence that drifts from the code is a false lesson. The reality-trace block
// reads the real files (the research lane, the editor pass, the gates, the
// house's own writer, the row's own report, the requeue migrations, the census
// strip) and requires the lesson's facts to be theirs. Every pin is written as
// a predicate over (lesson, file) and is PROVEN TO CATCH: the same predicate is
// run on a broken lesson or a broken file and must say no.
//
// Quote pairing is done by splitting on the quote character, and the verbatim
// sweep asserts its own count so an empty scan cannot read as a pass.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DATASYSTEMS_MODULES, DATASYSTEMS_META } from '../lib/datasystems-course.js';
import { measureFullness, shortBands, FULL_FLOOR } from '../../../scripts/full-levels.mjs';
import { NEW_LESSON_CHILD_CEILING, measureLesson, isInverted } from '../../../scripts/reading-level.mjs';
import { measureDifferentiation, duplicatedBands, DIFF_CEILING } from '../../../scripts/band-differentiation.mjs';
import { placesMissingDirections, hasAllThree } from '../lib/talk-together.js';
import { formatLessonText } from '../lib/lesson-format.js';
import { elidedQuotations, recitedRecords } from '../../../scripts/quotation-integrity.mjs';
import { unnamedBands } from '../../../scripts/title-in-narrative.mjs';
import { anchorRefs } from '../lib/search-it-out.js';
import { processLanguage } from '../lib/process-language.js';

const ID = 'dsi18-how-a-link-becomes-a-lesson';
const TITLE_OPENING = 'HOW A LINK BECOMES A WORD-FIRST LESSON.';
const BANDS = ['child', 'youth', 'teen', 'senior'];
const L = DATASYSTEMS_MODULES.find((m) => m.id === ID);
const TEXTS = L ? { adult: L.lesson, ...Object.fromEntries(BANDS.map((b) => [b, L.levels[b]])) } : {};
const PLACES = Object.keys(TEXTS);
const ROOT = join(process.cwd(), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

function* strings(node) {
  if (typeof node === 'string') {
    yield node;
    return;
  }
  if (Array.isArray(node)) {
    for (const v of node) yield* strings(v);
    return;
  }
  if (node && typeof node === 'object') {
    for (const v of Object.values(node)) yield* strings(v);
  }
}
const EVERY_STRING = L ? [...strings(L)] : [];

const KJV = join(process.cwd(), 'public', 'bible', 'kjv');
const cache = {};
function chapter(book, ch) {
  const file = join(KJV, `${String(book).replace(/\s+/g, '')}.json`);
  if (!existsSync(file)) return null;
  if (!cache[file]) cache[file] = JSON.parse(readFileSync(file, 'utf8'));
  return cache[file].chapters[Number(ch) - 1] || null;
}
function corpusText(ref) {
  const out = [];
  for (const piece of String(ref)
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)) {
    const m = /^((?:[1-3]\s*)?[A-Za-z]+)\s+(\d+):(\d+)(?:-(\d+))?$/.exec(piece);
    if (!m) return null;
    const chap = chapter(m[1], m[2]);
    if (!chap) return null;
    const to = m[4] ? Number(m[4]) : Number(m[3]);
    for (let v = Number(m[3]); v <= to; v += 1) {
      if (chap[v - 1] == null) return null;
      out.push(chap[v - 1]);
    }
  }
  return out.join(' ');
}
function quotedPairs(text) {
  const parts = String(text).split('"');
  const out = [];
  for (let i = 1; i < parts.length; i += 2) {
    const m = /^\s*\(([^)]+)\)/.exec(parts[i + 1] || '');
    out.push({ inside: parts[i], ref: m ? m[1] : null });
  }
  return out;
}
function verbatimFaults(texts) {
  const faults = [];
  for (const t of texts) {
    for (const { inside, ref } of quotedPairs(t)) {
      if (!ref) continue;
      const verse = corpusText(ref);
      if (verse == null) {
        faults.push(`unresolved reference (${ref})`);
        continue;
      }
      const bare = inside.replace(/^[,;:.\s]+|[,;:\s]+$/g, '');
      if (!verse.includes(bare)) faults.push(`(${ref}) is not the verse: ${inside.slice(0, 70)}`);
    }
  }
  return faults;
}
const referencedCount = (texts) => texts.reduce((n, t) => n + quotedPairs(t).filter((p) => p.ref).length, 0);

// THE SPINE, pinned by literal text read out of the corpus before it was written.
const SPINE = [
  ['Jeremiah 36:18', 'He pronounced all these words unto me with his mouth, and I wrote them with ink in the book'],
  ['Habakkuk 2:2', 'Write the vision, and make it plain upon tables, that he may run that readeth it'],
  ['Proverbs 25:2', 'It is the glory of God to conceal a thing: but the honour of kings is to search out a matter'],
  ['Luke 1:3', 'having had perfect understanding of all things from the very first, to write unto thee in order'],
  [
    'Proverbs 30:5-6',
    'Every word of God is pure: he is a shield unto them that put their trust in him. Add thou not unto his words, lest he reprove thee, and thou be found a liar',
  ],
  ['Nehemiah 8:8', 'So they read in the book in the law of God distinctly, and gave the sense, and caused them to understand the reading'],
  ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
  ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
  ['2 Kings 6:5', 'Alas, master! for it was borrowed'],
  ['Habakkuk 2:3', 'though it tarry, wait for it; because it will surely come, it will not tarry'],
  ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks, and look well to thy herds'],
  ['Jeremiah 36:28', 'Take thee again another roll, and write in it all the former words that were in the first roll'],
  ['Deuteronomy 6:7', 'teach them diligently unto thy children, and shalt talk of them when thou sittest in thine house, and when thou walkest by the way'],
];

describe('dsi18 is in the course, numbered, and whole', () => {
  it('exists exactly once as the eighteenth module with all four bands', () => {
    expect(L, `${ID} is not in the course`).toBeTruthy();
    expect(DATASYSTEMS_MODULES.filter((m) => m.id === ID)).toHaveLength(1);
    expect(DATASYSTEMS_MODULES[17].id).toBe(ID);
    for (const b of BANDS) expect(typeof L.levels[b], b).toBe('string');
  });

  it('the course numbers stay contiguous and the meta counts every module', () => {
    const numbers = DATASYSTEMS_MODULES.map((m) => Number(/^dsi(\d+)-/.exec(m.id)[1])).sort((a, b) => a - b);
    expect(numbers).toEqual(numbers.map((_, i) => i + 1));
    expect(DATASYSTEMS_META.weeks).toBe(DATASYSTEMS_MODULES.length);
    expect(DATASYSTEMS_META.weeks).toBeGreaterThanOrEqual(18);
  });

  it('carries a quiz whose answers are in range, and an anchor whose every reference resolves and is named in the lesson', () => {
    expect(L.quiz.questions.length).toBeGreaterThanOrEqual(5);
    for (const q of L.quiz.questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(String(q.explain).length).toBeGreaterThan(40);
    }
    const refs = anchorRefs(L);
    expect(refs.length).toBe(13);
    for (const r of refs) {
      expect(corpusText(r), `anchor ref ${r}`).not.toBeNull();
      expect(L.lesson.includes(`(${r})`), `anchor ${r} is not named in the lesson`).toBe(true);
    }
  });
});

describe('the road, stage by stage — each said', () => {
  it('the adult lesson walks every stage under its own heading', () => {
    for (const h of [
      'WHY WORD FIRST.',
      'THE LINK ARRIVES.',
      'SPOKEN WORDS BECOME WRITTEN WORDS.',
      'THE TEACHING IS FILED.',
      'THE VERSES COME BEFORE THE WRITER.',
      'THE WRITER DRAFTS.',
      'THE EDITOR MAKES THE DRAFT TRUE.',
      'THE GATES JUDGE EVERY DRAFT.',
      'WHEN NO WRITER ANSWERS.',
      'THE MACHINE IS NOT THE TEACHING.',
      'THE HOUSE REPORTS ITSELF.',
      'THE DOOR IS OPENED AGAIN.',
    ]) {
      expect(L.lesson, h).toContain(h);
    }
  });

  it('every band carries the road: words from speech, verses first, the editor, the gates, the house’s own writer, the wait, the door', () => {
    for (const k of PLACES) {
      expect(TEXTS[k], `${k}: captions then Whisper`).toMatch(/captions/);
      expect(TEXTS[k], `${k}: Whisper`).toMatch(/Whisper/);
      expect(TEXTS[k], `${k}: verses before writing`).toMatch(/[Bb]efore (?:anyone writes|any writing|a sentence|a single sentence|any drafting)/);
      expect(TEXTS[k], `${k}: the editor`).toMatch(/editor/);
      expect(TEXTS[k], `${k}: the house’s own writer`).toMatch(/(?:its|house's) own (?:writer|model)/);
      expect(TEXTS[k], `${k}: waits, never blames`).toMatch(/wait/);
      expect(TEXTS[k], `${k}: nothing erased`).toMatch(
        /[Nn]othing is (?:ever )?erased|no history is (?:ever )?(?:deleted|removed)|nothing is deleted|nothing erased/
      );
    }
  });

  it('the lesson never names a road the standing instruction keeps out of it', () => {
    expect(EVERY_STRING.join(' ')).not.toMatch(/tailnet|tailscale/i);
  });

  it('names Darrell and the occasion in the adult, teen and senior bands', () => {
    for (const k of ['adult', 'teen', 'senior']) {
      expect(TEXTS[k], `${k}: the date`).toMatch(/November 30, 2026/);
      expect(TEXTS[k], `${k}: names Darrell`).toMatch(/Darrell/);
    }
  });
});

// ---------------------------------------------------------------------------
// REALITY-TRACE. Each pin is a predicate (lesson, file) -> true when the
// lesson says what the file does. The real pair must hold, and a broken pair
// (the lesson's fact changed, or the file's) must not: proven to catch.
// ---------------------------------------------------------------------------
const FILES = {
  gates: 'infra/nas-lesson-builder/lesson_gates.py',
  writer: 'infra/nas-lesson-builder/lesson_writer.py',
  builder: 'infra/nas-lesson-builder/lesson_builder.py',
  bandGates: 'infra/nas-lesson-builder/band_gates.mjs',
  m0347: 'infra/supabase/migrations-auto/0347-every-waiting-teaching-is-offered-again.sql',
  m0348: 'infra/supabase/migrations-auto/0348-the-five-filed-since-are-offered-too.sql',
  lane: 'infra/nas-research/research-inbox-nas.sh',
  linkWords: 'infra/nas-research/link_words.py',
  create: 'scripts/research-create.sh',
  ops: 'app/src/components/OpsBoard.jsx',
  admin: 'app/src/components/AdminConsole.jsx',
};
const uuids = (sql) => sql.match(/'[0-9a-f-]{36}'::uuid/g) || [];

const PINS = [
  {
    name: 'the editor runs its passes in order: reference, restore, voice, then the process cut',
    file: 'gates',
    holds: (lesson, src) =>
      /def edit_draft\(obj, corpus, cited=\(\)\):[\s\S]*?reference_text_spans[\s\S]*?restore_text_verses[\s\S]*?voice_text[\s\S]*?cut_process_sentences/.test(
        src
      ) && /editor pass runs before any gate/.test(lesson),
    breakLesson: (s) => s.replace('editor pass runs before any gate', 'editor pass runs after the gates'),
  },
  {
    name: 'three words in a row is the editor’s own restore threshold',
    file: 'gates',
    holds: (lesson, src) => /^RESTORE_MIN_RUN = 3$/m.test(src) && /at least three words in a row/.test(lesson),
    breakFile: (s) => s.replace('RESTORE_MIN_RUN = 3', 'RESTORE_MIN_RUN = 2'),
  },
  {
    name: 'a reference is never guessed: an ambiguous span is left for the gate',
    file: 'gates',
    holds: (lesson, src) => /a reference is never guessed/.test(src) && /a reference is never guessed/.test(lesson),
    breakLesson: (s) => s.replace('a reference is never guessed', 'a reference is chosen by likelihood'),
  },
  {
    name: 'every quoted span passes the voice pass untouched',
    file: 'gates',
    holds: (lesson, src) =>
      /Every quoted span -- Scripture or not -- is\s*\n?\s*passed through byte for byte/.test(src) &&
      /every quoted span passes through exactly as it stands/.test(lesson),
    breakLesson: (s) => s.replace('every quoted span passes through exactly as it stands', 'quoted spans are modernised'),
  },
  {
    name: 'the house’s own writer writes only when no outside draft came back',
    file: 'builder',
    holds: (lesson, src) =>
      /if first and spare and not any\(r\.get\("ok"\) for r in results\):/.test(src) && /It writes only when no outside draft came back/.test(lesson),
    breakFile: (s) => s.replace('if first and spare and not any(r.get("ok") for r in results):', 'if first and spare:'),
  },
  {
    name: 'the house’s own writer is the sovereign fallback, on by default',
    file: 'writer',
    holds: (lesson, src) =>
      /SOVEREIGN_FALLBACK_NAME = "sovereign-ollama"/.test(src) &&
      /LESSON_SOVEREIGN_FALLBACK", "1"/.test(src) &&
      /the house's own model on the NAS writes instead/.test(lesson),
    breakFile: (s) => s.replace('LESSON_SOVEREIGN_FALLBACK", "1"', 'LESSON_SOVEREIGN_FALLBACK", "0"'),
  },
  {
    name: 'the crash trace carries names only, never the message',
    file: 'builder',
    holds: (lesson, src) =>
      /"build-trace:\{\} at \{\} \(attempt \{\}\)"/.test(src) && /Never the exception's message/.test(src) && /names only and never the message/.test(lesson),
    breakLesson: (s) => s.replace('names only and never the message', 'with the full message'),
  },
  {
    name: 'the row names its writer',
    file: 'builder',
    holds: (lesson, src) => /"build-writer:" \+ chosen\["writer"\]/.test(src) && /so does the writer that built it/.test(lesson),
    breakFile: (s) => s.replace('"build-writer:" + chosen["writer"]', '"build-chosen:" + chosen["writer"]'),
  },
  {
    name: 'half an hour doubling to a day is the builder’s own wait',
    file: 'builder',
    holds: (lesson, src) =>
      /LESSON_RATE_LIMIT_COOLDOWN_SECONDS", "1800"/.test(src) &&
      /LESSON_RATE_LIMIT_COOLDOWN_MAX_SECONDS", "86400"/.test(src) &&
      /2 \*\* max\(0, fails - 1\)/.test(src) &&
      /the wait doubles each time, from half an hour up to a day/.test(lesson),
    breakFile: (s) => s.replace('LESSON_RATE_LIMIT_COOLDOWN_MAX_SECONDS", "86400"', 'LESSON_RATE_LIMIT_COOLDOWN_MAX_SECONDS", "3600"'),
  },
  {
    name: 'five tries for the teaching, thirteen for the machine',
    file: 'builder',
    holds: (lesson, src) => {
      const max = Number(/LESSON_BUILD_MAX_ATTEMPTS", "(\d+)"/.exec(src)[1]);
      const extra = Number(/LESSON_RATE_LIMIT_RETRIES", "(\d+)"/.exec(src)[1]);
      return max === 5 && max + extra === 13 && /keeps five tries for its own words, and the machine has thirteen in all/.test(lesson);
    },
    breakFile: (s) => s.replace('LESSON_RATE_LIMIT_RETRIES", "8"', 'LESSON_RATE_LIMIT_RETRIES", "2"'),
  },
  {
    name: 'fifteen minutes is the clone lock’s own wait',
    file: 'builder',
    holds: (lesson, src) => /LESSON_CLONE_LOCK_SECONDS", "900"/.test(src) && /waiting up to fifteen minutes for their turn/.test(lesson),
    breakLesson: (s) => s.replace('waiting up to fifteen minutes for their turn', 'waiting up to an hour for their turn'),
  },
  {
    name: 'the requeue door counts only failures after the newest mark',
    file: 'builder',
    holds: (lesson, src) =>
      /def failed_attempts\(tags\):[\s\S]*?since is None or _epoch\(m\.group\(1\)\) > since/.test(src) &&
      /Only the failures after that mark are counted/.test(lesson),
    breakFile: (s) => s.replace('since is None or _epoch(m.group(1)) > since', 'True'),
  },
  {
    name: 'forty were offered first, and nothing was deleted',
    file: 'm0347',
    holds: (lesson, src) =>
      uuids(src).length === 40 &&
      /build:requeued@/.test(src) &&
      !/\bDELETE\b|tags\s*-\s/i.test(src) &&
      /the forty teachings that were waiting/.test(lesson) &&
      /nothing is deleted/.test(lesson),
    breakFile: (s) => s.replace(/\s*'[0-9a-f-]{36}'::uuid,( -- research)?\n/, '\n'),
  },
  {
    name: 'five research rows filed the same day followed',
    file: 'm0348',
    holds: (lesson, src) =>
      uuids(src).length === 5 && (src.match(/::uuid,? -- research/g) || []).length === 5 && /five more research lessons filed that same day/.test(lesson),
    breakLesson: (s) => s.replace('five more research lessons filed that same day', 'six more research lessons filed that same day'),
  },
  {
    name: 'the app’s own band gates run on the draft, the process check among them',
    file: 'bandGates',
    holds: (lesson, src) =>
      /import \{ processLanguage \} from '\.\.\/\.\.\/app\/src\/lib\/process-language\.js';/.test(src) &&
      /the same check the app runs against research errands/.test(lesson),
    breakFile: (s) => s.replace("import { processLanguage } from '../../app/src/lib/process-language.js';", ''),
  },
  {
    name: 'the NAS answers at most three research items a run',
    file: 'lane',
    holds: (lesson, src) => /MAX_ITEMS="\$\{RESEARCH_NAS_MAX_ITEMS:-3\}"/.test(src) && /at most three in a run/.test(lesson),
    breakFile: (s) => s.replace('RESEARCH_NAS_MAX_ITEMS:-3', 'RESEARCH_NAS_MAX_ITEMS:-9'),
  },
  {
    name: 'captions come first, then the link’s words through Whisper',
    file: 'lane',
    holds: (lesson, src) =>
      src.indexOf('ROAD 1 -- captions') > -1 &&
      src.indexOf('ROAD 1 -- captions') < src.indexOf('ROAD 2 -- the link') &&
      /reads the captions first/.test(lesson),
    breakLesson: (s) => s.replace('reads the captions first', 'reads the audio first'),
  },
  {
    name: 'the audio is never kept, and no address inside the house is read',
    file: 'linkWords',
    holds: (lesson, src) =>
      /the media is never kept/.test(src) &&
      /def _is_private_ip/.test(src) &&
      /the audio is deleted/.test(lesson) &&
      /an address inside the house never is/.test(lesson),
    breakFile: (s) => s.replace('the media is never kept', 'the media is kept'),
  },
  {
    name: 'a research answer is filed as a lesson row marked from research',
    file: 'create',
    holds: (lesson, src) =>
      /'\[\\"lesson\\",\\"from-research\\",\\"research-source:\$ID\\"\]'::jsonb/.test(src) &&
      /'research-inbox', '\$BY'/.test(src) &&
      /marked as coming from research/.test(lesson),
    breakFile: (s) => s.replace('\\"from-research\\"', '\\"from-elsewhere\\"'),
  },
  {
    name: 'the census strip the in-app step names is the one Admin, Systems renders',
    file: 'ops',
    holds: (lesson, src) =>
      /the lesson queue — as the NAS counted it/.test(src) &&
      /<QueueCensusStrip census=\{census\} \/>/.test(src) &&
      read(FILES.admin).includes('<OpsBoard />') &&
      /Admin, then Systems/.test(L.inApp) &&
      /the lesson queue, as the NAS counted it/.test(L.inApp) &&
      /Admin, Systems/.test(lesson),
    breakFile: (s) => s.replace('<QueueCensusStrip census={census} />', ''),
  },
];

describe('REALITY-TRACE: the lesson’s facts are the code’s, not memory', () => {
  for (const pin of PINS) {
    it(pin.name, () => {
      expect(pin.holds(L.lesson, read(FILES[pin.file]))).toBe(true);
    });
    it(`PROVEN TO CATCH: ${pin.name}`, () => {
      const src = read(FILES[pin.file]);
      if (pin.breakLesson) {
        const broken = pin.breakLesson(L.lesson);
        expect(broken).not.toBe(L.lesson);
        expect(pin.holds(broken, src)).toBe(false);
      }
      if (pin.breakFile) {
        const broken = pin.breakFile(src);
        expect(broken).not.toBe(src);
        expect(pin.holds(L.lesson, broken)).toBe(false);
      }
      expect(Boolean(pin.breakLesson || pin.breakFile)).toBe(true);
    });
  }

  it('every pin names a real file', () => {
    for (const p of Object.values(FILES)) expect(existsSync(join(ROOT, p)), p).toBe(true);
  });
});

describe('every verse is the corpus on disk, and the sweep cannot pass vacuously', () => {
  it('each pinned span of the spine is verbatim and present in the lesson', () => {
    for (const [ref, span] of SPINE) {
      const verse = corpusText(ref);
      expect(verse, `${ref} does not resolve`).not.toBeNull();
      expect(verse.includes(span), `${ref}: the pinned span is not in the corpus`).toBe(true);
      expect(L.lesson.includes(span), `${ref}: the lesson does not carry it`).toBe(true);
    }
  });

  it('EVERY referenced quoted span in EVERY string of the module is verbatim', () => {
    expect(verbatimFaults(EVERY_STRING)).toEqual([]);
  });

  it('and the sweep asserts its own count, so an empty scan cannot read as a pass', () => {
    expect(referencedCount(EVERY_STRING)).toBeGreaterThanOrEqual(45);
  });

  it('every double-quoted span carries a reference: nothing of ours is dressed as Scripture', () => {
    const bare = [];
    for (const t of EVERY_STRING) for (const p of quotedPairs(t)) if (!p.ref) bare.push(p.inside.slice(0, 60));
    expect(bare).toEqual([]);
  });

  it('PROVEN TO CATCH: one altered word inside a quotation fails the sweep', () => {
    const broken = L.lesson.replace('Alas, master! for it was borrowed', 'Alas, master! for it was lent');
    expect(broken).not.toBe(L.lesson);
    expect(verbatimFaults([broken]).length).toBeGreaterThan(0);
  });

  it('PROVEN TO CATCH: a word of ours in double quotes is seen as dressed-up Scripture', () => {
    const broken = L.inApp.replace("'Created from this'", '"Created from this"');
    expect(broken).not.toBe(L.inApp);
    expect(
      quotedPairs(broken)
        .filter((p) => !p.ref)
        .map((p) => p.inside)
    ).toEqual(['Created from this']);
  });
});

describe('no quotation is cut, no bookkeeping and no research errand reaches the reader', () => {
  it('no quoted span carries an ellipsis', () => {
    expect(elidedQuotations(L)).toEqual([]);
  });
  it('no reader-facing field prints a decision-record identifier', () => {
    expect(recitedRecords(L)).toEqual([]);
  });
  it('no band hands the reader our research errand', () => {
    expect(processLanguage(L)).toEqual([]);
  });
  it('no clock time and no record id reaches the reader', () => {
    for (const k of PLACES) {
      expect(TEXTS[k], `${k}: clock time`).not.toMatch(/\b\d{1,2}:\d{2}\s*(?:Z|UTC|a\.?m\.?|p\.?m\.?)\b|T\d\d:\d\d/i);
      expect(TEXTS[k], `${k}: record id`).not.toMatch(/\b[0-9a-f]{8}-[0-9a-f]{4}-|\b[0-9a-f]{8}\b/);
    }
  });
});

describe('our own voice names Yahweh, and the adversary is never capitalised', () => {
  const ourVoice = (t) =>
    String(t)
      .split('"')
      .filter((_, i) => i % 2 === 0)
      .join(' ');
  it('no generic God, GOD or LORD in our authored voice', () => {
    const found = [];
    for (const t of EVERY_STRING) {
      if (t === L.anchor.ref) continue;
      for (const m of ourVoice(t).match(/\b(God|GOD|LORD)\b/g) || []) found.push(`${m} :: ${t.slice(0, 60)}`);
    }
    expect(found).toEqual([]);
  });
  it('but the quotations keep God exactly as the corpus has it', () => {
    const inQuotes = EVERY_STRING.flatMap((t) => quotedPairs(t).map((p) => p.inside)).join(' ');
    expect(inQuotes).toContain('Every word of God is pure');
  });
  it('names Yahweh in our prose in every band', () => {
    for (const k of PLACES) expect(ourVoice(TEXTS[k]), k).toMatch(/\bYahweh\b/);
  });
  it('never capitalises the adversary', () => {
    expect(EVERY_STRING.join(' ')).not.toMatch(/\b(Satan|Lucifer|Devil|Baal)\b/);
  });
  it('writes no em dash in the module’s prose', () => {
    expect(EVERY_STRING.filter((t) => /[—–]/.test(t))).toEqual([]);
  });
});

describe('every band sends the reader all three ways', () => {
  it('the lesson and all four bands carry their own three directions', () => {
    expect(hasAllThree(L)).toBe(true);
    expect(placesMissingDirections(L)).toEqual([]);
  });
  it('PROVEN TO CATCH: stripping the teen parent line names teen and only teen', () => {
    const teen = L.levels.teen;
    const line = /Parents, ask your son or daughter[^.]*\./.exec(teen);
    expect(line).toBeTruthy();
    const stripped = { ...L, levels: { ...L.levels, teen: teen.replace(line[0], '') } };
    expect(placesMissingDirections(stripped)).toEqual([{ place: 'teen', missing: ['parents'] }]);
  });
  it('carries the skill and the rhythm in every band', () => {
    for (const k of PLACES) {
      expect(TEXTS[k], `${k}: listen to the end`).toMatch(/[Ll]isten (all the way )?to the end|[Ll]isten all the way/);
      expect(TEXTS[k], `${k}: retell`).toMatch(/in (their|your) own words/);
      expect(TEXTS[k], `${k}: the four places`).toMatch(/at the table, on the way, at bedtime, or first thing/);
      expect(TEXTS[k], `${k}: one friend this week`).toMatch(/one friend this week/);
      expect(TEXTS[k], `${k}: the aim`).toMatch(/until we see that Yahweh has been right/);
    }
  });
});

describe('the four bands are four bands, measured not claimed', () => {
  const full = measureFullness(L);
  const grades = measureLesson(L);
  it('each band is a real share of the adult lesson', () => {
    expect(shortBands(full, FULL_FLOOR)).toEqual([]);
  });
  it('reads as a ladder, and the child band is inside its own age range', () => {
    expect(isInverted(grades)).toBe(false);
    expect(grades.bands.child.authored).toBeLessThanOrEqual(NEW_LESSON_CHILD_CEILING);
    for (const [a, b] of [
      ['child', 'youth'],
      ['youth', 'teen'],
      ['teen', 'senior'],
    ]) {
      expect(grades.bands[b].authored, `${b} should read above ${a}`).toBeGreaterThan(grades.bands[a].authored);
    }
  });
  it('no band is a reworded copy of another', () => {
    const d = measureDifferentiation(L);
    expect(duplicatedBands(d, DIFF_CEILING)).toEqual([]);
  });
  it('every band opens on the whole title', () => {
    expect(unnamedBands(L)).toEqual([]);
    for (const k of PLACES) expect(TEXTS[k].startsWith(TITLE_OPENING), k).toBe(true);
  });
});

describe('the reader meets numbered points, in order', () => {
  it('the lesson’s headings number from one and stay contiguous', () => {
    const ns = formatLessonText(L.lesson)
      .items.filter((i) => i.kind === 'heading')
      .map((h) => h.n);
    expect(ns.length).toBeGreaterThanOrEqual(12);
    expect(ns[0]).toBe(1);
    for (let i = 1; i < ns.length; i += 1) expect(ns[i]).toBe(ns[i - 1] + 1);
  });
  it('no band opens a sentence with an ordinal the formatter would read as a marker', () => {
    for (const k of PLACES) expect(TEXTS[k], k).not.toMatch(/(?:^|[.!?]\s+)(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH)\b[,.:]/);
  });
  it('carries no doubled word, no percentage and no money figure', () => {
    const doubled = [];
    for (const t of EVERY_STRING) for (const m of t.match(/\b(\w+)\s+\1\b/gi) || []) if (!/^(that that|had had)$/i.test(m)) doubled.push(m);
    expect(doubled).toEqual([]);
    for (const k of PLACES) {
      expect(TEXTS[k]).not.toMatch(/\d+(\.\d+)?\s*(percent|%)/);
      expect(TEXTS[k]).not.toMatch(/\$[\d,]/);
    }
  });
});

describe('the two stories are the lesson’s own, on its own spine', () => {
  it('dsi18 carries two titled parables, each with a scene and a verse of this lesson’s anchor', async () => {
    const SIDE = (await import('../lib/lesson-stories.json')).default;
    const mine = SIDE.datasystems[ID];
    expect(mine).toHaveLength(2);
    const words = (s) =>
      String(s || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    const anchors = new Set(anchorRefs(L));
    for (const s of mine) {
      expect(s.kind).toBe('parable');
      expect(words(s.body)).toBeGreaterThanOrEqual(100);
      expect(anchors.has(s.verse), `${s.verse} is not in dsi18's anchor`).toBe(true);
      expect(s.body).not.toMatch(/\b(Satan|Lucifer|Devil|Baal)\b/);
      expect(s.body).not.toMatch(/\b(God|GOD|LORD)\b/);
    }
    expect(mine.map((s) => s.title)).toEqual(['The Clip at Wednesday Supper', 'The Second Ledger Page']);
  });
});
