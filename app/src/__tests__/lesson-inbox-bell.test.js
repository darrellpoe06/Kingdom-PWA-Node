// =============================================================================
// lesson-inbox-bell.test — the bell replaces the hourly AI timer (DR-0725)
// =============================================================================
// Darrell 2026-09-30: "I don't like timers... they cost more than we need...
// don't we have a better solution/s?" and 2026-10-01: "Why can't it just be
// triggered by me doing the lesson so it's not a timer!!!!!"
// Proves: the bell's decision (ring only on a changed waiting set, never a
// body, under a per-day cap); the workflow's triggers (no schedule) and
// brakes; the 0243 NOTIFY payloads carry no body; the app's lesson save is the
// ring (the insert the 0243 trigger rings on) and sends nothing else; and no
// merge lane ever touches `bell/*`.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseWaiting,
  decide,
  formatComment,
  lastRungKeys,
  waitingKeys,
  ringsToday,
  MARKER,
  MAX_PER_DAY,
  milestone,
  progressOf,
  formatStatus,
  parseVersions,
  parsePrs,
  humanSeconds,
  staleAlarms,
  shippedButUnmarked,
  gatesFailedIn,
  handbackCause,
  causeRollup,
  PRINTABLE_GATES,
  lastRingAt,
  wasHandedBack,
} from '../../../scripts/lesson-inbox-bell.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const read = (p) => readFileSync(join(REPO, p), 'utf8');
const WF = (n) => read(`.github/workflows/${n}`);

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const WHO = 'f13843f2-742b-4f8a-82af-7ecfbdc536ec';
const line = (id, tags) => `${id}|2026-09-30 12:00:00+00|${WHO}|app|${JSON.stringify(tags)}|412`;

describe('the bell decides (waiting-set diff, never a body)', () => {
  it('rings on the first waiting row, then stays quiet while nothing changed', () => {
    const rows = parseWaiting(line(A, ['lesson']));
    const first = decide(rows, []);
    expect(first).toMatchObject({ post: true, reason: 'first ring', waiting: 1 });
    const body = formatComment(rows, first.keys);
    expect(decide(rows, ['unrelated comment', body])).toMatchObject({ post: false, reason: 'nothing changed since the last ring' });
  });

  it('rings again when the set changes, and stays quiet when nothing waits', () => {
    const one = parseWaiting(line(A, ['lesson']));
    const body = formatComment(one, waitingKeys(one));
    const two = parseWaiting([line(A, ['lesson']), line(B, ['lesson', 'voice-transcript'])].join('\n'));
    expect(decide(two, [body])).toMatchObject({ post: true, reason: 'a row reached a new milestone', waiting: 2 });
    expect(decide([], [body])).toMatchObject({ post: false, reason: 'nothing in flight' });
    // a row leaving the set (captured by the intake) is not news
    const both = formatComment(two, waitingKeys(two));
    expect(decide(one, [both])).toMatchObject({ post: false, reason: 'nothing changed since the last ring' });
  });

  it('PROVEN TO CATCH: a row the NAS tried and handed back rings again; bookkeeping tags do not', () => {
    const before = parseWaiting(line(A, ['lesson']));
    const body = formatComment(before, waitingKeys(before));
    const mirrored = parseWaiting(line(A, ['lesson', 'mirrored', 'build:0123abcd']));
    expect(decide(mirrored, [body]).post).toBe(false);
    const failed = parseWaiting(line(A, ['lesson', 'build:claimed@2026-09-30T12:01:00Z', 'build:failed@2026-09-30T12:09:00Z', 'build-failed']));
    expect(decide(failed, [body]).post).toBe(true);
  });

  it('PROVEN TO CATCH (DR-0771): a stale alarm on a waiting row is new news, the comment names it, a handed-back row keeps both counts', () => {
    const base = { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', created_by: 'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc', created_at: '2026-10-04T13:50:31Z' };
    const quiet = [{ ...base, tags: ['lesson', 'voice'] }];
    const first = decide(quiet, [], { now: Date.parse('2026-10-07T04:00:00Z') });
    expect(first.post).toBe(true);
    const rang = [{ body: formatComment(quiet, first.keys), created_at: '2026-10-04T13:51:00Z' }];
    expect(decide(quiet, rang, { now: Date.parse('2026-10-07T04:00:00Z') }).post).toBe(false);
    // 0252 writes the alarm FIELD on the row: the milestone changes, the bell rings again.
    const alarmed = [{ ...base, tags: ['lesson', 'voice', 'stale-alarm@2026-10-07T04:00:00Z'] }];
    expect(milestone(alarmed[0].tags)).toBe('waiting#s1');
    const again = decide(alarmed, rang, { now: Date.parse('2026-10-07T04:00:10Z') });
    expect(again.post, 'the alarm tag did not ring the bell').toBe(true);
    const body = formatComment(alarmed, again.keys, { now: Date.parse('2026-10-07T04:00:10Z') });
    expect(body).toMatch(/1 past the stale alarm/);
    expect(body).toMatch(/ALARM rang 1× \(last 2026-10-07T04:00:00Z\), waited 62 h/);
    // A second alarm is news again; a handed-back row carries both counts.
    expect(milestone(['lesson', 'stale-alarm@2026-10-07T04:00:00Z', 'stale-alarm@2026-10-08T04:00:00Z'])).toBe('waiting#s2');
    expect(milestone(['lesson', 'build:claimed@2026-10-04T14:04:36Z', 'build:failed@2026-10-04T14:04:44Z', 'stale-alarm@2026-10-07T04:00:00Z'])).toBe(
      'waiting#b2#s1'
    );
    expect(staleAlarms(['lesson', 'stale-alarm@2026-10-08T04:00:00Z', 'stale-alarm@2026-10-07T04:00:00Z', 'stale-alarm@nope'])).toEqual([
      '2026-10-07T04:00:00Z',
      '2026-10-08T04:00:00Z',
    ]);
  });

  it('PROVEN TO CATCH: no body ever reaches the comment, even if one were in the input', () => {
    const rows = parseWaiting(line(A, ['lesson']));
    rows[0].body = 'THE SECRET WORDS OF THE LESSON';
    const out = formatComment(rows, waitingKeys(rows));
    expect(out).not.toContain('SECRET');
    // `reason` joined this set in DR-1972 and it is the ONE field that carries
    // prose, because DR-1935's reader was dead without it. The guarantee below
    // narrows rather than widens: the reason reaches the bell, and never the
    // comment -- proven just below, and again in "the reason survives the real
    // parse path". Anything NEW appearing in this list is a body risk.
    expect(Object.keys(parseWaiting(line(A, ['lesson']))[0]).sort()).toEqual(['created_at', 'created_by', 'id', 'reason', 'tags']);
    expect(out).toContain('at `2026-09-30 12:00:00+00`');
    // a tag that could close the marker or inject markup is dropped
    const evil = parseWaiting(line(A, ['lesson', 'x --> <b>', '`boom`']));
    expect(evil[0].tags).toEqual(['lesson']);
    // free-text tags (a build-reason: can quote anything) never reach `tags`
    const quoting = parseWaiting(line(A, ['lesson', 'build-reason:the words of a lesson']));
    expect(quoting[0].tags).toEqual(['lesson']);
    // it IS kept in `reason` (DR-1972) -- and must never be printed from there
    expect(quoting[0].reason).toBe('the words of a lesson');
    expect(formatComment(quoting, waitingKeys(quoting))).not.toContain('the words of a lesson');
    expect(out).toContain(A);
    expect(out).toContain(WHO);
    expect(out).toContain(`<!-- ${MARKER} keys=${A}|waiting -->`);
  });

  it('reads only its own marker, and the newest one (bodies or { body, created_at })', () => {
    expect(lastRungKeys(['hello'])).toBeNull();
    expect(lastRungKeys([`<!-- ${MARKER} keys=${A} -->`, `<!-- ${MARKER} keys=${A},${B} -->`])).toEqual([A, B]);
    expect(lastRungKeys([{ body: `<!-- ${MARKER} keys=${B} -->`, created_at: '2026-10-01T00:00:00Z' }])).toEqual([B]);
  });

  it('PROVEN TO CATCH: the per-day cap holds the ring (never more wakes than the hourly Routine)', () => {
    expect(MAX_PER_DAY).toBe(24);
    const now = Date.parse('2026-10-01T12:00:00Z');
    const rung = (i, at) => ({ body: `x <!-- ${MARKER} keys=k${i} -->`, created_at: at });
    const recent = Array.from({ length: 3 }, (_, i) => rung(i, '2026-10-01T06:00:00Z'));
    const old = Array.from({ length: 5 }, (_, i) => rung(i + 10, '2026-09-29T06:00:00Z'));
    expect(ringsToday([...old, ...recent, { body: 'not ours', created_at: '2026-10-01T06:00:00Z' }], now)).toBe(3);
    const rows = parseWaiting(line(A, ['lesson']));
    expect(decide(rows, [...old, ...recent], { maxPerDay: 3, now })).toMatchObject({ post: false, today: 3 });
    expect(decide(rows, [...old, ...recent], { maxPerDay: 4, now })).toMatchObject({ post: true, today: 3 });
    expect(decide(rows, old, { maxPerDay: 3, now })).toMatchObject({ post: true, today: 0 });
  });

  it('PROVEN TO CATCH: every query selects the body only as a length, and never a prompt', () => {
    for (const f of ['scripts/lesson-inbox-waiting.sql', 'scripts/lesson-inbox-progress.sql']) {
      const sql = read(f).replace(/^--.*$/gm, '');
      expect(sql).toMatch(/length\(coalesce\(body,''\)\)/);
      expect(sql.replace(/length\(coalesce\(body,''\)\)/, '')).not.toMatch(/\bbody\b/);
    }
    const v = read('scripts/lesson-builder-versions.sql').replace(/^--.*$/gm, '');
    expect(v).not.toMatch(/\bbody\b|prompt_text|prompt_sha256/);
    const sh = read('scripts/lesson-builder-status.sh');
    expect(sh).toContain('lesson-inbox-progress.sql');
    expect(sh).toContain('lesson-builder-versions.sql');
    expect(sh).not.toMatch(/SELECT[^;]*\bbody\b/);
  });
});

const C = 'build:claimed@2026-10-01T01:00:30Z';
const G = 'build:gated@2026-10-01T01:21:00Z';
const GROUP = '33333333-3333-4333-8333-333333333333';

describe('the bell reports progress, milestone by milestone (DR-0725: "how long?")', () => {
  const NOW = Date.parse('2026-10-01T01:30:30Z');
  const at = (tags) => parseWaiting(line(A, tags));

  it('PROVEN TO CATCH: each milestone is new news, a re-tag is not', () => {
    expect(milestone(['lesson'])).toBe('waiting');
    expect(milestone(['lesson', 'lesson-building', C])).toBe('building');
    expect(milestone(['lesson', 'lesson-building', 'build:gated@2026-09-30T01:00:00Z', C])).toBe('building');
    expect(milestone(['lesson', 'lesson-building', C, G])).toBe('gated');
    expect(milestone(['lesson', 'awaiting-review', C, G])).toBe('awaiting-review');
    expect(milestone(['lesson', 'lesson-captured', 'lesson-published', 'build:published@2026-10-01T01:40:00Z'])).toBe('shipped');
    expect(milestone(['thought'])).toBeNull();
    let prev = [];
    for (const tags of [
      ['lesson'],
      ['lesson', 'lesson-building', C],
      ['lesson', 'lesson-building', C, G],
      ['lesson', 'lesson-captured', 'lesson-published', C, G, 'build:published@2026-10-01T01:40:00Z'],
    ]) {
      const rows = at(tags);
      expect(decide(rows, prev, { now: NOW }).post).toBe(true);
      prev = [{ body: formatComment(rows, waitingKeys(rows), { now: NOW }), created_at: '2026-10-01T01:00:00Z' }];
      expect(decide(at([...tags, 'mirrored']), prev, { now: NOW }).post).toBe(false);
    }
  });

  it('a building row shows its start, elapsed time, attempt and writer; never a body', () => {
    const rows = at([
      'lesson',
      'build:claimed@2026-09-30T23:00:00Z',
      'build:failed@2026-09-30T23:30:00Z',
      'build-failed',
      'lesson-building',
      C,
      'build:writing@2026-10-01T01:02:00Z',
      'build-writer:claude-cli',
      'build-reason:the words of a lesson',
    ]);
    rows[0].body = 'THE SECRET WORDS';
    const p = progressOf(rows[0], { now: NOW });
    expect(p).toMatchObject({ milestone: 'building', started: '2026-10-01T01:00:30Z', elapsed: 1800, attempt: 2, writers: ['claude-cli'] });
    const out = formatComment(rows, waitingKeys(rows), { now: NOW });
    expect(out).toContain('**building on the NAS** · started `2026-10-01T01:00:30Z` · elapsed 30 min 0 s · attempt 2');
    expect(out).not.toMatch(/SECRET|the words of a lesson/);
    expect(out).toContain('0 waiting for the intake · 1 building on the NAS');
  });

  it('gates and the PR show once the NAS reports them', () => {
    const versions = parseVersions([`${GROUP}|claude-cli|true|f|2026-10-01 01:20:00+00`, `${GROUP}|gemini|false|f|x`, 'junk|x|y|z'].join('\n'));
    expect(versions).toHaveLength(2);
    const prs = parsePrs(
      JSON.stringify([
        { number: 1901, url: 'https://github.com/darrellpoe06/Kingdom-PWA-Node/pull/1901', headRefName: 'claude/lesson-l230-the-keeper', state: 'OPEN' },
        { number: 5, url: 'javascript:alert(1)', headRefName: 'claude/lesson-l230-x', state: 'OPEN' },
      ])
    );
    expect(prs.map((p) => p.number)).toEqual([1901]);
    const rows = at([
      'lesson',
      'lesson-captured',
      'lesson-published',
      C,
      `build-group:${GROUP}`,
      G,
      'build-lesson:L230',
      'build-writer:claude-cli',
      'lesson-id:the-keeper',
      'build:published@2026-10-01T01:40:00Z',
    ]);
    const out = formatComment(rows, waitingKeys(rows), { versions, prs, now: NOW });
    expect(out).toContain('gates: claude-cli passed, gemini failed');
    expect(out).toContain('PR #1901 (open)');
    expect(out).toContain('1 shipped in the last day');
  });

  it('the status print names the service, each writer and every row in flight', () => {
    const rows = at(['lesson', 'lesson-building', C, 'build-writer:claude-cli']);
    const out = formatStatus(
      rows,
      { now: NOW },
      {
        state: 'ready',
        at: '2026-10-01T01:00:31Z',
        push_credential: 'present',
        reachable: ['claude-cli'],
        writers: [{ writer: 'claude-cli', kind: 'cli', primary: true, ok: true, why: 'signed in' }],
      }
    );
    expect(out).toContain('state: ready');
    expect(out).toContain('writer claude-cli (cli, primary): ok -- signed in');
    expect(out).toContain('building on the NAS; started 2026-10-01T01:00:30Z; elapsed 30 min 0 s; attempt 1');
    expect(out).toContain('stages: claimed@2026-10-01T01:00:30Z');
    expect(formatStatus([], {}, null)).toContain('state: unknown');
    expect(humanSeconds(3725)).toBe('1 h 2 min');
    const recent = parseWaiting(line(B, ['lesson', 'lesson-captured', 'build:abc1234', 'build-reason:words']));
    const r = formatStatus([], { now: NOW, recent }, null);
    expect(r).toContain('lesson rows made in the last day, any state: 1');
    expect(r).toContain(`${B}  made 2026-09-30 12:00:00+00  captured  [lesson-captured]`);
    const sql = read('scripts/lesson-inbox-recent.sql').replace(/^--.*$/gm, '');
    expect(sql.replace(/length\(coalesce\(body,''\)\)/, '')).not.toMatch(/\bbody\b/);
  });

  it('a shipped row names the lesson it became, on the line (DR-1187)', () => {
    // The real row a6f86a58 on 2026-10-21 printed `shipped ... [build-failed]`
    // and said nothing about what it became. It had shipped -- as ll257, at
    // 08:08 -- but answering that took six lookups, because `lesson-id:<id>`
    // is the one tag the mark filter dropped: its `$` anchor could not match
    // an id behind a colon. The id belongs on the line that raises the doubt.
    const shipped = parseWaiting(
      line(B, [
        'lesson',
        'lesson-captured',
        'lesson-published',
        'lesson-id:ll257-ten-christmases-left',
        'build-failed',
        'mirrored',
        'build:failed@2026-10-21T03:39:34Z',
        'build-reason:the first attempt stopped',
      ])
    );
    const out = formatStatus([], { now: NOW, recent: shipped }, null);
    expect(out).toContain('lesson-id:ll257-ten-christmases-left');
    // It still reads as shipped, because it is: lesson-published is only ever
    // written after the push succeeds (lesson_builder.py).
    expect(out).toContain(`${B}  made 2026-09-30 12:00:00+00  shipped`);
    // Never a body, and never the reason text -- unchanged by this.
    expect(out).not.toMatch(/the first attempt stopped/);
  });

  it('PROVEN TO CATCH: the lesson id is not swallowed by the plainer lesson- rule', () => {
    // `lesson-[a-z-]+$` cannot match `lesson-id:ll257...`, so if the new
    // alternative were dropped the id would silently vanish again -- the
    // failure is an ABSENCE, which is the kind a test has to assert for.
    const marks = (tags) => {
      const out = formatStatus([], { now: NOW, recent: parseWaiting(line(B, tags)) }, null);
      const m = out.match(/\[([^\]]*)\]/);
      return (m ? m[1] : '').split(', ').filter(Boolean);
    };
    expect(marks(['lesson', 'lesson-published', 'lesson-id:ll257-x'])).toContain('lesson-id:ll257-x');
    // A malformed id is still not printed: the filter stays a whitelist.
    expect(marks(['lesson', 'lesson-published', 'lesson-id:has a space'])).not.toContain('lesson-id:has a space');
    expect(marks(['lesson', 'lesson-published'])).toEqual(['lesson-published']);
  });
});

describe('the bell workflow: triggers and brakes', () => {
  const y = WF('lesson-inbox-bell.yml');
  it('PROVEN TO CATCH: rings on the lesson-waiting dispatch (and by hand), never on a clock', () => {
    expect(y).toMatch(/repository_dispatch:\s*\n\s*types: \[lesson-waiting\]/);
    expect(y).toMatch(/\n {2}workflow_dispatch:/);
    expect(y).not.toMatch(/^\s*schedule:/m);
    expect(y).not.toMatch(/- cron:/);
  });
  it('the dispatch payload reaches the shell only through env, filtered to ids', () => {
    expect(y).not.toMatch(/run: \|[\s\S]*?\$\{\{ github\.event\.client_payload/);
    expect(y).toContain('RANG_IDS: ${{ toJSON(github.event.client_payload.ids) }}');
  });
  it('a proof insert ends its run, so the comment that follows is the NAS dispatch', () => {
    for (const step of ['Which lesson rows are in flight', "The bell's own last comments", 'Ring only on change']) {
      const at = y.indexOf(`- name: ${step}`);
      expect(at).toBeGreaterThan(0);
      // DR-1859: the condition now also names which road read the rows.
      expect(y.slice(at, at + 260)).toMatch(/if: \$\{\{ env\.PROOF != 'insert'( &&[^\n]*)? \}\}/);
    }
    expect(y).toContain("LESSON_BELL_MAX_PER_DAY: ${{ vars.LESSON_BELL_MAX_PER_DAY || '24' }}");
    expect(y).toContain('{body, created_at}');
  });
  it('carries its lock, its budget and its kill', () => {
    expect(y).toMatch(/concurrency:\s*\n\s*group: lesson-inbox-bell\s*\n\s*cancel-in-progress: false/);
    expect(y).toMatch(/timeout-minutes: 5/);
    expect(y).toContain("if: ${{ vars.LESSON_BELL != 'off' }}");
  });
  it('reads through the shared status script and decides with the tested script', () => {
    expect(y).toContain('bash scripts/lesson-builder-status.sh bell');
    expect(WF('inbox-lessons-waiting.yml')).toContain('< scripts/lesson-inbox-waiting.sql');
    expect(y).toContain('node scripts/lesson-inbox-bell.mjs --rows bell/rows.txt --versions bell/versions.txt --prs bell/prs.json');
    expect(y).toMatch(/if \[ "\$\(echo "\$D" \| jq -r \.post\)" = "true" \]/);
  });
  it('the proof delete removes only the labelled proof rows', () => {
    expect(y).toMatch(/DELETE FROM public\.agent_inbox WHERE tags \? 'bell-proof' AND source = 'bell-proof'/);
  });
});

describe("the builder's progress is printed on the NAS road (read-only)", () => {
  it('inbox-lessons-waiting prints the service status and every row in flight', () => {
    const w = WF('inbox-lessons-waiting.yml');
    expect(w).toContain('bash scripts/lesson-builder-status.sh status --nas');
    expect(w).toContain('node scripts/lesson-inbox-bell.mjs --status');
    expect(w).not.toMatch(/INSERT|UPDATE|DELETE/);
    // It used to ban `issues: write` too, as a proxy for "this workflow
    // mutates nothing". DR-1186 gave it a rolling run log -- the way six
    // existing witnesses in this repository record themselves -- so the proxy
    // is replaced by the thing it was standing in for, stated exactly. The
    // guarantees that MATTER are unchanged and now pinned individually:
    // nothing in the database, nothing in the repository, nothing on a PR.
    expect(w).not.toMatch(/pull-requests: write|contents: write/);
    expect(w).toMatch(/^ {2}contents: read$/m);
    expect(w).toMatch(/^ {2}pull-requests: read$/m);
    // And the ONE write it may now make is to its own log, by name. This is
    // stricter than the old blanket ban, not looser: that ban said nothing
    // about what a write would be if the permission were ever granted.
    expect(w).not.toMatch(/\bgit push\b|\bgit commit\b|\bgh pr\b|\bgh release\b/);
    // THE MECHANISM CHANGED, THE GUARANTEE DID NOT (DR-1916). The three calls
    // were `gh issue list|comment|create`; the house runners have no GitHub
    // CLI, so they are REST calls over curl now. This used to read the gh
    // VERBS, which is a statement about the tool rather than about what the
    // lane may write -- so it is restated as the endpoints themselves, which
    // is the thing that was always meant (DR-1912: assert the behaviour, not
    // its description).
    expect(w).not.toMatch(/\bgh (issue|pr|api|release)\b/);
    const writes = [...w.matchAll(/-X (POST|PUT|PATCH|DELETE)[\s\S]{0,200}?https:\/\/api\.github\.com\/([^"\s]+)/g)].map(
      (m) => `${m[1]} ${m[2].replace(/\$[A-Za-z_{][^/"\s]*/g, ':x')}`
    );
    expect(new Set(writes)).toEqual(new Set(['POST repos/:x/issues/:x/comments', 'POST repos/:x/issues']));
    // and the only reads are of its own log, by the same host
    expect(w).not.toMatch(/-X (PUT|PATCH|DELETE)/);
  });
});

describe('the merge lanes never touch bell/*', () => {
  it('auto-open-pr only fires on lane branches', () => {
    const branches = [...WF('auto-open-pr.yml').matchAll(/^\s+- '([^']+)'\s*$/gm)].map((m) => m[1]);
    expect(branches.length).toBeGreaterThan(0);
    for (const b of branches) expect(b.startsWith('bell/')).toBe(false);
    expect(branches.some((b) => b === '**' || b.startsWith('*'))).toBe(false);
  });
  it('auto-merge and keep-prs-current select only lane heads', () => {
    // The lane's filter is read as written (one jq test() over headRefName) and
    // exercised as a regex: lane heads in, the bell's branch out. DR-0773 added
    // the cloud session's ccr- prefix beside claude/ (the anchor stays on each).
    const m = /select\(\.headRefName \| test\("([^"]+)"\)\)/.exec(WF('auto-merge.yml'));
    expect(m).toBeTruthy();
    const lane = new RegExp(m[1]);
    expect(lane.test('bell/lesson-inbox')).toBe(false);
    expect(lane.test('claude/x')).toBe(true);
    expect(lane.test('ccr-916ff311-lgoc4v')).toBe(true);
    expect(lane.test('xccr-anything')).toBe(false);
    expect(lane.test('main')).toBe(false);
    const keep = WF('keep-prs-current.yml');
    expect(keep).toContain('startswith(\\"claude/\\")');
    expect(keep).toContain('startswith(\\"ccr-\\")');
    expect(keep).not.toContain('startswith(\\"bell/\\")');
  });
});

// ---------------------------------------------------------------------------
// The app: a lesson save is the ring, and it sends nothing more.
// ---------------------------------------------------------------------------
const insert = vi.fn();
vi.mock('../lib/supabase.js', () => ({
  default: {
    auth: { getSession: vi.fn(async () => ({ data: { session: { user: { id: WHO } } } })) },
    from: vi.fn(() => ({
      insert: (row) => {
        insert(row);
        return { select: () => ({ single: async () => ({ data: { id: A }, error: null }) }) };
      },
    })),
  },
}));
vi.mock('../lib/table-sync.js', () => ({ getInstanceId: vi.fn(async () => 'inst-1') }));

describe('the app rings the bell by saving the lesson row', () => {
  beforeEach(() => {
    insert.mockClear();
  });

  it('a lesson save is ONE insert tagged lesson, and no network call to GitHub', async () => {
    const fetchSpy = vi.fn();
    const had = globalThis.fetch;
    globalThis.fetch = fetchSpy;
    try {
      const { relayThought } = await import('../lib/agent-inbox-sync.js');
      const res = await relayThought({ body: 'a teaching', tags: ['lesson'] });
      expect(res).toEqual({ ok: true, reason: '', id: A });
      expect(insert).toHaveBeenCalledTimes(1);
      expect(insert.mock.calls[0][0].tags).toContain('lesson');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = had;
    }
  });

  it('PROVEN TO CATCH: every 0243 NOTIFY payload is an id or a fixed word, never a body', () => {
    const sql = read('infra/supabase/migrations-auto/0243-the-lesson-builder-rings-on-the-words-keeps-every-version-and-reads-the-decision.sql');
    const calls = [...sql.matchAll(/pg_notify\(\s*'lesson_inbox'\s*,\s*([^;]+?)\);/g)].map((m) => m[1].trim());
    expect(calls).toEqual(['NEW.id::text', "'decision:' || NEW.id::text", "'backfill'"]);
    for (const c of calls) expect(c).not.toMatch(/body|prompt|NEW\.(?!id\b)/);
  });

  it('the 0243 trigger rings on exactly what the app writes', () => {
    const sql = read('infra/supabase/migrations-auto/0243-the-lesson-builder-rings-on-the-words-keeps-every-version-and-reads-the-decision.sql');
    expect(sql).toContain(`NEW.tags @> '["lesson"]'::jsonb`);
    expect(sql).toContain(`PERFORM pg_notify('lesson_inbox', NEW.id::text)`);
    expect(sql).toMatch(/AFTER INSERT OR UPDATE OF tags ON agent_inbox/);
    // DR-1635: research is always done. The door writes a research row sent for
    // a lesson; the research lane then writes the LESSON row, and that insert is
    // what rings this trigger.
    expect(read('app/src/components/OneVoiceInput.jsx')).toMatch(/relayThought\(\{ body: t, tags: \[\.\.\.lessonDoorTags\(t, isLessonDoorOwner\(email\)\)/);
    expect(read('scripts/research-create.sh')).toMatch(/'\[\\"lesson\\",\\"from-research\\"/);
  });

  it('PROVEN TO CATCH: no browser code holds a dispatch to GitHub (the NAS rings)', () => {
    const src = read('app/src/lib/agent-inbox-sync.js');
    expect(src).not.toMatch(/api\.github\.com|repository_dispatch|dispatches/);
    expect(src).toContain('THE LESSON BELL (DR-0725)');
  });

  it('the NAS listener sends the lesson-waiting dispatch from the notification, row ids only', () => {
    const py = read('infra/nas-lesson-builder/lesson_builder.py');
    expect(py).toContain('BELL_EVENT = "lesson-waiting"');
    expect(py).toMatch(/if self\.bell is not None and job_of\(payload\)\[0\] in \("row", "sweep", "stage"\):\s*\n\s*self\._ring_bell\(job_of\(payload\)\)/);
    expect(py).toContain('"client_payload": {"source": "nas-lesson-builder", "ids": sorted(ids)}');
    // the bell reads tags only, never a body
    expect(py).toContain('SELECT tags FROM public.agent_inbox WHERE id = CAST(:id AS uuid)');
    expect(py).toMatch(/"SELECT id::text, tags FROM public\.agent_inbox WHERE tags \? 'lesson'/);
  });
});

describe('a shipped lesson does not go on waiting (DR-1250)', () => {
  // MEASURED 2026-10-27: the bell said "12 waiting", oldest 110h, and FOUR were
  // already built, merged and live -- their `lesson-captured` tag was never
  // written, and that tag IS the builder's lock, so the NAS builder re-claimed
  // and rebuilt each one every hour. These are the real ids and records.
  const row = (id, tags) => ({ id, created_by: 'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc', tags });
  const WAITING = ['lesson', 'build:failed@2026-10-27T03:31:12Z'];
  const REAL = [
    ['031a898a-b98b-484e-8d06-0962dede6316', 'DR-1234-add-not-diminish-not-the-giants-and-the-edge-of-what-is-written-l261.md'],
    ['bee78650-c5bc-4701-9cb9-85a8faef8770', 'DR-1234-add-not-diminish-not-the-giants-and-the-edge-of-what-is-written-l261.md'],
    ['0593ae29-1547-46d8-b608-34ae8b09953e', 'DR-1223-nicaea-did-not-invent-him-the-word-said-it-first-l262.md'],
    ['6130c486-a7c0-4a8e-978d-a37ad1533b79', 'DR-1227-not-one-stone-the-word-jesus-spoke-over-jerusalem-l263.md'],
  ];
  const records = REAL.map(([id, file]) => ({ file: `docs/decisions/${file}`, text: `built from agent_inbox row \`${id}\`` }));

  it('names every waiting row whose teaching is already recorded', () => {
    const rows = REAL.map(([id]) => row(id, WAITING));
    const found = shippedButUnmarked(rows, records);
    expect(found.map((f) => f.id).sort()).toEqual(REAL.map(([id]) => id).sort());
    // and it says WHICH record, so the tag call needs no second search
    expect(found.find((f) => f.id.startsWith('0593ae29')).record).toMatch(/^DR-1223-/);
  });

  it('says nothing about a row that is genuinely unbuilt', () => {
    expect(shippedButUnmarked([row('60972a31-db63-4959-8a50-ee58a28643d4', WAITING)], records)).toEqual([]);
  });

  it('a prefix is not a match — a false positive would strand a teaching forever', () => {
    // A record that quotes only the first hex block must NOT count. Reporting a
    // teaching as already shipped is how one never gets built at all.
    const partial = [{ file: 'docs/decisions/DR-0001-x.md', text: 'see 0593ae29 and 6130c486' }];
    expect(
      shippedButUnmarked(
        REAL.map(([id]) => row(id, WAITING)),
        partial
      )
    ).toEqual([]);
  });

  it('only the WAITING queue counts — a build holding a row is not this defect', () => {
    const held = row(REAL[0][0], ['lesson', 'lesson-building']);
    const reviewed = row(REAL[2][0], ['lesson', 'awaiting-review']);
    expect(shippedButUnmarked([held, reviewed], records)).toEqual([]);
  });

  it('a malformed id is ignored rather than guessed at', () => {
    expect(shippedButUnmarked([row('not-a-uuid', WAITING), row('', WAITING)], records)).toEqual([]);
    expect(shippedButUnmarked([row(REAL[0][0], WAITING)], [])).toEqual([]);
    expect(shippedButUnmarked([], records)).toEqual([]);
  });

  it('the comment names them, with the remedy, above the generic advice', () => {
    const rows = [row(REAL[0][0], WAITING), row('60972a31-db63-4959-8a50-ee58a28643d4', WAITING)];
    const out = formatComment(rows, [], { records });
    expect(out).toMatch(/1 of these ALREADY SHIPPED and was never tagged/);
    expect(out).toMatch(/Tag it with/); // singular reads as English, not as a template

    expect(out).toContain(REAL[0][0]);
    expect(out).toContain('DR-1234-');
    expect(out).toMatch(/inbox-lesson-tag\.yml/);
    // the duplicate hazard is stated, not just the waste
    expect(out).toMatch(/duplicate/);
    // and it sits ABOVE the generic "rows waiting" advice
    expect(out.indexOf('ALREADY SHIPPED')).toBeLessThan(out.indexOf('Rows waiting for the intake'));
  });

  it('reads as English for more than one, because the real case was four', () => {
    const rows = [row(REAL[0][0], WAITING), row(REAL[2][0], WAITING)];
    const out = formatComment(rows, [], { records });
    expect(out).toMatch(/2 of these ALREADY SHIPPED and were never tagged/);
    expect(out).toMatch(/Tag each with/);
  });

  it('with no records given, the comment is exactly what it was before', () => {
    const rows = [row(REAL[0][0], WAITING)];
    expect(formatComment(rows, [])).not.toMatch(/ALREADY SHIPPED/);
  });
});

// DR-1859. MEASURED 2026-12-09: 8 rings between 3:17 and 5:02 AM Central
// (runs 48269280698 to 48287257444) all ended at "Verify the tailnet actually
// joined" while the NAS that sent them was up. The bell had one road in.
describe('the bell reads by the second road when the tailnet is shut (DR-1859)', () => {
  const y = WF('lesson-inbox-bell.yml');
  const A = '11111111-1111-4111-8111-111111111111';
  const B = '22222222-2222-4222-8222-222222222222';
  const served = (id) => parseWaiting(`${id}|2026-12-09T09:17:01+00:00|unknown||["lesson"]|0\n`);
  const marker = (keys) => `<!-- ${MARKER} keys=${keys.join(',')} -->`;

  it('the join may fail, the verify says which road is open, and the run goes on', () => {
    const join_ = y.slice(y.indexOf('- name: Join the tailnet'), y.indexOf('- name: Verify the tailnet'));
    expect(join_).toContain('continue-on-error: true');
    const verify = y.slice(y.indexOf('- name: Verify the tailnet'), y.indexOf('- name: What rang'));
    expect(verify).toContain('id: tailnet');
    expect(verify).toContain('echo "up=false" >> "$GITHUB_OUTPUT"');
    expect(verify).not.toMatch(/exit 1/);
  });

  it('the served read runs only when the NAS road did not read, and writes the rows the bell parses', () => {
    const step = y.slice(y.indexOf('- name: When the tailnet is shut'), y.indexOf("- name: The bell's own last comments"));
    expect(step).toContain("steps.nas.outputs.read != 'ok'");
    expect(step).toContain('bash scripts/lesson-bell-served.sh bell');
    const sh = read('scripts/lesson-bell-served.sh');
    expect(sh).toContain('--rows-out "$OUT/rows.txt"');
    expect(sh).toContain('served-anon-key.py');
    // The ids are read from the environment, never interpolated into a shell.
    expect(sh).toContain('"${RANG_IDS:-null}"');
    expect(step).not.toContain('github.event.client_payload');
  });

  it('PROVEN TO CATCH: the last step fails a ring whose rows neither road read', () => {
    const gate = y.slice(y.lastIndexOf('- name: '));
    expect(gate).toContain('always()');
    expect(gate).toMatch(/NAS_READ:-\}" = "ok" \] \|\| \[ "\$\{SERVED_READ:-\}" = "ok"/);
    expect(gate).toMatch(/exit 1\s*$/);
  });

  it('a row the last comment never named is news on the served road', () => {
    const d = decide(served(A), [marker([`${B}|waiting`])], { road: 'served' });
    expect(d).toMatchObject({ post: true, fresh: [`${A}|waiting`] });
  });

  it('PROVEN TO CATCH: a handed-back row the NAS road already named is not rung again by the road that knows less', () => {
    const last = [marker([`${A}|waiting#b1`])];
    expect(decide(served(A), last, { road: 'served' })).toMatchObject({ post: false, keys: [`${A}|waiting#b1`] });
    // Without the road, the same rows read as news: that is the false ring.
    expect(decide(served(A), last).post).toBe(true);
  });

  it('the comment says which road it was read by, and what that road does not carry', () => {
    const out = formatComment(served(A), [`${A}|waiting`], { road: 'served' });
    expect(out).toMatch(/house's own census/);
    expect(out).toMatch(/not carried on this road/);
    // An unread count never prints as 0 (DR-0076 section 8).
    expect(out).toMatch(/NOT READ on this road \(unknown, not zero\)/);
    expect(out).not.toMatch(/0 building on/);
    expect(formatComment(served(A), [`${A}|waiting`], {})).not.toMatch(/house's own census/);
  });
});

// =============================================================================
// THE ROW SAYS WHY, AND THE BELL NOW CARRIES IT -- WITHOUT CARRYING THE LESSON
// =============================================================================
// DR-1935. The row has recorded its own `build-reason:` all along and the bell
// dropped it, so "is talkTogether still failing?" could only be answered by a
// hand-written database query. Measured 2026-12-16 on the live rows: talkTogether
// was named in exactly 2 of 108 handed-back rows, the newest at 2026-12-15T02:26Z,
// and the far commoner cause was an OAuth token refresh racing another process
// (13 rows) -- a thing no lesson's content could fix.
//
// But the reason QUOTES THE LESSON, and this lane posts to a public pull request
// under a "never a body" contract. So the bell prints allowlisted gate NAMES and
// counts, and nothing else. These are the real strings, from the real rows.
const REAL_REASONS = {
  talk: 'no version passed every gate (1 written): cli-local repo gates failed (fullLevels,talkTogether)',
  oauth:
    'transient: no version passed every gate (1 written): cli-local cli-local exit 1: cli error (success): ' +
    'Failed to refresh OAuth token: another Claude Code process is refreshing it or exited mid-refresh.',
  // These two carry a person's own words inside the parentheses.
  quotesTheLesson:
    'no version passed every gate (1 written): cli-local process failed (levels.teen: carries a timestamp or record id ("at 4:30"); leave it out)',
  quotesTheVoice:
    'no version passed every gate (1 written): cli-local voice failed (levels.teen: the generic "God" in our own voice (say Yahweh)); repo gates failed (fullLevels)',
};

describe('the bell says why a row was handed back', () => {
  it('names talkTogether when the repo gate named it', () => {
    expect(gatesFailedIn(REAL_REASONS.talk).gates).toEqual(['fullLevels', 'talkTogether']);
  });

  it('reads an infrastructure race as infrastructure, not as the lesson', () => {
    // 13 rows carried this. Blaming the lesson for it would send a writer to
    // rewrite content that was never the problem.
    const c = handbackCause(REAL_REASONS.oauth);
    expect(c.kind).toBe('infrastructure');
    expect(c.what).toContain('OAuth token refresh');
  });

  it('names the gate from a reason whose parenthesis quotes the lesson', () => {
    expect(gatesFailedIn(REAL_REASONS.quotesTheLesson).gates).toEqual(['process']);
    expect(gatesFailedIn(REAL_REASONS.quotesTheVoice).gates).toEqual(['fullLevels', 'voice']);
  });

  it('counts an unlisted gate instead of swallowing it', () => {
    // An allowlist that drops silently is the blind witness itself (DR-0975).
    const { gates, unlisted } = gatesFailedIn('cli-local somethingBrandNew failed (x)');
    expect(gates).toEqual([]);
    expect(unlisted).toBe(1);
    expect(handbackCause('cli-local somethingBrandNew failed (x)').what).toContain('+1 not on the printable list');
  });

  it('every printable gate is a bare name, never prose', () => {
    for (const g of PRINTABLE_GATES) expect(g).toMatch(/^[A-Za-z_]+$/);
  });
});

describe('PROVEN TO CATCH: the lesson never reaches the comment', () => {
  const rowWith = (reason) => ({
    id: '65241324-4953-4336-a2cf-df3d9965add1',
    created_by: 'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc',
    created_at: '2026-11-12T12:17:12.767416+00:00',
    tags: ['lesson', 'build:claimed@2026-12-16T01:06:48Z', 'build:failed@2026-12-16T01:07:52Z', `build-reason:${reason}`],
  });

  it('prints the gate name but not one word the reason quoted', () => {
    const out = formatComment([rowWith(REAL_REASONS.quotesTheLesson)], [], {});
    expect(out).toContain('process');
    // the quoted fragments, verbatim, must be absent
    expect(out).not.toContain('at 4:30');
    expect(out).not.toContain('carries a timestamp');
    expect(out).not.toContain('leave it out');
  });

  it("does not leak the voice gate's quoted phrase either", () => {
    const out = formatComment([rowWith(REAL_REASONS.quotesTheVoice)], [], {});
    expect(out).toContain('talkTogether'.slice(0, 4) === 'talk' ? 'fullLevels' : 'fullLevels');
    expect(out).not.toContain('the generic');
    expect(out).not.toContain('say Yahweh');
  });

  it('never prints the raw build-reason text, whatever it is', () => {
    for (const reason of Object.values(REAL_REASONS)) {
      const out = formatComment([rowWith(reason)], [], {});
      expect(out).not.toContain(reason);
      expect(out).not.toContain('build-reason:');
    }
  });

  it('rolls the causes up so the queue reports its own shape', () => {
    const out = formatComment([rowWith(REAL_REASONS.talk), rowWith(REAL_REASONS.oauth), rowWith(REAL_REASONS.oauth)], [], {});
    expect(out).toContain('Handed back for:');
    expect(out).toContain('2 infrastructure');
    expect(out).toContain('talkTogether 1');
  });

  it('says nothing about causes on the blind public road', () => {
    // That road cannot read a build tag at all; a rollup there would be a
    // count of zero presented as a fact (DR-0975, the reason the bell moved
    // into the house at all).
    const out = formatComment([rowWith(REAL_REASONS.talk)], [], { road: 'served' });
    expect(out).not.toContain('Handed back for:');
  });
});

describe('causeRollup, on its own', () => {
  const p = (kind, what, gates = []) => ({ milestone: 'waiting#b2', cause: { kind, what, gates } });

  it('orders by count, most common first', () => {
    const [, line] = causeRollup([
      p('gates', 'gates failed: talkTogether', ['talkTogether']),
      p('infrastructure', 'an OAuth token refresh raced another process'),
      p('infrastructure', 'an OAuth token refresh raced another process'),
    ]);
    expect(line.indexOf('2 infrastructure')).toBeLessThan(line.indexOf('1 gates'));
  });

  it('says nothing at all when no row was handed back', () => {
    expect(causeRollup([{ milestone: 'waiting', cause: null }])).toEqual([]);
    expect(causeRollup([])).toEqual([]);
  });

  it('leaves a shipped row out of the count', () => {
    // A row that shipped carries the reason from an EARLIER attempt. Counting
    // it would report a cause for work that succeeded.
    expect(causeRollup([{ milestone: 'shipped', cause: { kind: 'gates', what: 'x', gates: [] } }])).toEqual([]);
  });
});

// =============================================================================
// A DAILY TOTAL IS NOT A RATE -- DR-1940
// =============================================================================
// MEASURED 2026-12-16 on the real comment history of PR #1879: 20 of the 24
// rings spent in the trailing day, the last FIVE inside 39 minutes --
//   05:38:33  05:42:06  05:53:40  06:08:51  06:17:48
// This lane is event-driven (repository_dispatch, no schedule) and the stale
// alarm keeps stamping 181 rows, so each burst re-keys rows already reported.
// A cap with no floor spends the budget by mid morning and then goes silent,
// and DR-1186 says silence on a witness reads as "it did not run": saturated,
// then absent -- both halves of DR-0975 in one lane.
//
// The floor is on the CHURN only. A row REACHING a stage is what the bell is
// for and rings at once; a row still waiting, already reported, whose key moved
// only because #b<attempts> or #s<alarms> ticked, is the same news counted
// again. A first cut throttled everything and broke the suite's own
// `each milestone is new news` case, which is how the rule got sharpened.
describe('the bell spreads its budget instead of spending it by mid morning', () => {
  const ID = '65241324-4953-4336-a2cf-df3d9965add1';
  const at = (iso) => Date.parse(iso);
  // A ring whose marker already named this row as waiting, with `n` alarms.
  const rang = (iso, n) => ({ body: `ring <!-- lesson-bell:v1 keys=${ID}|waiting#b2#s${n} -->`, created_at: iso });
  // The same row, still waiting, with one more stale-alarm stamp: pure churn.
  const churned = (n) => [
    {
      id: ID,
      created_by: 'x',
      created_at: '2026-11-12T12:17:12Z',
      tags: [
        'lesson',
        'build:claimed@2026-12-16T01:06:48Z',
        'build:failed@2026-12-16T01:07:52Z',
        ...Array.from({ length: n }, (_, i) => `stale-alarm@2026-12-1${(i % 5) + 1}T0${i % 10}:00:00Z`),
      ],
    },
  ];

  it('holds a re-counted waiting row that comes too soon after the last ring', () => {
    const d = decide(churned(3), [rang('2026-12-16T06:08:51Z', 2)], { now: at('2026-12-16T06:17:48Z') });
    expect(d.post).toBe(false);
    expect(d.reason).toContain('only re-counted waiting rows');
  });

  it('lets the same churn ring once the floor has passed', () => {
    const d = decide(churned(3), [rang('2026-12-16T05:00:00Z', 2)], { now: at('2026-12-16T06:17:48Z') });
    expect(d.post).toBe(true);
  });

  it('a row REACHING a stage is never held, however recent the last ring', () => {
    // This is the case a blanket floor broke. Reaching awaiting-review is the
    // news the bell exists to carry.
    const reached = [
      { id: ID, created_by: 'x', created_at: '2026-11-12T12:17:12Z', tags: ['lesson', 'awaiting-review', 'build:claimed@2026-12-16T01:06:48Z'] },
    ];
    const d = decide(reached, [rang('2026-12-16T06:17:00Z', 2)], { now: at('2026-12-16T06:17:48Z') });
    expect(d.post).toBe(true);
  });

  it('a row never named before is never held either', () => {
    const other = [{ id: '29d2c703-6692-44aa-88d2-c347bea1ae3c', created_by: 'x', created_at: '2026-11-12T12:17:15Z', tags: ['lesson'] }];
    expect(decide(other, [rang('2026-12-16T06:17:00Z', 2)], { now: at('2026-12-16T06:17:48Z') }).post).toBe(true);
  });

  it('the floor is DERIVED from the cap, so the two cannot drift apart', () => {
    // Halve the budget and the gap must double. The property, not a hard-coded
    // 60 minutes that a later cap change would silently outrun.
    const posts = (maxPerDay, minsAgo) =>
      decide(churned(3), [rang(new Date(at('2026-12-16T06:00:00Z') - minsAgo * 60000).toISOString(), 2)], { now: at('2026-12-16T06:00:00Z'), maxPerDay }).post;
    expect(posts(24, 90)).toBe(true); // 24/day -> 60 min floor
    expect(posts(24, 30)).toBe(false);
    expect(posts(12, 90)).toBe(false); // 12/day -> 120 min floor
    expect(posts(48, 30)).toBe(true); // 48/day -> 30 min floor
  });

  it('the very first ring is never held', () => {
    expect(decide(churned(3), [], { now: at('2026-12-16T06:00:00Z') }).post).toBe(true);
  });

  it('PROVEN TO CATCH: the real 39-minute burst collapses to one ring', () => {
    // Replay the measured timestamps as the churn they were.
    const burst = ['2026-12-16T05:38:33Z', '2026-12-16T05:42:06Z', '2026-12-16T05:53:40Z', '2026-12-16T06:08:51Z', '2026-12-16T06:17:48Z'];
    const rung = [];
    burst.forEach((t, i) => {
      if (decide(churned(3 + i), rung, { now: at(t) }).post) rung.push(rang(t, 3 + i));
    });
    expect(rung.map((r) => r.created_at)).toEqual(['2026-12-16T05:38:33Z']);
  });

  it('a comment that is not the bell cannot start the clock', () => {
    // Another bot posting would otherwise hold the bell silent.
    const other = { body: 'Deployment failed for project kingdom-pwa-node', created_at: '2026-12-16T06:17:00Z' };
    expect(lastRingAt([other])).toBe(null);
  });

  it('a budget that is spent still stops churn -- now at its SHARE (DR-1970)', () => {
    // This asserted 'per-day cap' until DR-1970 gave churn two thirds of the
    // budget and reserved the rest for rows that reach a stage. Churn spending
    // 24 now trips the SHARE first, so the message is the sharper one. The
    // whole-day ceiling it was really protecting is still proven, on a SHIPPED
    // row, in `churn cannot eat the budget the news needs`.
    const many = Array.from({ length: 24 }, (_, i) => rang(`2026-12-16T0${i % 10}:00:00Z`, 2));
    const d = decide(churned(3), many, { now: at('2026-12-16T23:00:00Z') });
    expect(d.post).toBe(false);
    expect(d.reason).toContain('held for rows that reach a stage');
  });
});

// =============================================================================
// THE CAP MUST NOT SILENCE THE NEWS -- DR-1970
// =============================================================================
// MEASURED the same day DR-1940 landed. The bell spent all 24 rings by 06:32,
// then said nothing for 8 h 44 min while THIRTY lessons shipped and the waiting
// count fell 164 -> 134. From the run log, verbatim:
//   {"post":false,"reason":"the per-day cap of 24 rings is reached","waiting":136}
// The lane ran FIFTEEN times in that window and withheld every one. A floor
// bounds how fast a budget is spent; it does nothing once the budget is gone.
describe('churn cannot eat the budget the news needs', () => {
  const ID = '65241324-4953-4336-a2cf-df3d9965add1';
  const at = (iso) => Date.parse(iso);
  const rang = (iso, n = 2) => ({ body: `r <!-- lesson-bell:v1 keys=${ID}|waiting#b2#s${n} -->`, created_at: iso });
  // `n` rings today, all long enough ago that the FLOOR is not what holds them.
  // Every ring INSIDE the 24 h window -- ringsToday() counts only those, and an
  // hourly fixture put the older ones outside it, which is how this very test
  // first lied to me. Newest is 90 min back so the DR-1940 floor is not what holds,
  // and #s1 keeps the last ring's key different from the row's current one.
  const ringsToday = (n) => Array.from({ length: n }, (_, i) => rang(new Date(at('2026-12-16T15:00:00Z') - (90 + i * 30) * 60000).toISOString(), 1));
  const churning = [
    {
      id: ID,
      created_by: 'x',
      created_at: '2026-11-12T12:17:12Z',
      tags: [
        'lesson',
        'build:claimed@2026-12-16T01:06:48Z',
        'build:failed@2026-12-16T01:07:52Z',
        'stale-alarm@2026-12-16T01:21:00Z',
        'stale-alarm@2026-12-16T05:05:55Z',
      ],
    },
  ];
  const shipped = [
    {
      id: ID,
      created_by: 'x',
      created_at: '2026-11-12T12:17:12Z',
      tags: ['lesson', 'lesson-published', 'build:claimed@2026-12-16T01:06:48Z', 'build:published@2026-12-16T14:41:30Z'],
    },
  ];
  const NOW = at('2026-12-16T15:00:00Z');

  it('churn is stopped at two thirds of the budget, not at the whole of it', () => {
    const d = decide(churning, ringsToday(16), { now: NOW });
    expect(d.post).toBe(false);
    expect(d.reason).toContain('held for rows that reach a stage');
    expect(d.churnBudget).toBe(16);
  });

  it('churn still rings below its share', () => {
    expect(decide(churning, ringsToday(15), { now: NOW }).post).toBe(true);
  });

  it('PROVEN TO CATCH: a row that SHIPPED still rings at 22 of 24, the measured case', () => {
    // 22 rings spent on churn by 06:32 was the real state. Before this change a
    // shipped row at that point was silenced; now it is not.
    expect(decide(shipped, ringsToday(22), { now: NOW }).post).toBe(true);
  });

  it('and the whole-day ceiling still holds, for news as well', () => {
    // A gate that can ring without limit is no gate.
    const d = decide(shipped, ringsToday(24), { now: NOW });
    expect(d.post).toBe(false);
    expect(d.reason).toContain('per-day cap');
  });

  it('the churn share is DERIVED, so it moves with the budget', () => {
    expect(decide(churning, ringsToday(8), { now: NOW, maxPerDay: 12 }).post).toBe(false); // 12 -> 8
    expect(decide(churning, ringsToday(7), { now: NOW, maxPerDay: 12 }).post).toBe(true);
    expect(decide(churning, ringsToday(31), { now: NOW, maxPerDay: 48 }).post).toBe(true); // 48 -> 32
  });

  it('the floor still comes first, so a fresh burst is still a burst', () => {
    // Under its share AND recently rung: the DR-1940 floor must still hold it,
    // or this change would have quietly undone that one.
    const d = decide(churning, [rang('2026-12-16T14:50:00Z', 1)], { now: NOW });
    expect(d.post).toBe(false);
    expect(d.reason).toContain('the floor is');
  });
});

// =============================================================================
// THE REASON IS READ AT PARSE OR NOT AT ALL -- DR-1972
// =============================================================================
// DR-1935 shipped a reader for `build-reason:` and CHANGED NOTHING, because
// safeTags is applied in parseWaiting, one layer EARLIER than the reader it
// added. Measured on main after it merged: the bell's own run log carries the
// tag on the row, and the comment it posted carried no cause at all.
//
// Its unit tests passed the whole time -- they hand progressOf a row built by
// hand with raw tags and never go through parseWaiting. They proved the
// FIXTURE, not the system (DR-0076 section 3), inside the very change written
// to stop a witness dropping what it already knew.
//
// So these drive the REAL path: a psql line in, a cause out.
describe('the reason survives the real parse path', () => {
  const psqlLine = (tags) =>
    [
      '65241324-4953-4336-a2cf-df3d9965add1',
      '2026-11-12 12:17:12.767416+00',
      'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc',
      'research',
      JSON.stringify(tags),
      '',
    ].join('|');
  const TAGS = [
    'lesson',
    'build:claimed@2026-12-16T01:06:48Z',
    'build:failed@2026-12-16T01:07:52Z',
    'build-reason:no version passed every gate (1 written): cli-local repo gates failed (fullLevels,talkTogether)',
  ];

  it('PROVEN TO CATCH: a row parsed from psql still knows why it was handed back', () => {
    const rows = parseWaiting(psqlLine(TAGS));
    expect(rows).toHaveLength(1);
    expect(progressOf(rows[0], {}).cause).toMatchObject({ kind: 'gates', gates: ['fullLevels', 'talkTogether'] });
  });

  it('and the comment built from that row names the gates', () => {
    const out = formatComment(parseWaiting(psqlLine(TAGS)), [], {});
    expect(out).toContain('Handed back for:');
    expect(out).toContain('talkTogether');
  });

  it('safeTags still strips the prose tag from `tags` itself', () => {
    // The guarantee that made this hard is kept, not loosened: nothing with a
    // space reaches the array the rest of the bell reads.
    const rows = parseWaiting(psqlLine(TAGS));
    expect(rows[0].tags).toEqual(['lesson', 'build:claimed@2026-12-16T01:06:48Z', 'build:failed@2026-12-16T01:07:52Z']);
    expect(rows[0].tags.some((t) => t.startsWith('build-reason:'))).toBe(false);
  });

  it('a row with no reason parses to no cause, not to a guess', () => {
    const rows = parseWaiting(psqlLine(TAGS.slice(0, 3)));
    expect(progressOf(rows[0], {}).cause).toBe(null);
  });
});

// =============================================================================
// THE OTHER HALF, NAMED -- DR-1992
// =============================================================================
// The first rollup to reach production read
//   **Handed back for:** 69 other · 40 transient · 9 gates · 6 infrastructure · 2 crash
// so the largest bucket was "a reason the bell does not classify". These strings
// are the real ones, counted by leading shape off the bell's own run log:
//   released 176 · held-and-never-finished 149 · RuntimeError/git 125
//   · no writer reachable 118
// Two of them are produced NAS-side by code not in this repository, so they are
// matched as OBSERVED and pinned here as the contract.
describe('the bell names the reasons it used to shrug at', () => {
  const LIVE = {
    noWriter: 'no writer reachable: tower-left (tower-left is writing ll412), tower-right (tower-right is writing ll415)',
    released: 'the build that held it was gone; released for a new build',
    stuck: 'held-and-never-finished: the claim was released 3 times and never finished',
    gitError: 'RuntimeError: git -C /volume1/PoeTech/lesson-builder/repo exit 1: -> origin/reserve/sov83',
    mender: 'the house draft waits for a mender; no version passed every gate',
  };

  it('a row held only because every writer seat was taken says so', () => {
    // Not a fault in the lesson or the builder. DR-1920 gives each tower one
    // seat, so this is a capacity reading -- the one that was worth digging out.
    const c = handbackCause(LIVE.noWriter);
    expect(c.kind).toBe('no-writer');
    expect(c.what).toContain('every seat was taken');
  });

  it('a released claim and a stuck claim are told apart', () => {
    expect(handbackCause(LIVE.released).kind).toBe('released');
    expect(handbackCause(LIVE.stuck).kind).toBe('stuck-claim');
  });

  it('a builder exception is named by its CLASS and nothing after it', () => {
    const c = handbackCause(LIVE.gitError);
    expect(c.kind).toBe('build-error');
    expect(c.what).toBe('the builder raised RuntimeError');
    // the path and the branch names after the colon can quote anything
    expect(c.what).not.toContain('/volume1');
    expect(c.what).not.toContain('sov83');
  });

  it('a draft waiting on a mender is not reported as a gate failure', () => {
    // It contains "no version passed every gate", so order matters: the mender
    // clause has to win, or this reads as the lesson's fault.
    expect(handbackCause(LIVE.mender).kind).toBe('mending');
  });

  it('PROVEN TO CATCH: none of the five still falls through to "other"', () => {
    for (const [name, why] of Object.entries(LIVE)) {
      expect(handbackCause(why).kind, name).not.toBe('other');
    }
  });

  it('and a genuinely unknown reason is still honest about being unknown', () => {
    // The bucket must not be removed, only shrunk; a classifier that names
    // everything is lying about the ones it has not seen.
    expect(handbackCause('something nobody has written yet').kind).toBe('other');
  });

  it('the rollup counts them by their new names', () => {
    const rowWith = (why, i) => ({
      id: `0000000${i}-4953-4336-a2cf-df3d9965add1`,
      created_by: 'x',
      created_at: '2026-11-12T12:17:12Z',
      tags: ['lesson', 'build:claimed@2026-12-16T01:00:00Z', 'build:failed@2026-12-16T01:01:00Z', `build-reason:${why}`],
    });
    const out = formatComment([rowWith(LIVE.noWriter, 1), rowWith(LIVE.noWriter, 2), rowWith(LIVE.released, 3)], [], {});
    expect(out).toContain('2 no-writer');
    expect(out).toContain('1 released');
  });
});

// =============================================================================
// A ROW AWAITING REVIEW IS NOT HANDED BACK -- DR-2002
// =============================================================================
// MEASURED on the live comment of 2026-12-17T01:10Z, counted off the bell's own
// output: 99 rows carried a cause and were genuinely handed back -- and 13
// marked "awaiting Darrell's review", one "gates checked" and one "building"
// carried one too, because the filter was only `milestone !== 'shipped'`.
// Fifteen rows said "handed back for:" while not being handed back, and every
// one was counted into the rollup. The headline survived (`released` was
// dominant either way) but the count was overstated and the words were wrong on
// a row that is waiting on a PERSON, not on a build.
describe('only a waiting row reports why it was handed back', () => {
  const rowAt = (extra) => ({
    id: 'f60ed2a5-1175-4b09-85ed-915fefdba044',
    created_by: 'x',
    created_at: '2026-11-17T03:02:12Z',
    tags: [
      'lesson',
      ...extra,
      'build:claimed@2026-12-16T00:02:36Z',
      'build:failed@2026-12-16T00:05:00Z',
      'build-reason:the build that held it was gone; released for a new build',
    ],
  });

  it('a waiting row does report it', () => {
    const p = progressOf(rowAt([]), {});
    expect(String(p.milestone).startsWith('waiting')).toBe(true);
    expect(wasHandedBack(p)).toBe(true);
    expect(formatComment([rowAt([])], [], {})).toContain('handed back for:');
  });

  it('PROVEN TO CATCH: a row awaiting review does NOT, and is not counted', () => {
    const row = rowAt(['awaiting-review']);
    const p = progressOf(row, {});
    expect(p.milestone).toBe('awaiting-review');
    expect(p.cause).not.toBe(null); // the reason is still ON the row
    expect(wasHandedBack(p)).toBe(false); // it is simply not why it waits now
    const out = formatComment([row], [], {});
    expect(out).not.toContain('handed back for:');
    expect(out).not.toContain('Handed back for:');
  });

  it('nor does a row still in flight', () => {
    for (const extra of [['lesson-building'], ['lesson-building', 'build:gated@2026-12-16T00:06:00Z']]) {
      const p = progressOf(rowAt(extra), {});
      expect(wasHandedBack(p)).toBe(false);
    }
  });

  it('nor a shipped one, as before', () => {
    const p = progressOf(rowAt(['lesson-captured', 'lesson-published', 'build:published@2026-12-16T00:09:00Z']), {});
    expect(p.milestone).toBe('shipped');
    expect(wasHandedBack(p)).toBe(false);
  });

  it('the rollup counts the waiting row and ignores the reviewed one', () => {
    const waiting = rowAt([]);
    const reviewed = { ...rowAt(['awaiting-review']), id: '29d2c703-6692-44aa-88d2-c347bea1ae3c' };
    const out = formatComment([waiting, reviewed], [], {});
    expect(out).toContain('1 released');
    expect(out).not.toContain('2 released');
  });
});
