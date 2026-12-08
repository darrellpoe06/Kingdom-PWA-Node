// research-to-lesson-guard — proven to catch (DR-1708; DR-0076 §3).
// The real ledger passes against the real listings and the live Learn catalog,
// and each planted defect is named: a research artifact with no row, a lesson id
// that does not resolve, a hold past its date, and the shape faults around them.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  LEDGER_PATH,
  NOTES_DIR,
  SOURCES_DIR,
  RESEARCH_NOTE_PATTERN,
  ledgerFaults,
  ledgerCounts,
  queueFaults,
  researchArtifacts,
} from '../lib/research-to-lesson.js';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';

const ROOT = join(__dirname, '..', '..', '..');
const at = (p) => join(ROOT, p);
const realLedger = () => JSON.parse(readFileSync(at(LEDGER_PATH), 'utf-8'));
const realSourceDirs = () => readdirSync(at(SOURCES_DIR)).filter((d) => statSync(at(`${SOURCES_DIR}/${d}`)).isDirectory());
const realNotes = () => readdirSync(at(NOTES_DIR)).filter((n) => statSync(at(`${NOTES_DIR}/${n}`)).isFile());

// A small world for the planted defects.
const TODAY = '2026-11-30';
const IDS = new Set(['ll1-real', 'pv-real']);
const world = (rows, extra = {}) => ({
  ledger: { rows },
  sourceDirs: ['talk-a'],
  notes: ['2026-01-01-research-review-x.md', '2026-01-02-plain-session.md', 'research-to-lesson.json'],
  catalogIds: IDS,
  today: TODAY,
  ...extra,
});
const SRC = `${SOURCES_DIR}/talk-a`;
const NOTE = `${NOTES_DIR}/2026-01-01-research-review-x.md`;
const good = () => [
  { path: SRC, lessonBound: true, state: 'lesson', lessons: ['ll1-real'] },
  { path: NOTE, lessonBound: false, kind: 'infrastructure', why: 'Hosting architecture, nothing to teach.' },
];

describe('research-to-lesson ledger (DR-1708)', () => {
  it('the real ledger covers every research artifact, and every id resolves in the live catalog', () => {
    const catalogIds = new Set();
    for (const c of buildCatalogCourseDescriptors()) for (const r of c.schedule || []) if (r && r.id) catalogIds.add(r.id);
    expect(catalogIds.size, 'the catalog read came back empty').toBeGreaterThan(500);
    const faults = ledgerFaults({ ledger: realLedger(), sourceDirs: realSourceDirs(), notes: realNotes(), catalogIds, today: TODAY });
    expect(faults).toEqual([]);
  }, 120_000);

  it('the real ledger is measured, not vacuous', () => {
    const n = ledgerCounts(realLedger());
    const artifacts = researchArtifacts({ sourceDirs: realSourceDirs(), notes: realNotes() });
    expect(n.rows).toBe(artifacts.length);
    expect(n.sources).toBeGreaterThanOrEqual(4);
    expect(n.notes).toBeGreaterThanOrEqual(48);
    expect(n.lessonBound).toBeGreaterThanOrEqual(10);
    expect(n.lesson + n.hold + n.notALesson).toBe(n.lessonBound);
  });

  it('the Lee Jenkins research is closed by L351, Darby is closed by his fourteen, and the leaders inventory is a dated hold', () => {
    const rows = Object.fromEntries(realLedger().rows.map((r) => [r.path, r]));
    expect(rows[`${NOTES_DIR}/2026-06-02-research-review-youtube-Cm_FQXuT76Y.md`].lessons).toEqual([
      'll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the',
    ]);
    // 2026-12-08: Darby was a hold on PR #2958; #2958 merged 2026-12-01, so the row is
    // now the fourteen pv-darby-* lessons it carried (was: state 'hold', link /pull/2958).
    expect(rows[`${SOURCES_DIR}/darby-sermons`].state).toBe('lesson');
    expect(rows[`${SOURCES_DIR}/darby-sermons`].lessons).toHaveLength(14);
    expect(rows[`${SOURCES_DIR}/darby-sermons`].lessons.every((id) => id.startsWith('pv-darby-'))).toBe(true);
    expect(rows[`${NOTES_DIR}/2026-11-26-leaders-lessons-inventory.md`].state).toBe('hold');
    expect(rows[`${NOTES_DIR}/2026-10-07-research-review-the-freedom-yeshua-recording-claim-by-claim.md`].state).toBe('not-a-lesson');
  });

  it('the note pattern is the measured one, and a ledger file is not a note', () => {
    expect(RESEARCH_NOTE_PATTERN.test('2026-11-26-prophetic-voices-research-leads.md')).toBe(true);
    expect(RESEARCH_NOTE_PATTERN.test('2026-11-26-leaders-lessons-inventory.md')).toBe(true);
    expect(researchArtifacts({ notes: ['research-to-lesson.json'] })).toEqual([]);
  });

  it('a clean small world passes (so every fault below is the plant, not the fixture)', () => {
    expect(ledgerFaults(world(good()))).toEqual([]);
  });

  it('CATCHES a research artifact with no row', () => {
    const f = ledgerFaults(world(good().slice(1)));
    expect(f).toEqual([`${SRC}: a research artifact with no row in the ledger`]);
    const g = ledgerFaults(world(good(), { notes: ['2026-01-01-research-review-x.md', '2026-02-02-new-research.md'] }));
    expect(g).toEqual([`${NOTES_DIR}/2026-02-02-new-research.md: a research artifact with no row in the ledger`]);
  });

  it('CATCHES a lesson row whose id does not resolve', () => {
    const rows = good();
    rows[0].lessons = ['ll1-real', 'll999-never-built'];
    expect(ledgerFaults(world(rows))).toEqual([`${SRC}: lesson ll999-never-built does not resolve in the catalog`]);
    rows[0].lessons = [];
    expect(ledgerFaults(world(rows))).toEqual([`${SRC}: state lesson names no lesson ids`]);
  });

  it('CATCHES a hold past its date, and a hold with no reason or no date', () => {
    const rows = good();
    rows[0] = { path: SRC, lessonBound: true, state: 'hold', reason: 'Waiting on two answers from Darrell.', reReview: '2026-11-29' };
    expect(ledgerFaults(world(rows))[0]).toMatch(/past its re-review date \(2026-11-29\)/);
    rows[0].reReview = TODAY;
    expect(ledgerFaults(world(rows))).toEqual([]);
    rows[0] = { path: SRC, lessonBound: true, state: 'hold' };
    expect(ledgerFaults(world(rows))).toEqual([`${SRC}: a hold needs its reason`, `${SRC}: a hold needs a reReview date (YYYY-MM-DD)`]);
  });

  it('CATCHES a lesson-bound row with no single state, and not-a-lesson with no reason', () => {
    const rows = good();
    rows[0] = { path: SRC, lessonBound: true };
    expect(ledgerFaults(world(rows))[0]).toMatch(/ends in exactly one state/);
    rows[0] = { path: SRC, lessonBound: true, state: 'not-a-lesson' };
    expect(ledgerFaults(world(rows))).toEqual([`${SRC}: not-a-lesson needs its reason`]);
  });

  it('CATCHES a sources/ directory marked not lesson-bound, and a not-lesson-bound row with no why', () => {
    const rows = good();
    rows[0] = { path: SRC, lessonBound: false, kind: 'vendor', why: 'Claimed to be infrastructure.' };
    expect(ledgerFaults(world(rows))).toEqual([`${SRC}: a sources/ directory is always lesson-bound`]);
    const r2 = good();
    r2[1] = { path: NOTE, lessonBound: false };
    expect(ledgerFaults(world(r2))).toEqual([
      `${NOTE}: not lesson-bound needs a kind (infrastructure, network, vendor, business, product, process)`,
      `${NOTE}: not lesson-bound needs a one-line why`,
    ]);
  });

  it('CATCHES a stale row and a doubled row', () => {
    const rows = [...good(), { path: `${NOTES_DIR}/2025-01-01-research-gone.md`, lessonBound: false, kind: 'vendor', why: 'A note that was deleted.' }];
    expect(ledgerFaults(world(rows))).toEqual([
      `${NOTES_DIR}/2025-01-01-research-gone.md: no such research artifact (stale row, or a name that is not research)`,
    ]);
    expect(ledgerFaults(world([...good(), good()[1]]))).toEqual([`${NOTE}: two rows`]);
  });

  it('the builder queue holds the research-filed lessons the builder has not finished, measured from the NAS rows', () => {
    const q = realLedger().builderQueue;
    expect(q.rows.length).toBeGreaterThanOrEqual(8);
    for (const id of ['65241324', '29d2c703', '7a79db92', '825019ca', '2e7ef925', 'f60ed2a5', 'c671009b', '84f74456']) {
      expect(
        q.rows.some((r) => r.row.startsWith(id)),
        `the 2026-11-24 row ${id} is in the queue`
      ).toBe(true);
    }
    expect(JSON.stringify(realLedger())).not.toMatch(/TS_AUTHKEY|tailscale/i);
  });

  it('CATCHES a builder-queue hold past its date, a built row whose id does not resolve, and a doubled row', () => {
    const hold = { row: 'aaaaaaaa-1', state: 'hold', reason: 'The builder is being fixed in its own session.', reReview: '2026-11-29' };
    expect(queueFaults({ queue: { rows: [hold] }, catalogIds: IDS, today: TODAY })[0]).toMatch(/builderQueue aaaaaaaa: the hold is past its re-review date/);
    const built = { row: 'bbbbbbbb-2', state: 'lesson', lessons: ['ll999-never-built'] };
    expect(queueFaults({ queue: { rows: [built] }, catalogIds: IDS, today: TODAY })).toEqual([
      'builderQueue bbbbbbbb: lesson ll999-never-built does not resolve in the catalog',
    ]);
    const ok = { row: 'cccccccc-3', state: 'lesson', lessons: ['ll1-real'] };
    expect(queueFaults({ queue: { rows: [ok, ok] }, catalogIds: IDS, today: TODAY })).toEqual(['builderQueue cccccccc: two rows']);
    expect(ledgerFaults(world(good(), { ledger: { rows: good(), builderQueue: { rows: [hold] } } }))).toHaveLength(1);
  });
});
