// =============================================================================
// A tailnet join step is not a witness of the join (2026-10-29, DR-1284)
// =============================================================================
// MEASURED tonight, twice, on two different workflows:
//
//   db-migrate run 40795511412 — the action printed `backend error: invalid
//   key: ... not valid` on five attempts and `Tailscale up failed. Retrying in
//   25 seconds...`, and its own step closed
//   `outcome=success; conclusion=success`. The next step then failed with
//   `ssh: connect to host poetech.tail5a2f35.ts.net port 22: Network is
//   unreachable` — an error that reads like a dead NAS and was a dead key.
//
//   inbox-lessons-waiting run 40799538255 — step conclusions read
//   `Join the tailnet (to reach the live database)` SUCCESS and
//   `List the waiting lesson rows` FAILURE. The road was shut and the
//   conclusions said it was open.
//
// So `tailscale/github-action` succeeding as a STEP says nothing about whether
// the runner is on the tailnet. 64 workflows in this repository join it and
// only 16 ever asked. The remaining ones report a misleading step conclusion
// and surface the real fault further down, which is how an outage gets
// diagnosed as the wrong thing — DR-0076 §8, one layer below where it usually
// bites: not an unmeasured claim, a MIS-measured one.
//
// `nas-health.yml` has had the right idiom since it was written: a separate
// step running `tailscale status --peers=false` and exiting 1 with the reason.
// This gate does not invent anything; it spreads what one lane already knew.
//
// WHY THE DEBT IS PINNED RATHER THAN SWEPT. Adding a verify to 44 workflows is
// 44 judgment calls about what each should do when the road is shut, and
// several are deploy-adjacent (DR-0107: never change that lane without proving
// the site still deploys). So the four lanes carrying DARRELL'S OWN LESSON
// INTAKE are fixed here and named, and the rest is frozen as shrink-only debt
// the way `the-third-pile-is-a-worklist` freezes the honesty gap. The number
// may fall; it may never rise.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(__dirname, '..', '..', '..', '.github', 'workflows');

// Shrink-only. A joiner that neither verifies nor declares a second road.
// 2026-10-29: 64 joiners, 16 verify, 4 carry a second road, 44 left.
// LOWERED TO 43 the same night, by DR-1286: `cf-roads-worker.yml`'s join gained
// `continue-on-error` when the Worker deploy got a second road to the anon key,
// so it moved from this debt into the exempt set below. The number fell because
// a lane got a second road, which is the only honest way for it to fall — not
// because the pin was relaxed to make a run green. It may fall again; it may
// never rise.
// LOWERED TO 42 on 2026-11-02 by DR-1298: `camera-health.yml` gained the verify
// step. The bite was taken early, ahead of this pin's own re-review date,
// because that lane was measured doing something worse than this note knew. The
// harm written above is that a shut road "surfaces the real fault further
// down" -- late, but true. camera-health published a DIFFERENT fault: run
// 41456015879 wrote `the forwarder on the NAS did not answer /health` onto the
// family's rolling camera ledger (#2011) with the fix-now `priority:cameras`
// label, while the forwarder had never been asked and the real fault was the
// revoked key. So the debt has two tiers, and the ones that write an incident
// issue from inside the unverified set are the loud tier. 14 lanes join the
// tailnet without verifying AND write to an issue; camera-health was one, 13
// remain, and they are the order the next bites should be taken in.
// re-review: 2026-11-29 — next bite from the 13 issue-writing lanes first,
// then the quiet ones, deploy-adjacent lanes last.
// LOWERED TO 41 on 2026-11-03 by DR-1302: `public-shelf-witness.yml` gained
// the verify step, and the bite was taken early for the same reason -- that
// lane was MEASURED doing worse than this note knew. Six consecutive runs
// (2026-10-28 to 11-02) filed the bolded "the public shelf disagrees with what
// the doors are called" onto the `incident`-labelled ledger #2127 while
// neither reading had been taken: the database was unreachable and `Read the
// shelf in a real browser` was SKIPPED on all six.
//
// AND THE "LOUD TIER" COUNT ABOVE IS CORRECTED, because it was a proxy. The
// predicate "joins without verifying AND writes to an issue" measured 15 lanes
// on 2026-11-03, not 13 -- but only THREE of them write when the road is shut
// (an issue-writing step carrying `if: always()` / `failure()`), and of those
// three only ONE published a cause it had not measured:
//   - public-shelf-witness.yml  -- six false findings. FIXED HERE.
//   - public-shelf-anon-probe.yml -- honest: `anon probe: <job.status>` plus
//     "no browser reading" on a rolling run log, and no timer at all
//     (workflow_dispatch / probe/** only), so it cannot do this daily.
//   - openclaw-tower.yml -- honest already: it passes `reachable` explicitly,
//     derives `modelPresent: null` when unreachable (DR-1186), sets an
//     explicit `reason`, and reds separately at the key.
// So the real worklist is smaller and sharper than "13 loud lanes": the
// question is not whether a lane writes to an issue, it is whether a lane
// NAMES A CAUSE IT DID NOT MEASURE.
//
// AND THE LOUD TIER IS NOW CLOSED, measured over all 41 in the same session
// rather than left as a dated promise. Sharpened predicate -- writes to an
// issue on a step that runs when the road is shut -- over every remaining
// debt lane: TWO hits, `openclaw-tower.yml` and `public-shelf-anon-probe.yml`,
// both read and both honest (see the table in DR-1302). **No lane remains
// that can publish a cause it did not measure onto a ledger.** The count went
// 13 -> 15 -> 1 -> 0 as the predicate got sharper, which is why the predicate
// mattered more than the number.
//
// WHAT IS STILL OWED, and it is the debt below, not a scary tier: the other 39
// carry DR-1284's ORIGINAL harm -- they fail confusingly and surface the real
// fault further down. That is real and it is what this pin tracks. The sweep
// above covered steps that write to an ISSUE; a lane that prints a wrong cause
// into a step summary, a `::notice` or an Actions log is NOT covered, because
// that is not a surface a reader later trusts as a finding. If that turns out
// to matter it is a new measurement, not something DR-1302 settled.
//
// THAT MEASUREMENT WAS THEN TAKEN, 2026-11-03, and the answer is NO -- it does
// not rise above this pin, so no lane is churned for it. Of the 41, SEVEN emit
// an `::error::` after the join that names a SERVICE when the cause may be the
// shut road:
//
//   announce-bearer-sync.yml      "the bell did not ring with the bearer..."
//   apt2-photos-probe.yml         "could not read the live database - that is
//                                  itself the finding"
//   church-video-witness.yml      "could not read the live database"
//   family-books-probe.yml        "could not read the live database"
//   push-sender-credentials.yml   "The sovereign REST did not answer"
//   research-ask.yml              "the NAS did not answer"
//   research-inbox.yml            "could not read the live database"
//
// Why that is NOT a second camera-health, measured rather than reasoned:
//
//   SIX OF THE SEVEN ARE `workflow_dispatch` ONLY -- no cron at all. A person
//   pressed the button seconds earlier and is reading the whole log; the wrong
//   sentence is corrected by the next line, nothing accumulates, and no
//   ledger, label or row carries it forward. The cry-wolf cost that made
//   camera-health and public-shelf-witness serious is simply absent.
//
//   THE ONE TIMER LANE, `research-inbox.yml` (`7,22,37,52`), WRITES NOTHING ON
//   A SHUT ROAD. Measured on run 41561786873 (2026-11-03T01:45Z): job `pick`
//   joined "success", `Claim every waiting item` FAILED, job `work` was
//   SKIPPED entirely, and every downstream filing/writing step -- including
//   `File what it was sent for`, which carries `if: always()` -- was SKIPPED,
//   because each is additionally gated on `steps.look.outputs.verdict`. That
//   lane already does what DR-1302 had to add to public-shelf-witness: it
//   gates its writes on a VERDICT, not on a step outcome (DR-1202 got it
//   right). So it fails in the right place and only mis-names the cause.
//
// Also note its real cadence: DR-1301 measured `research-inbox` delivering 3
// scheduled runs a day against the 96 its cron asks for, so even the log-line
// cost is three sentences a day, not ninety-six.
//
// CONCLUSION, so the next session inherits evidence and not an open question:
// a wrong sentence in a log a human is already reading is DR-1284's ORIGINAL
// harm -- "surfaces the real fault further down" -- which is exactly what the
// pin below tracks. Adding seven verify steps (eleven joins, one of them in a
// deploy-adjacent lane, DR-0107) to improve a log line is churn, not
// improvement. The verify is still the right fix WHEN one of these lanes gains
// a timer or starts writing somewhere persistent; that is the trigger to watch
// for, not the calendar. `re-review: 2026-11-29` with the rest of the debt.
// CLOSED TO 0 on 2026-11-09 by DR-1374, and the REASON matters more than the
// number. This debt was never 41 lanes' worth of missing judgment; it was one
// missing step repeated 41 times. DR-1374 put every join behind a single
// composite door, `./.github/actions/join-tailnet`, and that door ASKS
// tailscale itself and exits 1 naming the credential. So the verify arrived in
// all 64 joining lanes at once.
//
// This is NOT the pin being relaxed to make a run green — the thing the pin
// demanded is now true everywhere, and it is still measured here rather than
// asserted: `classify()` below reads the fleet off disk and a lane that joins
// by any other route lands in `unverified` and reds this gate.
//
// What the note above feared is also answered. It said adding a verify to 44
// workflows was "44 judgment calls about what each should do when the road is
// shut". The one door removes the per-lane call by making the answer uniform:
// fail at the door, naming the cause. A lane that genuinely must survive a
// shut road says so with `continue-on-error` ON THE DOOR STEP, and those lanes
// are named — not counted — in the exempt set below.
//
// MEASURED at the close: 64 workflows join, 0 still name the raw action, 4 door
// steps carry `continue-on-error`.
const UNVERIFIED = 0;

// The four that carry his spoken and in-app lessons. Named, not counted: if
// one of these loses its verify the gate must say WHICH, because a silent
// failure here is a teaching he spoke that nobody read.
const INTAKE_LANES = [
  'inbox-lessons-waiting.yml',
  'inbox-lesson-body.yml',
  'lesson-inbox-bell.yml',
  'lessons-sync.yml',
];

const read = (fn) => readFileSync(join(DIR, fn), 'utf8');
const workflows = readdirSync(DIR).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml')).sort();

const classify = () => {
  const joiners = [];
  const verified = [];
  const secondRoad = [];
  const unverified = [];
  for (const fn of workflows) {
    const s = read(fn);
    const door = /uses:\s*\.\/\.github\/actions\/join-tailnet/.exec(s);
    const rawAt = s.indexOf('tailscale/github-action');
    if (!door && rawAt < 0) continue;
    joiners.push(fn);
    // THE EXEMPT TEST IS NOW EXACT, not proximity. The old predicate took any
    // `continue-on-error` within 500 characters BEFORE the join as the join's
    // own, which read `loops-health.yml` into the exempt set off an unrelated
    // earlier step. With one canonical door there is a real step block to read,
    // so the question "may this lane's join fail without ending the job?" is
    // answered from the step itself. That is why the exempt list below loses a
    // lane: the measurement got sharper, the fleet did not change.
    const survivesAShutRoad = (at) => {
      const from = s.lastIndexOf('\n      - ', at);
      const to = s.indexOf('\n      - ', at);
      return s.slice(from < 0 ? Math.max(0, at - 400) : from, to < 0 ? at + 400 : to)
        .includes('continue-on-error');
    };
    if (door) {
      // The one door asks tailscale itself and exits 1 (DR-1374). A lane that
      // joins through it has verified its join by construction.
      if (survivesAShutRoad(door.index)) secondRoad.push(fn);
      else verified.push(fn);
      continue;
    }
    // A lane still joining by the raw action owes its own verify, as before.
    const asks = s.includes('tailscale status') || s.includes('Verify the tailnet');
    if (asks) verified.push(fn);
    else if (survivesAShutRoad(rawAt)) secondRoad.push(fn);
    else unverified.push(fn);
  }
  return { joiners, verified, secondRoad, unverified };
};

describe('every lane that joins the tailnet either asks whether it worked, or has another road', () => {
  it('the debt is shrink-only, and it is measured rather than remembered', () => {
    const { joiners, verified, secondRoad, unverified } = classify();
    // Anti-vacuity: the sweep must be looking at the real fleet (DR-0076 §3).
    expect(joiners.length, 'the sweep found almost no joiners — it is measuring nothing').toBeGreaterThan(50);
    expect(verified.length + secondRoad.length + unverified.length).toBe(joiners.length);
    // PINNED EXACTLY, not as a ceiling. Measured 2026-10-29: written first as
    // `toBeLessThanOrEqual(UNVERIFIED)`, and its own proven-to-catch run showed
    // that raising the pin from 43 back to 44 left the suite GREEN — so the
    // "may never rise" half of a shrink-only pin was unenforceable, and the
    // slack would have let the debt creep back a lane at a time with nothing
    // red. An exact pin catches all three directions: a new unverified lane, a
    // pin raised without reality moving, and a lane fixed without the pin
    // lowered (which is a one-line edit with a reason, as it should be).
    expect(
      unverified.length,
      `unverified tailnet joins are ${unverified.length} but the pin says ${UNVERIFIED}. `
      + 'If a lane now verifies its join, LOWER the pin to '
      + `${unverified.length} and say why. If a lane stopped verifying, fix the lane — `
      + 'this number may fall and may never rise. Current: '
      + unverified.join(', '),
    ).toBe(UNVERIFIED);
  });

  it('PROVEN TO CATCH: each lane carrying his lesson intake verifies its join and says so in the ledger', () => {
    for (const fn of INTAKE_LANES) {
      const s = read(fn);
      expect(s, `${fn}: joins the tailnet and never asks whether it worked`).toMatch(/tailscale status/);
      expect(s, `${fn}: a shut road must reach the fleet's rolling entry (DR-1283)`)
        .toContain('scripts/tailnet-key-incident.mjs');
      // The escalation can never be what fails the lane.
      expect(s, `${fn}: the escalation must not be able to fail the lane`).toMatch(/tailnet-key-incident\.mjs[\s\S]*?\|\| true/);
    }
  });

  // AMENDED 2026-11-12 by DR-1431, and the amendment is deliberately narrow.
  //
  // The rule was "the verify step must exit 1", written when dying at the door
  // was the only honest answer an intake lane had to a shut road. It is not any
  // more: inbox-lessons-waiting.yml now reads the census the NAS takes of
  // itself when the tailnet is shut, so dying at the door would refuse an
  // answer the house can still give — and runs #500-#505 did exactly that, six
  // firings of the PRIORITY lane that read nothing while the queue sat on a
  // machine that was up.
  //
  // What the rule was PROTECTING is not the exit code. It is that a shut road
  // on a lane carrying his teachings is never silent. So the requirement is now
  // stated as that: the run must fail when the queue was not read. A lane with
  // no second road still fails at the door; a lane with one must fail at a
  // closing step that reads BOTH roads' outcomes and exits 1 when neither
  // answered. Either way the lane cannot go green on an unread queue, which is
  // the whole of it. Both branches are proven to catch below.
  it('a shut road is never silent on an intake lane: the run fails when the queue was not read', () => {
    const { secondRoad } = classify();
    for (const fn of INTAKE_LANES) {
      const s = read(fn);
      const step = s.slice(s.indexOf('Verify the tailnet actually joined'));
      const body = step.slice(0, step.indexOf('\n      - name:') === -1 ? 1200 : step.indexOf('\n      - name:'));
      // Whichever branch a lane is on, the verify step still ASKS, and still
      // names the cause a reader must act on.
      expect(body, `${fn}: the verify step must name the real cause`).toMatch(/TS_AUTHKEY/);
      if (!secondRoad.includes(fn)) {
        expect(body, `${fn}: no second road, so the verify step must fail the run at the door`).toMatch(/exit 1/);
        continue;
      }
      // A lane with a second road: the door may be passed, but a run that read
      // the queue by NEITHER road must still end red, or the second road has
      // bought a green that means nothing (DR-0076 section 3).
      const gate = s.slice(s.lastIndexOf('- name: '));
      expect(gate, `${fn}: has a second road but no closing step that fails an unread queue`).toMatch(/exit 1/);
      expect(gate, `${fn}: the closing step must read the first road's own outcome`).toMatch(
        /steps\.\w+\.outputs\.read/
      );
      expect(gate, `${fn}: the closing step must read the second road's outcome too`).toMatch(
        /SERVED_READ|steps\.served\.outputs\.read/
      );
      expect(gate, `${fn}: the closing step must say the queue is unknown, not empty`).toMatch(/not empty|UNKNOWN/i);
    }
  });

  it('the eight exempt lanes are exempt for a stated reason, not by accident', () => {
    const { secondRoad } = classify();
    // Each of these declares `continue-on-error` on the join because it has
    // another way to the same value or reports DEGRADED rather than dying.
    // Listed so that a lane quietly joining this set is visible in a diff.
    expect(secondRoad.sort()).toEqual([
      // DR-1286: the Worker deploy's join may fail because the anon key has a
      // second road (the served site ships that public key). This list caught
      // it joining the set, on its first CI run after the change and before a
      // reader could have noticed — which is exactly what naming the lanes
      // instead of counting them is for.
      'cf-roads-worker.yml',
      // DR-1398: the migration lane's join may fail because the proof has a
      // second road: the live database's own ledger, read over poetech.us/sb
      // (served-migration-receipt.py), while the NAS applies on its own clock.
      'db-migrate.yml',
      'deploy-cloudflare-pages.yml',
      'harvest-health.yml',
      // DR-1431: the lesson intake's own join may fail because the queue has a
      // second road: the census the NAS takes of itself each cycle, read over
      // poetech.us/sb (served-lesson-queue.py, migration 0320). This is the
      // FIRST lane in INTAKE_LANES to join this set, and it is allowed in only
      // because a shut road is still never silent here — see the verify-is-a-
      // brake case below, which now requires an intake lane with a second road
      // to fail the run from its closing gate instead of from its door.
      // Measured cause: runs #500-#505 all died at this join while the queue
      // sat on a machine that was up.
      'inbox-lessons-waiting.yml',
      // DR-1859: the bell's join may fail for the same reason and by the same
      // road: 8 rings on 2026-12-09 died at this door while the NAS that rang
      // them was up. Its closing step fails a ring whose rows no road read.
      'lesson-inbox-bell.yml',
      // DR-1399: loops-health's join may fail because the witness has a second
      // road: the heartbeat the NAS writes itself, read over poetech.us/sb
      // (served-heartbeat-receipt.py). (It was once on this list by accident,
      // via a proximity predicate; DR-1284 removed it. This time it is the
      // join's own step that carries the flag.)
      'loops-health.yml',
      'ops-queue-health.yml',
    ]);
  });
});
