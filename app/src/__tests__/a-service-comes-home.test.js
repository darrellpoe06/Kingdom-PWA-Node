// =============================================================================
// A SERVICE COMES HOME BY ONE WAY (DR-1119)
// =============================================================================
// Darrell 2026-10-19, with the home-server video: "Fix our processes and create
// a way." The night before, the research road (DR-1101) took three merges to
// say WHY it could not answer: the installer exited before it moved the running
// code, and the witness could say only "504". THE-WAY-A-SERVICE-COMES-HOME
// writes the fixes down once; this gate holds every NAS service to it:
//   * every enabled installer exists and parses;
//   * a service ON the Way has a witness that says where the install stands, a
//     door that answers with a reason, and an installer whose restart is one
//     function called from more than one path (the no-dependency path too);
//   * a service born BEFORE the Way is listed with exactly the parts it still
//     lacks and one re-review date; the list must match the files, and a date
//     that has passed fails the build;
//   * a new service must be on one list or the other (joins at birth, DR-0621);
//   * the Way is written, routed and registered.
// Proven to catch below: the old installer, a witness without its standing
// lines, and a stale ledger entry each fail.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dontRepeatFor } from '../lib/required-reading.js';
import { OPEN_SOURCE_CANDIDATES } from '../lib/open-source-candidates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const has = (p) => existsSync(join(ROOT, p));
const WAY = 'docs/00-foundations/_root/THE-WAY-A-SERVICE-COMES-HOME.md';

const SERVICES = JSON.parse(read('infra/nas-loops/services.json')).services;
const ENABLED = SERVICES.filter((s) => s.enabled);

/** The services that walk the whole Way: their door answers with a reason. */
const ON_THE_WAY = {
  research: { door: 'infra/nas-research/research_forwarder.py', witness: 'research-health.yml' },
  // The first service born BY the Way (DR-1120), the day after it was written.
  immich: { door: 'infra/nas-immich/immich_forwarder.py', witness: 'immich-health.yml' },
  // The libraries road (DR-1121): its door is health-only, the servers live on the tailnet.
  libraries: { door: 'infra/nas-libraries/libraries_forwarder.py', witness: 'libraries-health.yml' },
  // The first service born BEFORE the Way brought up to it (2026-10-20, the audit,
  // highest blast radius first): its witness now says where the install stands,
  // and its installer's restart is one function called before the go2rtc wait
  // that used to exit ahead of it.
  cameras: { door: 'infra/nas-cameras/cams_forwarder.py', witness: 'camera-health.yml' },
  // The second and third (same night): each gained a witness that stands, a door
  // that says why, and a restart called before the step that used to exit first.
  'voice-lite': { door: 'infra/nas-voice-lite/voice_lite_server.py', witness: 'voice-lite-health.yml' },
  scribe: { door: 'infra/nas-scribe/scribe_ingest_server.py', witness: 'scribe-health.yml' },
  // The fourth: real money's road; its witness was the site's, now its own.
  'tax-upload': { door: 'infra/nas-tax-ingest/tax_upload_server.py', witness: 'tax-upload-health.yml' },
  // The fifth: the agent's own hand on the NAS gained an open door that says why.
  mcp: { door: 'infra/nas-mcp/mcp_server.py', witness: 'mcp-health.yml' },
  // The sixth: the family's and the properties' pictures.
  'property-photos': { door: 'infra/nas-property-photos/photo_server.py', witness: 'property-photos-health.yml' },
  // The seventh: the phone bell, whose door now probes ntfy and says why.
  announce: { door: 'infra/nas-announce/announce_server.py', witness: 'announce-health.yml' },
  // The eighth: the reading voice's road to the tower.
  'voice-transport': { door: 'infra/voice-studio/voice_forwarder.py', witness: 'voice-health.yml' },
  // Born by the Way (DR-1538): My voice on the NAS's own CPU, behind the same
  // /voice door, witnessed by the same voice witness.
  'voice-clone': { door: 'infra/nas-voice-clone/nas_clone_server.py', witness: 'voice-health.yml' },
  // Born by the Way (DR-1649): Ari's road. The server existed for four months
  // with no installer; the house's own readout named the gap.
  llm: { door: 'infra/nas-llm/llm_server.py', witness: 'llm-road-probe.yml' },
  // The Funnel's second door (DR-1863): its witness is the Funnel's, which
  // asks every door from the box, 8806 among them.
  roads: { door: 'infra/nas-roads/roads_router.py', witness: 'funnel-health.yml' },
};

/** Loops born by the Way: no door of their own (their "says why" is the ledger
 *  row the witness reads), so codeFollows and health are lacking BY NATURE and
 *  nothing else may be. */
const LOOPS_ON_THE_WAY = {
  'home-accounts': { witness: 'libraries-health.yml' },
  // Born before the Way; brought up to it 2026-10-20 (the audit). It stamps its
  // code, so it lacks only health, which a loop lacks by nature.
  'lesson-builder': { witness: 'lesson-builder-health.yml' },
  // Two loops on the services-sync clock whose witnesses read the database
  // the loop writes; each now says where the install stands before it records
  // a stall (2026-10-20, the audit). Neither has a door or a code stamp: the
  // loop IS the installer's run, and the witness reads its fruit.
  'transcript-trickle': { witness: 'harvest-health.yml' },
  'ops-runner': { witness: 'ops-queue-health.yml' },
  // Nine loops on the services-sync clock that had no witness at all, now
  // witnessed together by loops-health.yml, which reads what services-sync
  // said of each one's last run and what each one's own ledger says, and says
  // where the install stands per loop (2026-10-20, the audit).
  'lesson-voice': { witness: 'loops-health.yml' },
  'lesson-parity': { witness: 'loops-health.yml' },
  'church-mail': { witness: 'loops-health.yml' },
  // Born BY the Way rather than brought up to it in an audit (DR-1132,
  // 2026-10-20). This gate refused the services.json entry until loops-health
  // actually READ the loop -- its own state file in its own home, its install
  // path, its lines in the cron log, and whether the mailbox credential is
  // there. A name listed beside a witness that never looks at it is the hollow
  // version of walking the Way, which is what the refusal prevented.
  'lesson-mail': { witness: 'loops-health.yml' },
  'family-key': { witness: 'loops-health.yml' },
  'agent-consumer': { witness: 'loops-health.yml' },
  'db-backup': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1269, 2026-10-28): the second road to the sovereign
  // database, replaying the mirror on the NAS's own clock. loops-health reads
  // its status.json in its own home, its install path, its cron lines, and
  // reds on its own ok:false before this entry was allowed to exist.
  'sovereign-replay': { witness: 'loops-health.yml' },
  'choir-dates': { witness: 'loops-health.yml' },
  'stream-length': { witness: 'loops-health.yml' },
  'worship-song-harvest': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1360, 2026-11-06): the house's own witness, one row the
  // NAS writes to agent_inbox on its own clock so the app shows "NAS last seen"
  // with no runner between them. loops-health reads its last-run.json in its
  // own home, its install path, its cron lines, and reds when that ledger says
  // the row could not be written -- this gate refused the services.json entry
  // until the witness actually looked.
  'nas-heartbeat': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1653, 2026-11-25): the second road out, a Cloudflare
  // Tunnel the NAS dials, decided in DR-1622 after two lockouts where the box
  // ran but its Tailscale login lapsed. loops-health reads its last-run.json
  // in its own home, its install path, its cron lines, and the token file and
  // container in the dark-loop diagnosis.
  'cf-tunnel': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1414, under DR-1360, 2026-11-10): the house counts its
  // own lesson queue, reversing the last road that reached IN to answer "what is
  // waiting?". This gate caught the services.json entry on the first push with
  // the loop on NEITHER list -- doing exactly its job -- so loops-health was
  // made to look before the name was allowed: its last-run.json in its own home,
  // its install path, its `lesson-queue-census:` cron lines, a red when that
  // ledger says the count could not be written, and a line in the dark-loop
  // diagnosis. The app-side reader (app/src/lib/lesson-queue-census.js) is the
  // second witness, and reads an uncounted queue as uncounted, never as empty.
  'lesson-queue-census': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1427, under DR-1360, 2026-11-11): the NAS carries new
  // services to the archive itself, after the runner lane failed daily on an
  // expired tailnet key and The Word's months stopped at October. loops-health
  // names it in its loops, its install path, its `content-sync:` cron lines,
  // the heartbeat receipt, and its own state/content-sync.out in the diagnosis.
  'content-sync': { witness: 'loops-health.yml' },
  // DR-1433: Bishop Gwin's messages become lessons from the NAS's side; the
  // witness names it in its loops, install path, cron prefix, the heartbeat
  // receipt, and reads its own last-run.json in the diagnosis.
  'bg-message-lessons': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1650, under DR-1360, 2026-11-24): the NAS keeps the
  // church office's pictures and reads them onto the calendar's days itself,
  // after the runner road died at the retired tailnet key. loops-health names it
  // in its loops, its install path, its `church-archive:` cron lines, the
  // heartbeat receipt, and its own state/church-archive.out in the diagnosis.
  'church-archive': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1360): the NAS pulls the paid Learn pictures from the
  // learn-presentation artifacts before they expire. loops-health names it in
  // its loops, its install path, its `learn-thumbs-pull:` cron prefix, the
  // heartbeat receipt, reds on its own last-run.json saying refused, and reads
  // that ledger (and whether the token file is there) in the diagnosis.
  'learn-thumbs-pull': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1810, under DR-1360): the NAS registers its own CI
  // runners after the road in from a GitHub runner had no token that may. The
  // witness names it in its loops, its install path, its `house-runner-pull:`
  // cron prefix, the heartbeat receipt, and reds on its own last-run.json
  // saying refused, no-credential or proof-failed.
  'house-runner-pull': { witness: 'loops-health.yml' },
  // Born BY the Way (DR-1882, under DR-1360 and DR-0277): the house says which
  // of its machines it can still reach and rings once when one goes dark. The
  // witness names it in its loops, its install path, its `house-devices:` cron
  // prefix, the heartbeat receipt, and reds when its own last-run.json names a
  // road of this box that is down or a device list it could not read.
  'house-devices': { witness: 'loops-health.yml' },
  // The Funnel watchdog: a loop whose fruit is the public mounts; its witness
  // asks each one through the Funnel from outside (2026-10-20, the audit).
  funnel: { witness: 'funnel-health.yml' },
};

/** Born before the Way (2026-10-19): what each still lacks, read from the files
 *  on that day. A part that gets built must be struck from here, or the gate
 *  fails: the ledger says what is true. They are brought up to the Way in
 *  order of blast radius by the audit date (DR-0075: a why and a date, never a
 *  silent stall). */
// The audit began 2026-10-20 (DR-0236: nothing buildable waits); the date is the
// ceiling the build fails at, not the day the work starts.
//
// DATE MOVED 2026-11-16, with the why, which is what DR-0075 asks for and what
// this gate's own message prescribes (DR-1510). The audit WORKED: the list
// below began at the services born before 2026-10-19 and is down to two, and
// neither of the two is unfinished work anybody forgot.
//
//   supabase — lacks NOTHING readable. It sits here only because its restart is
//     `compose up -d`, a compose stack's own idempotent converge, and the
//     restart-on-every-path reader counts systemd functions. The open item is
//     therefore in the READER, not in the service: teach it to read a compose
//     converge as the restart it is. That is in this repo and is the one
//     genuinely actionable piece left.
//   ytzero — lacks `health` alone, and the why was already recorded here on
//     2026-10-20: the app exposes no health route (its own healthcheck is a TCP
//     connect), so the installer can only ask its root. Closing it honestly
//     means giving it a door it does not have, which is a change to a
//     third-party app's deployment and not a date we control.
//
// So the remaining debt is one reader change plus one thing outside our hands,
// and the date is sized to the reader change rather than to the whole list.
// NOT a licence to drift: if 2026-12-15 passes with the reader unchanged, this
// gate goes red again and the next session owes a why, not another month.
//
// 2026-12-16, the date came due and the gate went red, exactly as written.
// THE READER CHANGE IS DONE (DR-1923): restartOnEveryPath now reads a
// top-level `compose up -d` as the restart it is, and reads "on every path"
// MORE strictly for it than for a function -- a straight-line statement at
// column 0 runs on every path that reaches it, where a function only earns it
// by a call count. So the one genuinely actionable piece is closed.
//
// It did NOT move supabase to ON_THE_WAY, and that is the honest finding the
// old note did not foresee. ON_THE_WAY requires a `door` of our own that
// answers with a reason in words (DR-1000). supabase has no such file: its
// door is the stack's own gateway `/auth/v1/health`, which answers with a
// code. So BOTH remaining entries now lack the same one thing, and it is the
// same KIND of thing in both -- a door a third-party product does not offer:
//   supabase — the Supabase gateway's health route is Supabase's, not ours
//   ytzero   — the app exposes no health route at all (TCP connect only)
// Writing a door for either means wrapping someone else's product to satisfy
// our own gate, which would make the ledger read better and the system no
// truer. That is not work being deferred; it is work that should not be done.
//
// So the new date is NOT another month on the reader. It is a QUARTERLY
// re-ask of one question: has either product grown a door of its own? That is
// outside our hands, moves on their clock, and is worth asking rarely. If a
// third entry ever appears here, the date comes back to weeks, because a new
// member of this list means the Way was skipped at birth and that IS ours.
const AUDIT_BY = '2027-03-16';
const BORN_BEFORE_THE_WAY = {
  // 2026-10-20: lacks none of the readable parts (the stack stamps the code it
  // converged on; nas-health is its witness and says where the install stands).
  // It stays here, not on ON_THE_WAY, because its restart is `compose up -d`,
  // a compose stack's own idempotent converge, not a systemd function the
  // restart-on-every-path reader can count.
  // 2026-12-16 (DR-1923): the reader item is CLOSED -- its `compose up -d` is
  // now read as the restart it is. It stays here for ONE remaining reason, a
  // different one: it has no door of OUR writing that answers with a reason;
  // its door is the Supabase gateway's own /auth/v1/health, which answers
  // with a code. Wrapping a third-party gateway to satisfy our gate would
  // make this ledger read better and the system no truer.
  supabase: { lacks: [] },
  // 2026-10-20: the stack stamps the code it converged on and nas-health is its
  // witness and says where it stands; it still lacks a door that says why,
  // because the app offers no health route (its own healthcheck is a TCP
  // connect) and the installer can only ask its root. Honest, with the why.
  ytzero: { lacks: ['health'] },
  // Born the same day by another session (DR-1113), before this Way merged;
  // the gate caught it on the merge, which is exactly its job.
};

// ---- the readable parts of the Way -----------------------------------------
const STANDS = /where the install stands/;

/** A log tail a witness ships to python through the environment: one exported
 *  variable is capped at 128 KB on Linux, and the exec fails ("Argument list
 *  too long") -- the loops witness's first live run. A tail over 100 KB rides
 *  a file. Returns the names it finds exported. */
function tailsExported(wf) {
  const big = [...wf.matchAll(/(\w+)="?\$\((?:[^)]*\|\|\s*)?(?:sudo -n )?tail -c (\d+)/g)].filter((m) => Number(m[2]) > 100000).map((m) => m[1]);
  const exported = new Set((wf.match(/^\s*export [^\n]+$/gm) || []).flatMap((l) => l.trim().split(/\s+/).slice(1)));
  return big.filter((n) => exported.has(n));
}

/** The witness workflow a service names: an override, else "Witness: <name>" in its description. */
function witnessOf(s, override) {
  const m = /Witness: ([\w-]+)/.exec(s.description || '');
  const name = override || (m ? `${m[1]}.yml` : null);
  return name ? `.github/workflows/${name}` : null;
}

/** Which parts a service lacks, read from its files. "stands" is implied by a missing witness. */
function lacksOf(s, override) {
  const install = read(s.install);
  const w = witnessOf(s, override);
  const witness = !!w && has(w);
  const parts = {
    witness,
    stands: witness && STANDS.test(read(w)),
    codeFollows: /code\.sha|CODE_SHA/.test(install),
    health: /\/health/.test(install),
  };
  return Object.keys(parts).filter((k) => !parts[k] && !(k === 'stands' && !witness)).sort();
}

/** The restart that moves the running code onto the repo's is one function,
 *  called from more than one path (the no-dependency path too). A position
 *  rule was tried and dropped: by position alone a gate cannot tell a
 *  dependency check from the door's own prerequisites. Returns the
 *  function's name, or null. */
export function restartOnEveryPath(installText) {
  const fns = [...installText.matchAll(/^([a-z_][\w]*)\(\) \{\n([\s\S]*?)\n\}/gm)];
  for (const [, name, body] of fns) {
    if (!/systemctl restart/.test(body)) continue;
    const calls = installText.split('\n').filter((l) => new RegExp(`^\\s*${name}\\s*$`).test(l)).length;
    if (calls >= 2) return name;
  }
  return composeConverge(installText);
}

/** A COMPOSE CONVERGE IS THE RESTART, AND A STRAIGHT LINE IS EVERY PATH
 *  (DR-1923; the item the 2026-11-16 note left open and dated 2026-12-15).
 *  `compose up -d` converges every container on the compose file, which is
 *  what `systemctl restart` does for a unit -- so a stack whose installer runs
 *  it is on the Way, and only the READER was short.
 *
 *  "On every path" is read differently and more strictly here. A function
 *  earns it by being CALLED twice, which is a proxy. A statement at the top
 *  level of the script earns it by construction: straight-line shell runs on
 *  every path that reaches it. So the converge must be at column 0 -- inside
 *  a function, or indented under an `if`/`case`/loop, it is exactly the
 *  conditional restart this gate exists to refuse, and is not counted. */
export function composeConverge(installText) {
  const lines = installText.split('\n');
  let depth = 0;
  for (const line of lines) {
    if (/^[a-z_][\w]*\(\)\s*\{/.test(line)) { depth += 1; continue; }
    if (depth > 0) { if (/^\}/.test(line)) depth -= 1; continue; }
    // Top level only, and the line must INVOKE compose, not talk about it.
    // The first version matched any column-0 line carrying both words, which
    // the installer's own `echo "nas-supabase: docker compose up -d (no-op
    // ...)"` satisfies -- so it answered correctly for the wrong reason, and
    // would have answered correctly for a script that only printed advice.
    // That is DR-1912 inside this reader: prose is not behaviour.
    if (!/^\S/.test(line)) continue;
    const invokes = /^(?:\$\{?[A-Za-z_][\w]*\}?|docker[- ]compose|podman[- ]compose)\b/.test(line);
    if (invokes && /\bup -d\b/.test(line) && /compose|COMPOSE/i.test(line)) return 'compose up -d';
  }
  return null;
}

/** A door answers with a reason in words, not only a code (DR-1000). */
const answersWithReason = (doorText) => /["']reason["']/.test(doorText) && /\/health/.test(doorText);

// ---- the gate ---------------------------------------------------------------
describe('a service comes home by one Way (DR-1119)', () => {
  it('every enabled service has an installer that exists and parses', () => {
    for (const s of ENABLED) {
      expect(has(s.install), `${s.name}: ${s.install}`).toBe(true);
      const r = spawnSync('sh', ['-n', join(ROOT, s.install)], { encoding: 'utf8' });
      expect(r.status, `${s.name}: sh -n ${s.install}\n${r.stderr}`).toBe(0);
    }
  });

  it('a service on the Way: its witness says where the install stands, its door answers with a reason, and its restart is one function on every path', () => {
    for (const [name, w] of Object.entries(ON_THE_WAY)) {
      const s = SERVICES.find((x) => x.name === name);
      expect(s, name).toBeTruthy();
      expect(lacksOf(s, w.witness), `${name} lacks`).toEqual([]);
      expect(answersWithReason(read(w.door)), `${name}: ${w.door}`).toBe(true);
      expect(restartOnEveryPath(read(s.install)), `${name}: ${s.install}`).toBeTruthy();
    }
  });

  it('a loop on the Way: its witness says where the install stands, and it lacks only what a loop lacks by nature', () => {
    for (const [name, w] of Object.entries(LOOPS_ON_THE_WAY)) {
      const s = SERVICES.find((x) => x.name === name);
      expect(s, name).toBeTruthy();
      const lacks = lacksOf(s, w.witness);
      expect(lacks, `${name} lacks`).not.toContain('witness');
      expect(lacks, `${name} lacks`).not.toContain('stands');
      for (const part of lacks) expect(['codeFollows', 'health'], `${name} lacks ${part}, which a loop may not`).toContain(part);
    }
  });

  it('every service born before the Way is listed with exactly what it still lacks, and the audit date has not passed', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(today <= AUDIT_BY, `the audit of the services born before the Way came due on ${AUDIT_BY}: bring them up to the Way or record a new date with a why (DR-0075)`).toBe(true);
    for (const [name, entry] of Object.entries(BORN_BEFORE_THE_WAY)) {
      const s = SERVICES.find((x) => x.name === name);
      expect(s, name).toBeTruthy();
      expect(lacksOf(s, entry.witness), `${name}: the ledger must say what the files say`).toEqual([...entry.lacks].sort());
    }
  });

  // DR-1923. The reader used to count only a systemd function called twice, so
  // a compose stack could never pass however correct it was. These pin the new
  // reading AND its limit: a straight-line converge earns "every path", a
  // conditional one does not.
  it('reads a top-level compose converge as the restart it is', () => {
    const real = read(SERVICES.find((x) => x.name === 'supabase').install);
    expect(composeConverge(real)).toBe('compose up -d');
    expect(restartOnEveryPath(real)).toBeTruthy();
  });

  it('PROVEN TO CATCH: a converge inside a function is not on every path', () => {
    const inFn = ['bring_up() {', '  $COMPOSE up -d', '}', 'bring_up'].join('\n');
    expect(composeConverge(inFn)).toBeNull();
  });

  it('PROVEN TO CATCH: a converge indented under a condition is not on every path', () => {
    const guarded = ['if [ -n "$X" ]; then', '  $COMPOSE up -d', 'fi'].join('\n');
    expect(composeConverge(guarded)).toBeNull();
  });

  it('a line that merely mentions compose is not a converge', () => {
    expect(composeConverge('echo "run docker compose up -d by hand"\n')).toBeNull();
  });

  it('PROVEN TO CATCH: an echo that only talks about the converge is not one', () => {
    // The installer itself prints `docker compose up -d` at column 0 before
    // running it, so a reader that matched words alone was right by accident.
    expect(composeConverge('echo "nas-supabase: docker compose up -d (no-op)"\n')).toBeNull();
  });

  it('a new service joins the Way at birth: every enabled service is on one list, and no listed service is gone', () => {
    const listed = new Set([...Object.keys(ON_THE_WAY), ...Object.keys(LOOPS_ON_THE_WAY), ...Object.keys(BORN_BEFORE_THE_WAY)]);
    for (const s of ENABLED) expect(listed.has(s.name), `${s.name} is enabled but on neither list; a new service walks the Way (THE-WAY-A-SERVICE-COMES-HOME)`).toBe(true);
    const names = new Set(SERVICES.map((s) => s.name));
    for (const n of listed) expect(names.has(n), `${n} is listed but not in services.json`).toBe(true);
  });

  // STEP 7 OF THE WAY, MADE MACHINERY (DR-1414, 2026-11-11).
  // THE-WAY-A-SERVICE-COMES-HOME: "a loop is a service too", keeping steps 1,
  // 2, 4, 6, 7 and 8 -- and step 7 is "it shows in the app... never a painted
  // status". On 2026-11-10 lesson-queue-census was built with a reader carrying
  // 16 checks that NOTHING IMPORTED: the NAS would count its own lesson queue
  // and no screen would ever read it. Every gate passed. The miss was caught by
  // a person reading the Way, which is exactly the kind of catch that does not
  // survive a context compaction -- so it becomes a check.
  //
  // THE RULE IS NARROW ON PURPOSE. Most loops here have no reader of their own:
  // they are shown collectively through the loops witness, and demanding a
  // module per loop would fail fourteen of them for no defect. What IS a defect
  // is a reader built FOR a loop that no surface reads. So: if
  // app/src/lib/<loop>.js exists, a component must import it. A gate that fails
  // honestly on the real break and stays quiet otherwise.
  it('a loop with a reader of its own is READ by a surface: step 7, it shows in the app', () => {
    const components = join(ROOT, 'app/src/components');
    // Every component, in every folder: a surface in components/lovecorner/ is as
    // much "in the app" as one at the top (DR-1650: the church archive's reader is
    // imported by lovecorner/ChurchArchive.jsx and ChurchCalendar.jsx).
    const files = readdirSync(components, { recursive: true }).filter((f) => f.endsWith('.jsx') || f.endsWith('.js'));
    const checked = [];
    for (const name of Object.keys(LOOPS_ON_THE_WAY)) {
      const reader = `app/src/lib/${name}.js`;
      if (!has(reader)) continue; // shown through the loops witness, not its own module
      checked.push(name);
      const importers = files.filter((f) => read(`app/src/components/${f}`).includes(`${name}.js`));
      expect(
        importers.length,
        `${reader} exists but NO component imports it: the loop would be counted by the NAS and read by no screen. ` +
          `That is step 7 of THE-WAY-A-SERVICE-COMES-HOME ("it shows in the app"), and a loop that fails it is not home.`,
      ).toBeGreaterThan(0);
    }
    // The gate must actually be looking at something; if the readers are all
    // renamed away this silently checks nothing, which is the vacuous-check
    // failure (DR-0076 §3).
    expect(checked.length, 'no loop on the Way has a reader module; has app/src/lib been reorganised?').toBeGreaterThan(0);
  });

  // THE WITNESS'S LIST IS THE WAY'S LIST, DERIVED BOTH WAYS (DR-1414, DR-0677).
  // loops-health.yml judges whatever names are in its own `loops` array. If a
  // loop is added to LOOPS_ON_THE_WAY with loops-health as its witness but not
  // to that array, the Way says it is watched and nothing watches it -- the
  // hollow entry this gate exists to refuse, one level deeper. The reverse is
  // just as bad: a name judged by the witness that no list admits to.
  // This came out of a real break: a hand-written count of twelve in the dsi16
  // lesson test was the only thing coupling these two, and it failed the build
  // the first time a loop legitimately joined rather than when they disagreed.
  it('every loop the Way assigns to loops-health is in that workflow’s own list, and nothing else is', () => {
    const wf = read('.github/workflows/loops-health.yml');
    const judged = /loops = \[([^\]]+)\]/
      .exec(wf)[1]
      .split(',')
      .map((s) => s.replace(/["'\s]/g, ''))
      .filter(Boolean);
    const assigned = Object.entries(LOOPS_ON_THE_WAY)
      .filter(([, w]) => w.witness === 'loops-health.yml')
      .map(([name]) => name);
    expect([...judged].sort(), 'the workflow judges a different set than the Way assigns it').toEqual([...assigned].sort());
    // Neither side may be empty, or this passes by checking nothing (DR-0076 §3).
    expect(judged.length).toBeGreaterThan(0);
  });

  it('the Funnel witness asks every mount the watchdog restores, by the same path', () => {
    const wd = read('infra/nas-loops/loops/funnel_watchdog.py');
    const fh = read('.github/workflows/funnel-health.yml');
    const mounts = [...wd.matchAll(/\("(\/[a-z-]+)", "http:\/\/127\.0\.0\.1:(\d+)"\)/g)];
    expect(mounts.length).toBeGreaterThanOrEqual(6);
    for (const [, path, port] of mounts) {
      expect(fh, `the witness asks ${path}`).toContain(`("${path}", `);
      expect(fh, `the witness probes 127.0.0.1:${port} from the box`).toMatch(new RegExp(`\\b${port}\\b`));
    }
  });

  it('no witness ships a log tail to python through the environment', () => {
    for (const wf of readdirSync(join(ROOT, '.github/workflows')).filter((f) => f.endsWith('.yml'))) {
      expect(tailsExported(read(`.github/workflows/${wf}`)), `${wf} exports a tail over 100 KB; it rides a file`).toEqual([]);
    }
  });

  it('the Way is written, routed and registered, and the video’s four jobs are weighed', () => {
    expect(has(WAY)).toBe(true);
    const way = read(WAY);
    expect(way).toContain('Fix our processes and create a way');
    expect(read('docs/CONTEXT.md')).toContain(WAY);
    expect(read('docs/decisions/PRINCIPLES.md')).toMatch(/\| \*\*SERVICE-COMES-HOME\*\* \|/);
    expect(dontRepeatFor([WAY], { edit: true }).map((g) => g.id)).toContain('orchestration');
    const ids = OPEN_SOURCE_CANDIDATES.map((c) => c.id);
    for (const id of ['immich', 'jellyfin', 'audiobookshelf']) expect(ids).toContain(id);
    expect(read('infra/nas-transport/RECORDED-STATE.md')).toMatch(/^\| `\/cams` \|/m);
  });
});

describe('the gate catches each break (proven to catch)', () => {
  const GOOD = 'x() {\n  $SUDO systemctl restart poetech-x\n}\n\nif [ -z "$DEP" ]; then\n  x\n  exit 0\nfi\nx\n';
  it('the old installer: the restart sat after the dependency check, called from one path only', () => {
    expect(restartOnEveryPath(GOOD)).toBe('x');
    const old = 'if [ -z "$DEP" ]; then\n  exit 0\nfi\nx() {\n  $SUDO systemctl restart poetech-x\n}\nx\n';
    expect(restartOnEveryPath(old)).toBeNull();
    // Called once, after a stop: the no-dependency path never reaches it.
    const late = 'x() {\n  $SUDO systemctl restart poetech-x\n}\nif [ -z "$DEP" ]; then\n  exit 0\nfi\nx\n';
    expect(restartOnEveryPath(late)).toBeNull();
  });
  it('a restart that is not a function at all', () => {
    expect(restartOnEveryPath('if [ -z "$DEP" ]; then exit 0; fi\n$SUDO systemctl restart poetech-x\n')).toBeNull();
  });
  it('a witness without its standing lines, and a door without a reason', () => {
    const s = SERVICES.find((x) => x.name === 'research');
    // site-health.yml watches the site, not an install, so it never says where one stands.
    expect(lacksOf(s, 'site-health.yml')).toEqual(['stands']);
    expect(answersWithReason('def health(): return 200')).toBe(false);
  });
  it('the loops witness as first run: a 400 KB tail exported into one variable', () => {
    const first = 'CRON="$(tail -c 400000 "$LOG" 2>/dev/null || sudo -n tail -c 400000 "$LOG" 2>/dev/null || true)"\nexport CRON CHECKOUT REPO\n';
    expect(tailsExported(first)).toEqual(['CRON']);
    const small = 'CMG="$(tail -c 1200 "$E")"\nexport CMG\n';
    expect(tailsExported(small)).toEqual([]);
    expect(tailsExported(read('.github/workflows/loops-health.yml'))).toEqual([]);
  });
  it('a stale ledger entry: a part that was built but not struck', () => {
    // ytzero stamps its code and names nas-health, but can only ask its root; a
    // ledger row that struck health, or one that named a witness without the
    // standing lines, would not match the files.
    const s = SERVICES.find((x) => x.name === 'ytzero');
    expect(lacksOf(s)).toEqual(['health']);
    expect(lacksOf(s)).not.toEqual([]);
    expect(lacksOf(s, 'site-health.yml')).toEqual(['health', 'stands']);
  });
});
