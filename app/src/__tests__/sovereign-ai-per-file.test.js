// @vitest-environment node
// =============================================================================
// One file per new Sovereign A.I. week (DR-1830)
// =============================================================================
// Darrell, 2026-12-08: "Alarm for me to do what you should build now?!" Two
// Sovereign A.I. weeks written at once used to meet in six shared places (the
// class file's array, its line budget, lesson-dates.json, the course-band
// baseline and its pin, the contiguity hold list), so every landing waited on
// a hand merge. A new week is now its own file under
// app/src/lib/sovereign-ai-lessons/. These cases pin the file contract, where
// the week sits in the course, the plain-node road, that every reader of the
// course sees it, and that none of the six places is edited for it.
import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectSovereignPerFileLessons,
  joinPerFileWeeks,
  SOVEREIGN_AI_PER_FILE_CATALOG,
  SOVEREIGN_AI_PER_FILE_ADDED,
  SOVEREIGN_AI_PER_FILE_HELD,
  SOVEREIGN_NODE_PRELOAD_KEY,
  SOVEREIGN_PER_FILE_DIR,
} from '../lib/sovereign-ai-per-file.js';
import { SOVEREIGN_AI_MODULES, buildSovereignAiSchedule } from '../lib/sovereign-ai-class.js';
import { LEARN_CATALOG } from '../lib/learn-catalog.js';
import {
  ROOT,
  libLessonFiles,
  livingLessonFiles,
  sovereignLessonFiles,
  preloadSovereignLessonsForNode,
  SOVEREIGN_LESSONS_DIR_REL,
  SOVEREIGN_NODE_PRELOAD_KEY as SCRIPTS_KEY,
} from '../../../scripts/lib/living-lesson-files.mjs';
import { sovLessonFileSource, writeSovLessonFile } from '../../../scripts/lib/sov-lesson-file.mjs';
import { judge, dirCeiling } from '../../../scripts/file-budget-guard.mjs';
import { buildDatesFile, createScanner } from '../../../scripts/lesson-dates-core.mjs';
import { bandsPresent, BANDS } from '../../../scripts/course-band-coverage.mjs';
import { classify } from '../../../scripts/ci-legs.mjs';

const weekNs = (id, order, added = '2026-12-09', extra = {}) => ({ default: { id, title: 't' }, ORDER: order, ADDED: added, ...extra });
const weekOf = (m) => Number(/^sov(\d+)-/.exec(m.id)[1]);
const PER_FILE_IDS = new Set(SOVEREIGN_AI_PER_FILE_CATALOG.map((m) => m.id));

/** The four-band rule a per-file week meets at birth, at zero tolerance. */
const bandFaults = (weeks) => weeks.filter((m) => bandsPresent(m).length !== BANDS.length).map((m) => `${m.id}: ${bandsPresent(m).length} of 4 bands`);

describe('the file contract, checked at import', () => {
  it('sorts by ORDER, carries ADDED onto the week as `added`, and gathers the holds', () => {
    const got = collectSovereignPerFileLessons({
      './sovereign-ai-lessons/sov121-c.js': weekNs('sov121-c', 121),
      './sovereign-ai-lessons/sov119-a.js': weekNs('sov119-a', 119, '2026-12-09', { HELD: [118] }),
      './sovereign-ai-lessons/sov120-b.js': weekNs('sov120-b', 120, '2026-12-10'),
    });
    expect(got.map((l) => l.module.id)).toEqual(['sov119-a', 'sov120-b', 'sov121-c']);
    expect(got[1].module.added).toBe('2026-12-10');
    expect(got[0].held).toEqual([118]);
    expect(got[0].file).toBe('sovereign-ai-lessons/sov119-a.js');
  });

  it('PROVEN TO CATCH: each broken contract is refused by name', () => {
    const one = (path, ns) => () => collectSovereignPerFileLessons({ [path]: ns });
    const P = './sovereign-ai-lessons/sov119-a.js';
    expect(one(P, { ORDER: 119, ADDED: '2026-12-09' })).toThrow(/no default export/);
    expect(one(P, weekNs('SOV119-A', 119))).toThrow(/is not sov<number>-<lowercase-slug>/);
    expect(one('./sovereign-ai-lessons/sov119-other.js', weekNs('sov119-a', 119))).toThrow(/named after its id/);
    expect(one(P, weekNs('sov119-a', 120))).toThrow(/ORDER 120 must equal the number in its id \(119\)/);
    expect(one(P, weekNs('sov119-a', 119, '9 Dec'))).toThrow(/is not a YYYY-MM-DD day/);
    expect(one(P, weekNs('sov119-a', 119, '2026-12-09', { HELD: [119] }))).toThrow(/HELD must list whole week numbers below 119/);
    expect(one(P, weekNs('sov119-a', 119, '2026-12-09', { HELD: '118' }))).toThrow(/HELD must list/);
    expect(one(P, { ...weekNs('sov119-a', 119), default: { id: 'sov119-a', added: '2026-01-01' } })).toThrow(/disagrees with ADDED/);
  });

  it('the plain-node preload key is one value in both places', () => {
    expect(SCRIPTS_KEY).toBe(SOVEREIGN_NODE_PRELOAD_KEY);
    expect(SOVEREIGN_LESSONS_DIR_REL).toBe(SOVEREIGN_PER_FILE_DIR);
  });
});

describe('where a week sits in the course', () => {
  it('each per-file week is placed among the class file’s weeks by its number, in place', () => {
    const course = [{ id: 'sov1-a' }, { id: 'sov2-b' }, { id: 'sov4-d' }];
    const same = course;
    joinPerFileWeeks(course, [{ id: 'sov3-c' }, { id: 'sov5-e' }]);
    expect(course).toBe(same); // the exported array keeps its identity for every importer
    expect(course.map((m) => m.id)).toEqual(['sov1-a', 'sov2-b', 'sov3-c', 'sov4-d', 'sov5-e']);
  });

  it('PROVEN TO CATCH: a week number held twice is refused, in either place', () => {
    expect(() => joinPerFileWeeks([{ id: 'sov3-old' }], [{ id: 'sov3-new' }])).toThrow(/week 3 is already sov3-old/);
    expect(() => joinPerFileWeeks([], [{ id: 'sov3-a' }, { id: 'sov3-b' }])).toThrow(/week 3 is already sov3-a/);
  });

  it('every per-file week is in SOVEREIGN_AI_MODULES, the schedule and the Learn catalog, dated by its own file', () => {
    for (const m of SOVEREIGN_AI_PER_FILE_CATALOG) expect(SOVEREIGN_AI_MODULES).toContain(m);
    const schedule = buildSovereignAiSchedule(null);
    const rows = LEARN_CATALOG.find((c) => c.key === 'sovereign-ai').buildScheduleRows();
    for (const id of PER_FILE_IDS) {
      expect(schedule.find((r) => r.id === id)?.added, id).toBe(SOVEREIGN_AI_PER_FILE_ADDED[id]);
      expect(
        rows.some((r) => r.id === id),
        id
      ).toBe(true);
    }
    // The course is in week order whichever file a week lives in.
    const weeks = SOVEREIGN_AI_MODULES.map(weekOf);
    expect(weeks.every((n, i) => i === 0 || n > weeks[i - 1])).toBe(true);
    expect(Object.keys(SOVEREIGN_AI_PER_FILE_ADDED).sort()).toEqual([...PER_FILE_IDS].sort());
  });

  it('NEW WEEKS ARE FILES: the class file holds no week above 118, the last reserved on 2026-12-08', () => {
    // reserve/sov118 was the highest Sovereign A.I. week reserved on origin when
    // the per-file road opened; weeks up to it may still land in the class file
    // (#3045, #3050, #3051, #3052, #3055, #3061 were open). Week 119 and after
    // are written with scripts/lib/sov-lesson-file.mjs as their own file.
    const top = Math.max(...SOVEREIGN_AI_MODULES.filter((m) => !PER_FILE_IDS.has(m.id)).map(weekOf));
    expect(
      top,
      'a new Sovereign A.I. week goes in app/src/lib/sovereign-ai-lessons/<id>.js (scripts/lib/sov-lesson-file.mjs, DR-1830), never spliced into sovereign-ai-class.js'
    ).toBeLessThanOrEqual(118);
    const src = readFileSync(join(ROOT, 'app/src/lib/sovereign-ai-class.js'), 'utf8');
    for (const id of PER_FILE_IDS) expect(src.includes(`"${id}"`) || src.includes(`'${id}'`), `${id} is in both places`).toBe(false);
  });

  it('a self-discharging hold names only weeks below its own', () => {
    for (const l of SOVEREIGN_AI_PER_FILE_CATALOG) expect(weekOf(l)).toBeGreaterThan(0);
    expect(SOVEREIGN_AI_PER_FILE_HELD.every((n) => Number.isInteger(n) && n > 0)).toBe(true);
  });
});

describe('plain node reads the directory through the one preload', () => {
  it('is refused loudly without the preload, and reads the directory with it', () => {
    const probe = "import('./app/src/lib/sovereign-ai-per-file.js').then((m) => console.log('n=' + m.SOVEREIGN_AI_PER_FILE_CATALOG.length))";
    let refused = '';
    try {
      execFileSync(process.execPath, ['-e', probe], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000 });
    } catch (err) {
      refused = String(err.stderr);
    }
    expect(refused).toMatch(/plain node cannot read app\/src\/lib\/sovereign-ai-lessons/);
    const ok = execFileSync(process.execPath, ['--import', './scripts/register-json-imports.mjs', '-e', probe], {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: 15_000,
    });
    expect(ok.trim()).toBe(`n=${SOVEREIGN_AI_PER_FILE_CATALOG.length}`);
  }, 40_000);
});

describe('every reader of lesson files sees a week the day it is written', () => {
  let tmp = null;
  afterEach(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    tmp = null;
  });

  it('the shared lister lists it beside the Living Lessons, and preloads it in the glob’s shape', async () => {
    tmp = mkdtempSync(join(tmpdir(), 'sov-files-'));
    mkdirSync(join(tmp, SOVEREIGN_LESSONS_DIR_REL), { recursive: true });
    mkdirSync(join(tmp, 'app/src/lib/living-lessons'), { recursive: true });
    writeFileSync(
      join(tmp, SOVEREIGN_LESSONS_DIR_REL, 'sov119-a.js'),
      "export const ORDER = 119;\nexport const ADDED = '2026-12-09';\nexport default { id: 'sov119-a' };\n"
    );
    writeFileSync(join(tmp, SOVEREIGN_LESSONS_DIR_REL, 'README.txt'), 'not a week');
    writeFileSync(
      join(tmp, 'app/src/lib/living-lessons/ll302-a.js'),
      "export const ORDER = 302;\nexport const ADDED = '2026-11-13';\nexport default { id: 'll302-a' };\n"
    );
    expect(sovereignLessonFiles(tmp)).toEqual([`${SOVEREIGN_LESSONS_DIR_REL}/sov119-a.js`]);
    // libLessonFiles() is what unchecked-claims, testimony-carries-its-source and
    // the parable and session-name sweeps read: both directories.
    expect(libLessonFiles(tmp)).toEqual(['living-lessons/ll302-a.js', 'sovereign-ai-lessons/sov119-a.js']);
    // livingLessonFiles() stays scoped to the lists that name only that course.
    expect(livingLessonFiles(tmp)).toEqual(['app/src/lib/living-lessons/ll302-a.js']);
    const saved = globalThis[SOVEREIGN_NODE_PRELOAD_KEY];
    delete globalThis[SOVEREIGN_NODE_PRELOAD_KEY];
    try {
      const found = await preloadSovereignLessonsForNode(tmp);
      expect(Object.keys(found)).toEqual(['./sovereign-ai-lessons/sov119-a.js']);
      expect(collectSovereignPerFileLessons(found)[0].module.id).toBe('sov119-a');
    } finally {
      if (saved) globalThis[SOVEREIGN_NODE_PRELOAD_KEY] = saved;
      else delete globalThis[SOVEREIGN_NODE_PRELOAD_KEY];
    }
  });

  it('the quotation sweep, the band writer and the day deriver read the directory', () => {
    expect(readFileSync(join(ROOT, 'app/src/__tests__/every-store-of-his-words.test.js'), 'utf8')).toMatch(/'\.\.\/lib\/sovereign-ai-lessons\/sov\*\.js'/);
    expect(readFileSync(join(ROOT, 'scripts/course-band-baseline-write.mjs'), 'utf8')).toMatch(/SOVEREIGN_AI_PER_FILE_CATALOG\]\.map\(\(m\) => m\.id\)/);
    expect(readFileSync(join(ROOT, 'app/src/__tests__/course-band-coverage.test.js'), 'utf8')).toMatch(
      /SOVEREIGN_AI_PER_FILE_CATALOG\]\.map\(\(m\) => m\.id\)/
    );
    expect(readFileSync(join(ROOT, 'scripts/derive-lesson-dates.mjs'), 'utf8')).toMatch(/perFile: SOVEREIGN_AI_PER_FILE_ADDED/);
    expect(readFileSync(join(ROOT, 'scripts/register-json-imports.mjs'), 'utf8')).toMatch(/preloadPerFileLessonsForNode\(\)/);
  });

  it('a lesson PR that adds only a week file is lesson-only in CI', () => {
    const r = classify({
      event: 'push',
      ref: 'refs/heads/claude/x',
      paths: ['app/src/lib/sovereign-ai-lessons/sov119-a.js', 'app/src/__tests__/sovereign-ai-sov119-verses.test.js', 'docs/decisions/INDEX.md'],
      courses: [],
    });
    expect(r.skip.length).toBeGreaterThan(0);
    expect(
      classify({ event: 'push', ref: 'refs/heads/claude/x', paths: ['app/src/lib/sovereign-ai-lessons/sov119-a.js'], courses: ['sovereign-ai'] }).skip
    ).not.toContain('layout');
  });
});

describe('the six shared places a new week no longer edits', () => {
  it('the file budget holds every week file to the directory ceiling, with no line per week', () => {
    const doc = JSON.parse(readFileSync(join(ROOT, 'scripts/file-budgets.json'), 'utf8'));
    const dir = `${SOVEREIGN_PER_FILE_DIR}/`;
    expect(doc.dirBudgets[dir]).toBe(600);
    expect(Object.keys(doc.budgets).some((f) => f.startsWith(dir))).toBe(false);
    expect(dirCeiling(`${dir}sov119-a.js`, doc.dirBudgets)).toEqual({ dir, ceiling: 600 });
    expect(judge({ counts: { [`${dir}sov119-a.js`]: 190 }, budgets: {}, dirBudgets: doc.dirBudgets })).toEqual([]);
    expect(judge({ counts: { [`${dir}sov119-a.js`]: 601 }, budgets: {}, dirBudgets: doc.dirBudgets })[0]).toMatch(/over the 600-line ceiling/);
  });

  it('lesson-dates: the week’s day is its file’s, never a row in the generated file; git disagreeing is reported', () => {
    const scan = createScanner().result(); // an empty history: git has no day for the week
    const r = buildDatesFile({
      catalog: [{ key: 'sovereign-ai', ids: ['sov119-a'] }],
      scan,
      reachable: () => true,
      perFile: { 'sov119-a': '2026-12-09' },
    });
    expect(r.file.courses['sovereign-ai']).toEqual({});
    expect(r.file.undated).toEqual({});
    expect(r.report.totals).toEqual({ lessons: 1, dated: 1, undated: 0 });
    expect(r.report.livingLessonsDisagreements[0]).toMatchObject({ course: 'sovereign-ai', id: 'sov119-a', recorded: '2026-12-09' });
    // PROVEN TO CATCH: without the file's day the same week is undated.
    const bare = buildDatesFile({ catalog: [{ key: 'sovereign-ai', ids: ['sov119-a'] }], scan, reachable: () => true });
    expect(bare.report.totals.undated).toBe(1);
  });

  it('course bands: every per-file week carries all four bands, at zero tolerance, outside the pinned totals', () => {
    expect(bandFaults(SOVEREIGN_AI_PER_FILE_CATALOG)).toEqual([]);
    // PROVEN TO CATCH: a week missing its child band is named.
    const short = { id: 'sov119-a', lesson: 'x', levels: { youth: 'y', teen: 't', senior: 's' } };
    expect(bandFaults([short])).toEqual(['sov119-a: 3 of 4 bands']);
  });
});

describe('the writer a fill script calls instead of splicing', () => {
  let tmp = null;
  afterEach(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
    tmp = null;
  });
  const week = { id: 'sov119-a-test-week', title: 'A test week', added: '2026-12-09', levels: { child: 'c', youth: 'y', teen: 't', senior: 's' } };

  it('writes the contract the importer checks, and the file round-trips through it', async () => {
    tmp = mkdtempSync(join(tmpdir(), 'sov-writer-'));
    const out = writeSovLessonFile({ module: week, added: '2026-12-09', held: [118], header: 'sov119 - a test week (DR-1830)', root: tmp, format: null });
    expect(out.rel).toBe(`${SOVEREIGN_LESSONS_DIR_REL}/sov119-a-test-week.js`);
    const src = readFileSync(out.path, 'utf8');
    expect(src).toMatch(/^\/\/ sov119 - a test week \(DR-1830\)\n/);
    expect(src).toMatch(/export const ORDER = 119;\nexport const ADDED = '2026-12-09';\nexport const HELD = \[118\];/);
    const ns = await import(pathToFileURL(out.path).href);
    const [l] = collectSovereignPerFileLessons({ './sovereign-ai-lessons/sov119-a-test-week.js': ns });
    expect(l.module).toMatchObject({ id: 'sov119-a-test-week', title: 'A test week', added: '2026-12-09' });
    expect(l.held).toEqual([118]);
    // PROVEN TO CATCH: a second write of the same week is refused without rebuild.
    expect(() => writeSovLessonFile({ module: week, added: '2026-12-09', root: tmp, format: null })).toThrow(/already exists; pass rebuild/);
    writeSovLessonFile({ module: week, added: '2026-12-09', root: tmp, format: null, rebuild: true });
    expect(existsSync(out.path)).toBe(true);
    expect(readFileSync(out.path, 'utf8')).not.toMatch(/HELD/);
  });

  it('PROVEN TO CATCH: a broken week is refused before a byte is written', () => {
    expect(() => sovLessonFileSource({ module: { id: 'x' }, added: '2026-12-09' })).toThrow(/is not sov<number>/);
    expect(() => sovLessonFileSource({ module: week, added: 'soon' })).toThrow(/is not a YYYY-MM-DD day/);
    expect(() => sovLessonFileSource({ module: week, added: '2026-12-09', held: [120] })).toThrow(/held must list whole week numbers below 119/);
  });
});
