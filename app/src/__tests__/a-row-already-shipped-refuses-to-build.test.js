// @vitest-environment node
// A ROW ALREADY SHIPPED REFUSES TO BUILD -- the sweep DR-1250 asked for.
// =============================================================================
// DR-1250 (2026-10-27) found the bell calling four live lessons a backlog, and
// closed by naming the real defect: the sweep that caught it "was run four
// times, by hand, in one session. A check run four times by hand is a check
// that belongs in the instrument."
//
// 2026-10-28 made it urgent. While the runner's tailnet key was refused
// (DR-1269), the intake Routine's permitted fallback -- the hosted Supabase
// connector -- was measured against the ledger: it lists 22 rows as waiting and
// TWENTY are named in shipped decision records, three of them shipped hours
// earlier the same night. It is a different database from the one the app and
// the tagging road use, so its tags cannot be trusted, and `lesson-captured`
// is useless as the test precisely when it is needed.
//
// The ledger is the witness both roads share: a shipped lesson has a decision
// record, and that record names the row it came from. These cases pin that
// against the REAL ledger, not a fixture, because a fixture would not have
// caught either failure.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { sweep, anyShipped, readLedger, MIN_ID, DECISIONS, ledgerFreshness, ledgerFromGit } from '../../../scripts/lesson-row-shipped-sweep.mjs';

const REPO = resolve(import.meta.dirname, '../../..');
const TOOL = join(REPO, 'scripts', 'lesson-row-shipped-sweep.mjs');
const run = (...args) => spawnSync('node', [TOOL, ...args], { encoding: 'utf8' });

// Rows shipped on 2026-10-27/28, each with the record that names it. These are
// the three the hosted connector still listed as waiting.
const SHIPPED = [
  ['60972a31-db63-4959-8a50-ee58a28643d4', 'DR-1258'], // sov52
  ['d56b9e85-1903-4004-b6ec-04cb319784b0', 'DR-1259'], // ll268
  ['b97aa626-fb49-4347-b75c-3040eade2344', 'DR-1260'], // ll269
];

describe('the ledger is read, not the tags', () => {
  it('reads the real decision records and finds a lot of them', () => {
    const ledger = readLedger();
    expect(ledger.length).toBeGreaterThan(500);
    for (const rec of ledger) expect(rec.dr).toMatch(/^DR-\d{4}$/);
  });

  it('names the record for each row shipped this week, citing the whole id', () => {
    const found = sweep(SHIPPED.map(([id]) => id));
    for (const [id, dr] of SHIPPED) {
      expect(found.get(id).drs, `${id} should be named by ${dr}`).toContain(dr);
      expect(found.get(id).exact, `${id} is cited by its whole id`).toBe(true);
    }
    expect(anyShipped(found)).toBe(true);
  });

  it('a row no record names comes back unknown, not shipped', () => {
    // A well-formed uuid that is deliberately not in the ledger.
    const found = sweep(['00000000-dead-4bee-9999-ffffffffffff']);
    expect([...found.values()][0].drs).toEqual([]);
    expect(anyShipped(found)).toBe(false);
  });

  // THE DEFECT THE FIRST VERSION OF THIS TOOL HAD, pinned so it cannot return.
  // It searched the FULL uuid only. The ledger conventionally cites a row by
  // its first eight characters, so these two -- long since handled -- came back
  // UNKNOWN, which is the direction that lets a live lesson be rebuilt.
  it('finds a row the ledger cites by PREFIX only, and says the match is weaker', () => {
    const byPrefixOnly = [
      ['c3285321-3515-4a31-af33-438213bece79', 'DR-0771'],
      ['7ce13700-8255-4970-a5aa-079a20ac8dd0', 'DR-0768'],
    ];
    const found = sweep(byPrefixOnly.map(([id]) => id));
    for (const [id, dr] of byPrefixOnly) {
      expect(found.get(id).drs, `${id} should be found via its prefix in ${dr}`).toContain(dr);
      expect(found.get(id).exact, `${id} is cited by prefix, not whole id`).toBe(false);
    }
    expect(anyShipped(found)).toBe(true);
  });

  it('a prefix-only hit still fails the exit code, and says to read the record', () => {
    const r = run('c3285321-3515-4a31-af33-438213bece79');
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/SHIPPED\?/);
    expect(r.stdout).toMatch(/prefix only/);
    expect(r.stdout).toContain('DR-0771');
  });
});

describe('it refuses rather than guesses', () => {
  it('an id too short to search safely is refused, not answered', () => {
    expect(() => sweep(['7a74'])).toThrow(/too short/);
    const r = run('7a74');
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/REFUSED/);
    // and it must not have printed a verdict for it
    expect(r.stdout).not.toMatch(/SHIPPED|unknown/);
  });

  it(`MIN_ID is at least 8, because a short prefix matches unrelated hashes`, () => {
    expect(MIN_ID).toBeGreaterThanOrEqual(8);
  });

  // THE FALSE POSITIVE THE PREFIX FIX INTRODUCED, pinned. Searching the bare
  // 8-char prefix as a substring made the fabricated id 00000000-... read as
  // SHIPPED, because DR-1235 carries the epoch 1761500000000. A false SHIPPED
  // blocks a teaching nobody has built, so the prefix must stand alone rather
  // than sit inside a longer hex run.
  it('a prefix buried in a longer hex run is not a citation', () => {
    const found = sweep(['00000000-dead-4bee-9999-ffffffffffff']);
    expect([...found.values()][0].drs).toEqual([]);
    expect(anyShipped(found)).toBe(false);
  });

  it('an id that is not hex is refused rather than compiled into a regex', () => {
    expect(() => sweep(['../../etc/passwd'])).toThrow(/not a row id/);
    expect(() => sweep(['(a|b)+cccccccc'])).toThrow(/not a row id/);
  });

  it('no arguments is a usage error, never a silent pass', () => {
    const r = run();
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/usage/);
  });
});

describe('the exit code is what a build lane can refuse on (proven to catch)', () => {
  it('exits 1 naming the record when a shipped row is offered', () => {
    const r = run(SHIPPED[0][0]);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/SHIPPED/);
    expect(r.stdout).toContain(SHIPPED[0][1]);
    expect(r.stderr).toMatch(/ALREADY SHIPPED/);
  });

  it('exits 0 when nothing offered is shipped', () => {
    const r = run('00000000-dead-4bee-9999-ffffffffffff');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/unknown/);
  });

  it('a mixed batch still fails, so one shipped row cannot ride in beside new ones', () => {
    const r = run('00000000-dead-4bee-9999-ffffffffffff', SHIPPED[1][0]);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/unknown/);
    expect(r.stdout).toMatch(/SHIPPED/);
    expect(r.stderr).toMatch(/1 of 2/);
  });

  it('DECISIONS points at the repository ledger, not a copy', () => {
    expect(DECISIONS).toBe(join(REPO, 'docs', 'decisions'));
  });
});

// =============================================================================
// SHIPPED says the ledger NAMES the row, not that each record is its lesson
// =============================================================================
// Added 2026-11-03 after the label was MIS-READ in a report, by me, in the
// house style. The sweep printed `8d290c20 -> DR-0684, DR-0685` and that went
// into a table of "already built as" rows as though both were lessons. Only
// DR-0684 is: DR-0685 is the Android dictation fix, whose own front matter says
// of that row "the evidence; not modified here, another lane owns it". Three
// more of the same shape were published in the same table (DR-0712 the
// diarization pipeline, DR-0739 an L202 defect fix, DR-0741 the arrivals bell).
//
// DR-1270 §42 had ALREADY recorded the cause -- "a decision record that QUOTES
// a row id thereby marks that row shipped" -- and I had read that line. So the
// defect was never in the grep; it was in the one word the grep prints. The
// word now carries its own limit, and these cases keep it there.
//
// THE REFUSAL IS NOT WEAKENED, and that is the point of the last case: a false
// UNKNOWN is the direction DR-1270 §37 calls dangerous, because it permits
// rebuilding a live lesson. This is a relabel, never a relaxation.
describe('the sweep says what a ledger hit proves, and what it does not', () => {
  it('names the records rather than implying each one is the lesson', () => {
    const r = run(SHIPPED[0][0]);
    expect(r.stdout, 'the line must read "named in <records>"').toMatch(/->\s+named in DR-\d{4}/);
  });

  it('prints the limit of the word, once, whenever anything was found', () => {
    const r = run(SHIPPED[0][0]);
    expect(r.stdout).toMatch(/SHIPPED means the ledger NAMES this row/);
    expect(r.stdout, 'it must say plainly what the hit does NOT prove')
      .toMatch(/does NOT mean each record listed is/);
    expect(r.stdout, 'it must name the three innocent ways a record can carry a row id')
      .toMatch(/evidence of a bug.*pipeline.*count on a screen/s);
    expect(r.stdout, "it must cite where this was already recorded").toMatch(/DR-1270/);
    expect(r.stdout, 'and it must point the reader at the one thing that answers it')
      .toMatch(/open the record and read where it names the row/);
  });

  it('says nothing about the limit when nothing was found — a clean unknown stays clean', () => {
    const r = run('00000000-dead-4bee-9999-ffffffffffff');
    expect(r.status).toBe(0);
    expect(r.stdout).not.toMatch(/SHIPPED means the ledger NAMES/);
  });

  it('PROVEN NOT TO WEAKEN: a named row still exits 1 and still says do not build', () => {
    const r = run(SHIPPED[0][0]);
    expect(r.status, 'relabelling must not turn a refusal into a pass').toBe(1);
    expect(r.stderr).toMatch(/ALREADY SHIPPED -- do not build them/);
    expect(r.stderr, 'the stderr line carries the same qualifier').toMatch(/named in the ledger/);
  });
});

// ── AN UNKNOWN FROM A STALE LEDGER IS NOT AN ANSWER (DR-1881) ───────────────
// MEASURED 2026-12-15: this sweep was run over 64 waiting rows from a checkout
// on a branch that predated seven shipped records, and answered `unknown` for
// all seven. `c5fc2e13` is named in DR-1852 in plain sight; its lesson (L396)
// was merged and live. That is DR-1270 §37's FALSE UNKNOWN by a third route --
// a correct search of the wrong tree -- and it permits rebuilding a live
// lesson, which DR-0610 forbids and DR-1250 measured the cost of.
//
// The real end-to-end proof is recorded in DR-1881 rather than re-staged here,
// because staging it needs a second checkout at an older commit: run from the
// stale tree, the guarded CLI exits 2 on that exact id instead of answering.
// These cases pin the logic that decides it, and that the live repo reads
// current so the gate cannot sit permanently refusing.
describe('an unknown from a stale ledger is not an answer (DR-1881)', () => {
  const listing = (names) => ({ ok: true, out: names.join('\n'), detail: '' });
  const bad = (detail) => ({ ok: false, out: '', detail });
  const MAIN = ['DR-1852-the-ear-trieth-words-l396.md', 'DR-1835-they-shall-not-build.md'];

  it('a checkout holding every record main has reads current, with nothing missing', () => {
    const f = ledgerFreshness({ run: () => listing(MAIN), onDisk: [...MAIN] });
    expect(f.state).toBe('current');
    expect(f.missing).toEqual([]);
  });

  it('AHEAD IS NOT STALE: a branch that ADDS a record is still current', () => {
    // The first version compared tree hashes and called any difference stale,
    // so it refused on every branch that adds a record -- including the branch
    // that introduced it. A record this tree adds can hide nothing.
    const f = ledgerFreshness({ run: () => listing(MAIN), onDisk: [...MAIN, 'DR-1881-an-unknown.md'] });
    expect(f.state).toBe('current');
  });

  it('PROVEN-TO-CATCH: a record main has and this tree lacks reads stale, and NAMES it', () => {
    const f = ledgerFreshness({ run: () => listing(MAIN), onDisk: ['DR-1835-they-shall-not-build.md'] });
    expect(f.state).toBe('stale');
    expect(f.missing).toEqual(['DR-1852-the-ear-trieth-words-l396.md']);
  });

  it('an unresolvable origin/main is UNPROVABLE, never current (DR-0125: unknown freshness is not fresh)', () => {
    const f = ledgerFreshness({ run: () => bad("fatal: ambiguous argument 'origin/main'") });
    expect(f.state).toBe('unprovable');
    expect(f.state).not.toBe('current');
  });

  it('a missing git is UNPROVABLE rather than an exception', () => {
    expect(ledgerFreshness({ run: () => bad('spawnSync git ENOENT') }).state).toBe('unprovable');
  });

  it('an empty listing is UNPROVABLE, not vacuously current', () => {
    // Zero missing of zero wanted would read as current and pass the whole
    // gate on a broken git read. git ls-tree run from a subdirectory does
    // exactly that -- it scopes to the cwd and lists nothing.
    expect(ledgerFreshness({ run: () => listing([]), onDisk: [] }).state).toBe('unprovable');
  });

  it('the gap is READ, so a behind branch gets an answer rather than a refusal', () => {
    const text = 'app lesson row `c5fc2e13-4f64-4683-a285-2953b8cf7928`';
    const g = ledgerFromGit(['DR-1852-the-ear-trieth-words-l396.md'], { run: () => ({ ok: true, out: text, detail: '' }) });
    expect(g.ok).toBe(true);
    expect(g.ledger).toHaveLength(1);
    expect(g.ledger[0].dr).toBe('DR-1852');
  });

  it('PROVEN-TO-CATCH: an id unknown here is found in the record only main has', () => {
    // The real case. From a checkout 63 records behind, c5fc2e13 read unknown
    // while DR-1852 names it and L396 is live. Sweeping the gap finds it.
    const gap = [{ dr: 'DR-1852', file: 'DR-1852-the-ear-trieth-words-l396.md', text: 'app lesson row `c5fc2e13-4f64-4683-a285-2953b8cf7928`' }];
    const late = sweep(['c5fc2e13-4f64-4683-a285-2953b8cf7928'], gap);
    expect([...late.values()][0].drs).toEqual(['DR-1852']);
  });

  it('a gap that cannot be read is a refusal, not an unknown', () => {
    const g = ledgerFromGit(['DR-1852-the-ear-trieth-words-l396.md'], { run: () => bad('fatal: path does not exist') });
    expect(g.ok).toBe(false);
    expect(g.detail).toMatch(/could not read/);
  });

  it('the live repository can always be judged: never UNPROVABLE in a real checkout', () => {
    // Deliberately not asserting `current`: main moves hourly here, so a
    // branch is routinely behind by a record or two and that is not a fault.
    // What must always hold is that the reading is POSSIBLE.
    expect(ledgerFreshness().state).not.toBe('unprovable');
  });
});
