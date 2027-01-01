// =============================================================================
// derive-learn-discover-index — writes app/src/lib/learn-discover-index.json,
// the compact search index the Learning Zone discovery page reads
// =============================================================================
// WHY A FILE. The mounted catalog is ~44 MB of lesson text. A discovery page
// that imported it would put that on a phone's first paint. This reads the SAME
// mounted catalog Learn renders (learnInventory), keeps each lesson's id, titles,
// promotional record, anchor verse, big idea and the scripture it quotes, and
// reduces the body to its most distinctive stems. It never copies, edits or
// replaces a lesson: the lesson stays where it is, this only points at it.
//
//   cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs           # write
//   cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs --check   # fail on drift
//
// Zero recurring cost: plain JavaScript, no model, no service, no per-query call.
//
// ONE LESSON, ONE LINE, AND A LINE THAT DEPENDS ONLY ON ITS OWN LESSON (DR-1825).
// The file used to be one 2.8 MB line, so every lesson that landed on main put
// every open lesson PR into conflict on GitHub (whose merge runs no driver), and
// each re-merge restarted an hour of CI. Measured 2026-12-08 on real trees: a
// plain one-per-line split still conflicted 17 times, because a lesson's search
// words were ranked by how rare each word is across the WHOLE catalog, so one
// new lesson rewrote ~750 lines. Four things make a lesson's line its own alone:
//   1. the rarity table is a committed snapshot (scripts/learn-discover-weights.json),
//      refreshed on purpose with --refresh-weights, not recomputed on every run;
//      a word the snapshot has never seen counts as in one lesson, its true count;
//   2. no catalog totals in the file (counts, a course's lesson count): the reader
//      derives them (learn-discover-search.js restoreDiscoverIndex);
//   3. no position on a lesson line. A lesson's week IS its place in its course
//      (every course builds week: i + 1; measured 1091 of 1091), and catalog order
//      is hand-curated (ll61 before ll60), so no field of a lesson can carry it.
//      A stored position shifts for every later lesson when one lands mid-course,
//      and two PRs making the SAME shift merge silently into a WRONG file (measured
//      on #3041 and #3048). Order lives in its own section, one `[course, id]` per
//      line in catalog order: lessons landing in different places merge cleanly
//      and correctly, two landing in the same place conflict for real (where the
//      course's own source list conflicts too); the reader derives the week;
//   4. lesson lines are stored in the order of a hash of the id, so two new lessons
//      do not insert their lines at the same spot.
// Proven on the real #3041 / #3048 merges of 2026-12-08: 0 conflicts, and the
// merged file equal byte-for-byte to a fresh regeneration from the merged tree.
//
//   cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs --refresh-weights   # re-rank (rewrites every line)
// =============================================================================
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEARN_CATALOG } from '../app/src/lib/learn-catalog.js';
import { learnInventory } from '../app/src/lib/learn-presentation/integrity.js';
import { plainWordsFor } from '../app/src/lib/learn-plain-words.js';
import { stems, scriptureRefs } from '../app/src/lib/learn-discover-text.js';
import { CONCEPTS } from '../app/src/lib/learn-discover-concepts.js';
import { CATEGORIES } from '../app/src/lib/learn-discover-categories.js';
import { firstLessonOf } from '../app/src/lib/lesson-first.js';
import { triviaPool } from '../app/src/lib/trivia-pool.js';
import { keyOf, mainPointOf, namedIn } from '../app/src/lib/lesson-named.js';
import { RETIRED_LESSONS } from '../app/src/lib/lesson-links.js';
import { libraryCounts } from './library-counts.mjs';
import { createHash } from 'node:crypto';
import RECORDS from '../app/src/lib/learn-presentation/presentation-records.json' with { type: 'json' };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** What the people a lesson came from said (DR-2341), so a search finds a lesson by them and by their trade. */
function peopleSaid(id) {
  const file = join(ROOT, 'app/src/lib/lesson-people', `${id}.json`);
  if (!existsSync(file)) return '';
  const r = JSON.parse(readFileSync(file, 'utf8'));
  return [...r.people.flatMap((p) => [p.name, ...p.said.flatMap((s) => [s.point, s.detail || ''])]), ...Object.values(r.works || {})].join(' ');
}
const OUT = join(ROOT, 'app/src/lib/learn-discover-index.json');
const SHELF = join(ROOT, 'app/src/lib/learn-shelf.json');
const POINTS = join(ROOT, 'app/src/lib/lesson-points.json');
const FIRST = join(ROOT, 'app/public/lesson-first');
const WEIGHTS = join(ROOT, 'scripts/learn-discover-weights.json');
const CHECK = process.argv.includes('--check');
const REFRESH = process.argv.includes('--refresh-weights');
const TERMS_PER_LESSON = 70;
// Every word the search bridge and the categories know by name. A lesson that uses one twice keeps it
// even when it is not among the lesson's most distinctive words, so a subject a lesson TOUCHES is found.
const VOCAB = new Set([...CONCEPTS.flatMap((c) => stems(`${c.say} ${c.find}`)), ...CATEGORIES.flatMap((c) => c.terms)]);
const SKIP_KEYS = new Set(['id', 'quiz', 'levels', 'media', 'voices', 'sources', 'hardware', 'image', 'src', 'url', 'href']);

function bodyText(m) {
  const out = [];
  const walk = (v, key) => {
    if (typeof v === 'string') {
      out.push(v);
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((x) => walk(x, key));
      return;
    }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP_KEYS.has(k)) walk(x, k);
  };
  walk(m, '');
  if (m.levels && typeof m.levels.adult === 'string') out.push(m.levels.adult);
  return out.join(' ');
}

const cut = (s, n) => {
  const t = String(s || '')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};

// The rarity snapshot: how many lessons the catalog had, and in how many of them each word appears
// (only words in two or more; a word missing from it counts as in one). Sorted keys, so a refresh
// diff shows only what moved.
function weightsFrom(flat) {
  const df = new Map();
  for (const { tf } of flat) for (const s of tf.keys()) df.set(s, (df.get(s) || 0) + 1);
  const kept = [...df].filter(([, n]) => n >= 2).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return {
    note: 'Rarity snapshot for derive-learn-discover-index.mjs (DR-1825). Refresh only on purpose: --refresh-weights rewrites every line of the index.',
    N: flat.length,
    df: Object.fromEntries(kept),
  };
}

export function buildIndex({ weights } = {}) {
  const inv = learnInventory();
  const recById = new Map();
  for (const r of RECORDS.records || []) if (r && r.lessonId) recById.set(r.lessonId, r);

  const flat = [];
  inv.forEach((course, ci) => {
    for (const m of course.lessons) {
      const text = `${bodyText(m)} ${peopleSaid(m.id)}`.trim();
      const tf = new Map();
      for (const s of stems(text)) tf.set(s, (tf.get(s) || 0) + 1);
      flat.push({ ci, m, text, tf });
    }
  });
  const snap = weights || weightsFrom(flat);
  const N = snap.N;
  const df = new Map(Object.entries(snap.df));

  const lessons = flat.map(({ ci, m, text, tf }) => {
    const rec = recById.get(m.id);
    const scored = [];
    for (const [s, n] of tf) {
      const d = df.get(s) || 1;
      if (n < 2 || d > N * 0.5) continue; // a word said once, or in half the catalog, tells search nothing
      scored.push([s, (1 + Math.log(n)) * Math.log(1 + N / d)]);
    }
    scored.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    const row = {
      i: m.id,
      c: ci,
      t: String(m.title || ''),
      r: String(m.anchor?.ref || ''),
      th: cut(m.anchor?.theme, 260),
      b: cut(m.bigIdea, 320),
      s: scriptureRefs(`${m.anchor?.ref || ''} ${text}`).slice(0, 24),
      w: [...new Set([...scored.slice(0, TERMS_PER_LESSON).map((x) => x[0]), ...[...tf].filter(([s, n]) => n >= 2 && VOCAB.has(s)).map((x) => x[0])])],
    };
    if (Array.isArray(m.tags) && m.tags.length) row.tg = m.tags.map(String);
    if (rec && rec.displayTitle) {
      row.p = String(rec.displayTitle);
      if (rec.thumbHeadline) row.h = String(rec.thumbHeadline);
      if (rec.promoDescription) row.d = cut(rec.promoDescription, 240);
      if (rec.image && rec.image.src) row.im = String(rec.image.src);
      if (rec.originalTitleAtApproval && rec.originalTitleAtApproval !== row.t) row.stale = 1; // retitled since approval: show the original
    }
    return row;
  });

  // Catalog order, one [course, id] per line; the reader numbers the weeks from it.
  const order = flat.map(({ ci, m }) => [ci, m.id]);
  const hash = (id) => createHash('sha1').update(String(id)).digest('hex');
  lessons.sort((a, b) => (hash(a.i) < hash(b.i) ? -1 : hash(a.i) > hash(b.i) ? 1 : 0));
  return {
    schema: 'learn-discover-index/2',
    note: 'Derived by scripts/derive-learn-discover-index.mjs from the mounted catalog. Never hand-edit; run the script. One lesson per line (DR-1825).',
    courses: inv.map((c) => ({
      k: c.key,
      t: String((c.meta && c.meta.title) || c.key),
      d: c.department,
      p: plainWordsFor(c.key),
      deep: c.source === 'eternal-algorithms' ? 1 : 0,
    })),
    order,
    lessons,
  };
}

// One course per line, one catalog place per line, one lesson per line: git merges two lessons' lines without meeting.
export function serializeIndex(ix) {
  const lines = (a) => a.map((x) => JSON.stringify(x)).join(',\n');
  return `{"schema":${JSON.stringify(ix.schema)},"note":${JSON.stringify(ix.note)},"courses":[\n${lines(ix.courses)}\n],"order":[\n${lines(ix.order)}\n],"lessons":[\n${lines(ix.lessons)}\n]}\n`;
}

function loadWeights() {
  if (REFRESH) return null;
  if (existsSync(WEIGHTS)) return JSON.parse(readFileSync(WEIGHTS, 'utf8'));
  if (CHECK) {
    console.error('scripts/learn-discover-weights.json is missing. Run: cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs --refresh-weights');
    process.exit(1);
  }
  return null;
}

let weights = loadWeights();
if (!weights) {
  // Rank from the catalog as it stands and keep that table: the one moment every line is rewritten.
  const inv = learnInventory();
  const flat = [];
  for (const course of inv)
    for (const m of course.lessons) {
      const tf = new Map();
      for (const s of stems(bodyText(m))) tf.set(s, (tf.get(s) || 0) + 1);
      flat.push({ tf });
    }
  weights = weightsFrom(flat);
  const rows = Object.entries(weights.df).map(([k, n]) => `${JSON.stringify(k)}:${n}`);
  writeFileSync(WEIGHTS, `{"note":${JSON.stringify(weights.note)},"N":${weights.N},"df":{\n${rows.join(',\n')}\n}}\n`);
}
const next = serializeIndex(buildIndex({ weights }));
// The shelf without the books (app/src/lib/learn-shelf.js): written first, so the index stays the newest of the two.
const shelf = `${JSON.stringify({
  schema: 1,
  courses: LEARN_CATALOG.map((c) => ({
    key: c.key,
    wiring: c.wiring,
    helperTag: c.helperTag || null,
    meta: { key: c.key, title: c.meta.title, category: c.meta.category || null, tagline: c.meta.tagline || '' },
    lessons: c.buildScheduleRows().length,
  })),
  all: libraryCounts(),
})}\n`;

// The main point of every lesson another lesson names, so the one that names it can say it and open it (DR-2595).
function pointsOfNamed() {
  const at = new Map();
  const wanted = new Set();
  for (const course of learnInventory())
    for (const l of course.lessons) {
      const key = keyOf(l.id);
      if (key && !at.has(key)) at.set(key, { i: l.id, c: course.key, t: String(l.title || ''), p: mainPointOf(l) });
      const text = [l.lesson, ...Object.values(l.levels || {})].filter((x) => typeof x === 'string').join('\n');
      for (const k of namedIn(text, { weeks: key[0] === 'W' })) wanted.add(k);
    }
  // A lesson folded into another is answered by the one that carries its words now (DR-1185).
  for (const [id, to] of Object.entries(RETIRED_LESSONS)) {
    const now = at.get(keyOf(to?.to || to?.id || to?.lessonId || (typeof to === 'string' ? to : '')));
    if (now && !at.has(keyOf(id))) at.set(keyOf(id), now);
  }
  return `{\n${[...wanted]
    .filter((k) => at.has(k))
    .sort()
    .map((k) => `${JSON.stringify(k)}:${JSON.stringify(at.get(k))}`)
    .join(',\n')}\n}\n`;
}

// One small file for each lesson, so a shared link shows its lesson before the books arrive (DR-2460).
function writeFirstLessons() {
  writeFileSync(join(ROOT, 'app/src/lib/trivia-questions.json'), JSON.stringify(triviaPool(learnInventory().find((c) => c.key === 'living-lessons').lessons)));
  rmSync(FIRST, { recursive: true, force: true });
  let n = 0;
  for (const course of learnInventory()) {
    if (!/^[\w-]+$/.test(course.key || '')) continue;
    mkdirSync(join(FIRST, course.key), { recursive: true });
    for (const l of course.lessons) {
      const first = firstLessonOf(l);
      if (!first || !/^[\w-]+$/.test(l.id || '')) continue;
      writeFileSync(join(FIRST, course.key, `${l.id}.json`), JSON.stringify(first));
      n += 1;
    }
  }
  return n;
}

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (have !== next || !existsSync(SHELF) || readFileSync(SHELF, 'utf8') !== shelf) {
    console.error('learn-discover-index.json is out of date. Run: cd app && npx vite-node ../scripts/derive-learn-discover-index.mjs');
    process.exit(1);
  }
  console.log('learn-discover-index.json is current.');
} else {
  const first = writeFirstLessons();
  writeFileSync(SHELF, shelf);
  writeFileSync(POINTS, pointsOfNamed());
  writeFileSync(OUT, next);
  const j = JSON.parse(next);
  console.log(
    `wrote ${OUT}: ${j.lessons.length} lessons, ${j.courses.length} courses, one per line, ranked against ${weights.N} lessons${REFRESH ? ' (weights refreshed)' : ''}, ${(next.length / 1e6).toFixed(2)} MB; ${first} lessons that open by themselves`
  );
}
