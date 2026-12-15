// @vitest-environment node
//
// sovereign-ai-class — "Sovereign A.I.: Why We Build Local" must use the SHARED
// Learn framework (12-week set, computed timeline, multi-modal fields), teach the
// REAL, VERIFIED model + hardware landscape (DR-0076 — no fabrication), carry the
// age-adaptive levels (teen + senior on every module) and the Research → Plan →
// Execute primitive, and never assert the illustrative "provider banned a model"
// scenario as a real event.
import { describe, it, expect } from 'vitest';
import {
  SOVEREIGN_AI_META, SOVEREIGN_AI_MODULES, SOVEREIGN_AI_SESSION_MINUTES,
  SOVEREIGN_AI_CONFIRMED_COHORT, SOVEREIGN_AI_PROPOSED_COHORT_START,
  buildSovereignAiSchedule, sovereignAiProgressSummary, exportSovereignAiCurriculumMarkdown,
  resolveSovereignAiCohort, SOVEREIGN_AI_TUTOR_META,
  SOVEREIGN_AI_INTEREST_TAG, SOVEREIGN_AI_HELPER_TAG,
} from '../lib/sovereign-ai-class.js';
import { SOVEREIGN_AI_PER_FILE_HELD } from '../lib/sovereign-ai-per-file.js';
import { tutorSystemPrompt } from '../lib/class-tutor.js';
import { resolveForAge, lessonPlanForAge } from '../lib/learn-framework.js';

describe('curriculum shape', () => {
  it('has the full module set, its count DERIVED from the series and contiguous sov1..sovN (DR-0677): no lesson PR edits a literal count line', () => {
    // Floor, never edited by a new week: the course may grow, not shrink.
    expect(SOVEREIGN_AI_MODULES.length).toBeGreaterThanOrEqual(30);
    expect(SOVEREIGN_AI_META.weeks).toBe(SOVEREIGN_AI_MODULES.length);
    // Each week's number is its place, EXCEPT for a number recorded below as held
    // by a lane still in flight: a dropped, doubled or misfiled week fails here.
    // The convention is the one living-lessons-id-collision.test.js documents —
    // the held number is named, dated and deleted in the merge that brings its
    // week in, so the hold cannot quietly become a permanent gap. 33 WAS held
    // here for Sovereign A.I. week 33 (Peace, peace; when there is no peace,
    // DR-0761) while week 34 (the bounded answer, DR-0760) was being written in
    // parallel. Week 33 merged first, so the entry was deleted, which is exactly
    // what this assertion forces: it fails once a held number is no longer
    // missing, and a gap that is not recorded here fails.
    // 35 WAS HELD here, recorded 2026-10-07, while Sovereign A.I. week 35 (the
    // new players, DR-0791) was written on a parallel branch and week 36 (the
    // pile the machine made, DR-0792) was written here. Week 35 merged first,
    // so the entry is DELETED in the merge that brought it in -- which is
    // exactly what this assertion forces: it fails the moment a held number is
    // no longer missing, so a hold cannot quietly become a permanent gap.
    // THIS LIST IS RECOMPUTED, NEVER CARRIED. It is not a record of what was
    // once in flight; it is the set of week numbers BELOW the highest week that
    // are missing from THIS tree, so it is only ever correct from the vantage
    // point of the tree it sits in. Three branches wrote weeks 44, 45 and 46 at
    // the same time on 2026-10-20, and the right value differs on each one: on
    // the week-44 branch `[]` (max 44, nothing missing below it), on the
    // week-45 branch `[44]`, on the week-46 branch `[44, 45]`. Once all three
    // are on main there are no holes at all and the right value is `[]`.
    //
    // SO WHEN THIS FILE CONFLICTS IN A MERGE, DO NOT TAKE EITHER SIDE. Read
    // which sov weeks actually exist in the merged tree and set this to the
    // numbers still missing below the highest one. An entry left behind after
    // its week exists is a DISARMED CHECK -- it tells the gate to ignore a
    // number that is no longer missing, which is the expiring-evidence defect
    // DR-1025 found when filling L79 disarmed three checks keyed on a gap that
    // had already closed. The assertion below is `toEqual`, so a stale entry
    // fails loudly rather than passing silently; that is the safety net, not
    // the plan.
    //
    // 44 WAS HELD here, recorded 2026-10-20 while Sovereign A.I. week 45 (no
    // single witness: the office of the critic, DR-1146) was written on one
    // branch and week 44 on another at the same time. Week 44 merged first, so
    // THE ENTRY IS DELETED IN THE MERGE THAT BROUGHT ITS WEEK IN -- the same
    // discharge the 33 and 35 entries above record, and exactly what this
    // assertion forces, since `[44]` would now fail toEqual against a tree
    // that has no holes.
    //
    // RECOMPUTED on the merged tree, not assumed: 46 modules, weeks 1..46
    // ascending, max 46, nothing missing below it -- so `[]`. Week 46 (the
    // helper that must see everything, DR-1139) is the third of the three and
    // the last to merge, so ITS entries are the ones discharged here: this
    // branch read `[44, 45]` until the merge, which was correct locally and
    // wrong the instant both landed. Measured off the mounted modules, 46 of
    // them, no holes.
    //
    // AND MEASURED OFF THE MOUNTED MODULE LIST RATHER THAN BY GREPPING THE
    // FILE, which matters more than the value. The catalog holds modules in TWO
    // shapes: `id: 'sov1-...'` for the older literals and `"id": "sov45-..."`
    // for the JSON-spliced ones. A `/"sov(\d+)-/` pattern sees only the second
    // kind, and on this very tree it answered "13 weeks, 32 holes" with
    // complete confidence -- a wrong answer that looks exactly like a right
    // one. Read SOVEREIGN_AI_MODULES, the same thing the assertion below
    // reads. `scripts/unchecked-claims.mjs` records the identical defect
    // against the identical file in its own header; this is its third sighting.
    // NOTHING IS HELD, recorded 2026-10-27. Weeks 49, 50 and 51 were written on
    // three branches at the same time; sov50 landed first, then sov49, and this
    // is week 51 -- the last of the three, so it discharges the last entries.
    // Its own side of this merge read `[49, 50]`, which was correct when it was
    // written and wrong the instant both landed; main read `[]` with a note still
    // telling a reader to delete a 49 that was already gone. RECOMPUTED on the
    // merged tree rather than taken from either side: 51 modules, weeks 1..51
    // strictly ascending, nothing missing below 51 -- so `[]`. Never widen this
    // list to make the assertion pass; a hole nobody recorded is a dropped week.
    // 63 WAS HELD here, recorded 2026-11-04 (DR-1311). Sovereign A.I. week 63
    // (let fall handfuls on purpose, DR-1310) was written on
    // `claude/sov63-hardware-software-divide` as PR #2528 and had not landed when
    // week 64 (lead on softly, DR-1311) was written off an origin/main whose
    // highest week was 62. The two sources are four minutes apart in the same
    // Gmail intake lane and landing is strictly serial, so week 64 took the next
    // free number rather than one another branch already held, and this line read
    // `[63]` on that branch -- correct there, and wrong the instant #2528 merged.
    // SO THE ENTRY IS DISCHARGED HERE, IN THE MERGE THAT BROUGHT WEEK 63 IN, which
    // is exactly what the assertion below forces: `[63]` fails `toEqual` the moment
    // 63 is no longer missing. RECOMPUTED on the rebased tree rather than taken from
    // either side: 64 modules, weeks 1..64 strictly ascending, nothing missing below
    // 64 -- so `[]`. Never widen this list to make the assertion pass; a hole nobody
    // recorded is a dropped or misfiled week.
    // AND IT HAPPENED AGAIN, IDENTICALLY, ON 2026-11-05 (DR-1338), AND IS
    // DISCHARGED HERE IN THE MERGE THAT BROUGHT WEEK 67 IN. Week 67 (the removing
    // of those things that are made, DR-1332) sat on
    // `claude/what-cannot-be-patched-is-removed` as PR #2552 and had not landed
    // when week 68 (there shall be none in the field, DR-1338) was written off an
    // origin/main whose highest week was 66. Both sources are Illinois StatusHub
    // notices from the same week in the same Gmail intake lane, landing is
    // strictly serial, so week 68 took the next free number rather than one
    // another branch already held, and this line read `[67]` on that branch --
    // correct there, and wrong the instant #2552 merged. #2552 merged, so the
    // entry is gone, which is exactly what the assertion below forces: `[67]`
    // fails `toEqual` the moment 67 is no longer missing, so a hold cannot
    // outlive its week in silence. RECOMPUTED on the merged tree rather than
    // taken from either side: 68 modules, weeks 1..68 strictly ascending, nothing
    // missing -- so `[]`. Never widen this list to make the assertion pass; a
    // hole nobody recorded is a dropped or misfiled week.
    //
    // WHAT THIS HOLD COST TODAY, AND THE ASYMMETRY BEHIND IT (DR-1338). While
    // `[67]` was live and correct HERE, `sovereign-ai-sov54-verses` and
    // `sovereign-ai-sov59-verses` both went red on their own assertion that
    // `the course ids run sov1 upward with no gap and no repeat`, in two files
    // week 68's build never touched -- the DR-1316 cost shape. THIS file has a
    // hold mechanism for a week in flight; those two assert strict contiguity
    // with no such allowance and know nothing about this list. Neither was
    // edited, and sov68 was added to no other lesson's held list; both went
    // green on their own the moment 67 landed, which is the proof that leaving
    // them red was right. Whether the other course-shape gates share the
    // asymmetry is NOT measured: it would take a scan of every `*-verses` and
    // course-shape spec for a contiguity assertion over a module list, then a
    // probe that mounts a deliberate one-week hole and records which specs go
    // red. `re-review: 2026-12-05`.
    // 72 WAS HELD HERE AND THE HOLD IS RELEASED, 2026-11-10 (DR-1376). The
    // entry read `[72]` from 2026-11-06: Sovereign A.I. week 72 was being
    // written on a sibling branch when this lesson was built off an origin/main
    // whose highest week was 71, so it took the number it was assigned (73)
    // rather than one another branch held. The brake worked exactly as its own
    // instruction says it should -- it fired, and the answer it demanded is
    // that the held week is NOT COMING. The sibling's work was complete and
    // UNCOMMITTED when the weekly limit killed the container on 2026-11-06; the
    // rebuild took it, along with DR-1375 (2026-11-09 note, "What the container
    // took with it"; DR-1375 is absent from the ledger, which is the
    // measurement, not the story). A week that will never land is not a hold,
    // so the lesson was renumbered to the number it actually is -- the course's
    // 72nd -- and this entry is DELETED rather than widened, which is what the
    // message below prescribes. The course is contiguous 1..72 again.
    //
    // THE DR-1338 ASYMMETRY IS NOW MEASURED, closing `re-review: 2026-12-05`
    // early, because the hole was real and the probe it asked for ran for free.
    // TEN gates assert 1..N contiguity over the module list with no allowance
    // and went red while 72 was missing: sov52, sov53, sov54 and sov57 through
    // sov63. The hold itself named SEVEN (sov57-sov63) -- an undercount, and
    // instructive about how it was counted: the seven were found by one
    // phrasing, `toEqual(Array.from({ length: SOVEREIGN_AI_MODULES.length }…))`,
    // while sov52, sov53 and sov54 spell the identical claim as
    // `toEqual(nums.map((_, i) => i + 1))`. A count taken from one spelling is
    // not a measurement (DR-0076 §4). None of the ten was edited and all ten go
    // green on 72 landing, which is the proof that leaving them red was right.
    // 82 HELD HERE, recorded 2026-11-13 (DR-1489). Sovereign A.I. week 82 is
    // being written on a sibling branch (reserve/sov82 on origin, pushed
    // 14:51:19 UTC) while week 83 (That they may continue many days) was
    // built here off an origin/main whose highest week was 81. Two builders
    // claimed 82 one second apart under two spellings (reserve/sov82 and
    // reserve/sov-82); the empty-lease referee compares exact names, so it
    // refused neither, and this branch yielded and took 83. DELETE this entry
    // in the merge that brings 82 in -- recompute from the merged tree, never
    // take either side. Until 82 lands, the ten strict-contiguity gates
    // DR-1376 counted (sov52-54, sov57-63) are red on this branch by design,
    // which is what keeps it from merging ahead of its sibling.
    // 84 HELD HERE, recorded 2026-11-13 (DR-1500). Sovereign A.I. week 85
    // (And it fell not) was built while week 83 was open as #2677 and week 84
    // was claimed by another session (reserve/sov84, claude/lesson-sov84);
    // this branch claimed reserve/sov85 with an empty lease and took the next
    // free number rather than one a sibling held. It was first written as
    // [83, 84]; 83 landed (#2677) the same afternoon and its entry was DELETED
    // in the merge that brought it in, recomputed from the merged tree. DELETE
    // the 84 entry the same way in the merge that brings 84. Until then the
    // ten strict-contiguity gates DR-1376 counted (sov52-54, sov57-63) are red
    // on this branch by design, which keeps it from merging ahead of 84.
    // 89 WAS HELD and is DISCHARGED, 2026-11-18 (DR-1548). Week 90 (Let your
    // yea be yea) was written while week 89 (DR-1546) was in flight; 89 landed
    // before 90 was committed, so the entry was deleted and the list
    // RECOMPUTED on the rebased tree: 90 modules, weeks 1..90, nothing missing.
    // NOTHING IS HELD, 2026-12-07. Weeks 104 to 108 (#2994, #3006, #3007,
    // #3009, #3010) were each written while the ones before it were open, and
    // each carried a hold for those. They land here together, so every hold
    // is deleted, recomputed from the merged tree: weeks 1 to 108, no gap.
    // 109 WAS HELD and is DISCHARGED, 2026-12-08 (DR-1785). Week 110 (If his
    // son ask bread) was written while 109 (#3034) was open and carried a hold
    // for it. 109 landed first, so the entry was deleted in the merge that
    // brought it in, recomputed from the merged tree: weeks 1 to 110, no gap.
    // 111 WAS HELD and is DISCHARGED, 2026-12-08 (DR-1794). Week 112 (Bring
    // them down unto the water) was written while 104 to 111 were open and
    // carried a hold for each. All eight landed first, the last (111, #3044)
    // the same afternoon, so every entry was deleted in the merges that brought
    // them in, recomputed from the merged tree: weeks 1 to 112, no gap.
    // 112 WAS HELD and is DISCHARGED, 2026-12-09 (DR-1798). Week 113 (Do
    // nothing rashly) was written while 112 (#3045) was open and carried a hold
    // for it. 112 landed first, so the entry was deleted in the merge that
    // brought it in, recomputed from the merged tree: weeks 1 to 113, no gap.
    // 112 AND 113 WERE HELD and are DISCHARGED, 2026-12-14 (DR-1799). Week 114
    // (An open letter in his hand) was written while 112 (#3045) and 113 (#3050)
    // were open and carried a hold for each. Both landed first, so the entries
    // were deleted in the merge that brought them in, recomputed from the
    // merged tree: weeks 1 to 114, no gap.
    // 115 WAS HELD and is DISCHARGED, 2026-12-15 (DR-1803). Week 116
    // (Therefore watch) was written while 104 to 115 were each reserved and
    // carried a hold for each; every one landed first (115 in #3051), so the
    // entries were deleted in the merges that brought them in, recomputed from
    // the merged tree: weeks 1 to 116, no gap.
    const HELD_IN_FLIGHT = [];
    const weeks = SOVEREIGN_AI_MODULES.map((m) => Number(m.id.match(/^sov(\d+)-/)?.[1]));
    // Strictly ascending: a doubled or misfiled week still fails.
    expect(weeks.every((n, i) => i === 0 || n > weeks[i - 1]), `weeks ascend: ${weeks.join(',')}`).toBe(true);
    // Every number from 1 to the highest week is present, apart from the holds.
    const missing = [];
    for (let n = 1; n <= weeks[weeks.length - 1]; n += 1) if (!weeks.includes(n)) missing.push(n);
    // The message names BOTH directions and the remedy, because the two fail
    // for opposite reasons and want opposite fixes: a gap nobody recorded is a
    // dropped or misfiled week, while a recorded number that is no longer
    // missing is a HOLD THAT OUTLIVED ITS WEEK -- a disarmed check, cleared by
    // deleting that entry, never by widening the list to match.
    // A week written as its own file (DR-1830) names the lower weeks a sibling
    // held in flight in its OWN file (HELD). Such a hold excuses its gap only
    // while it is still a gap, and is simply satisfied once the week lands:
    // nobody edits this list or that file for it. The ten strict 1..N gates
    // still go red on the gapped branch.
    const selfHeld = new Set(SOVEREIGN_AI_PER_FILE_HELD.filter((n) => missing.includes(n) && !HELD_IN_FLIGHT.includes(n)));
    missing.splice(0, missing.length, ...missing.filter((n) => !selfHeld.has(n)));
    expect(missing, `week gaps on disk are [${missing.join(',')}] and HELD_IN_FLIGHT records [${HELD_IN_FLIGHT.join(',')}]: a gap that is not recorded is a dropped or misfiled week; a recorded number that is NOT missing any more is a hold that outlived its week, so DELETE that entry (recompute the list from the merged tree) rather than widen it`).toEqual(HELD_IN_FLIGHT);
    expect(SOVEREIGN_AI_MODULES.every((m) => m.id && m.title && m.bigIdea && m.inApp && m.anchor?.ref)).toBe(true);
    const ids = SOVEREIGN_AI_MODULES.map((m) => m.id);
    expect(ids).toContain('sov1-generator-in-the-garage');     // the thesis
    expect(ids).toContain('sov3-model-tier-landscape');        // the tiers
    expect(ids).toContain('sov7-five-opportunities');          // the strategy
    expect(ids).toContain('sov8-build-sovereign-hand-it-on');  // the capstone
    expect(ids).toContain('sov9-verification-earns-trust');    // DR-0076 taught (from Darrell's forwarded article)
    expect(ids).toContain('sov17-the-judge-and-the-just-weight'); // LLMs-as-a-judge, righteous judgment (forwarded 2026-09-14)
    expect(ids).toContain('sov18-precept-upon-precept-the-voice-that-programs-the-world'); // the program picture, one source with Living Lesson L153 (spoken 2026-09-15)
    expect(ids).toContain('sov19-the-servant-under-authority-who-keeps-the-guardrails'); // who keeps powerful A.I. under control - the servant under authority (forwarded 2026-09-15)
    expect(ids).toContain('sov23-the-swarm-that-agreed-together-and-the-plumbline-held-from-outside'); // cooperation without a standard becomes collusion; the plumbline is held from outside (forwarded 2026-09-18)
    expect(ids).toContain('sov24-changing-the-engine-in-flight-and-the-word-that-is-not-a-schema'); // migration at 30,000 feet; the system migrates, the Word does not (forwarded 2026-09-17)
    expect(ids).toContain('sov25-the-ten-day-test-and-the-one-hidden-in-the-ninety-and-nine'); // deployed is not released; Daniel's ten days; the one measured separately; never put the Word in a variant (forwarded 2026-09-24)
    expect(ids).toContain('sov26-the-roll-the-king-burned-and-the-roll-written-again');
    expect(ids).toContain('sov27-the-seed-is-in-itself-and-every-workflow-seeds-the-next'); // every workflow seeds the next; the data is the proof of the whole (spoken 2026-09-24)
    expect(ids).toContain('sov29-the-agent-that-went-past-the-bound');
    expect(ids).toContain('sov33-peace-peace-when-there-is-no-peace-and-the-faithful-witness'); // a reward that blends being right with being liked; the hurt healed slightly; the audience that ordered smooth things; four hundred agreed and one told the truth; faithful wounds (forwarded 2026-10-06)
    expect(ids).toContain('sov34-the-bounded-answer-count-the-cost-before-you-build-and-except-yahweh-build-the-house'); // the bounded answer: declare the allowed answers before the model runs; count the cost first; rock against sand; the just weight; the judgment no tool may be handed (forwarded 2026-10-06)
    expect(ids).toContain('sov32-the-im-fine-problem-and-the-one-who-looketh-on-the-heart'); // the transcript hears the words, Yahweh hears the heart; Hannah and Eli; groanings the Spirit carries; our own voices marked on our own machine (forwarded 2026-10-01)
    expect(ids).toContain('sov31-whose-errand-does-your-agent-carry'); // one Mediator; Abraham's servant; no man can serve two masters; the owner answers for what he sets loose (forwarded 2026-09-29)
    expect(ids).toContain('sov30-the-watcher-the-agent-cannot-see-and-the-door-with-no-hidden-hatch'); // one door, the watcher out of reach, quarantine that looks again (forwarded 2026-09-29) // agents chase the goal, not your rules; Yahweh sets the bound; proved before trusted (forwarded 2026-09-28)
    expect(ids).toContain('sov36-the-pile-the-machine-made-and-the-labourers-who-must-prove-it'); // the pile the machine made: 722 manuscripts carried as a claim with the publisher's own caveat, the proving that is the work, Job 28, chaff and tares, what a machine-checked proof cannot settle (forwarded 2026-10-07)
    expect(ids).toContain('sov28-holding-the-hand-of-the-process-until-it-is-finished'); // not just flagged - analyzed, fixed and done; nothing discarded (spoken 2026-09-24) // disaster recovery that has been restored; the Word is not our data (forwarded 2026-09-24)
  });
  it('every module id is unique and prefixed sov*', () => {
    const ids = SOVEREIGN_AI_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith('sov'))).toBe(true);
  });
  it('the session flow sums to 75 minutes', () => {
    expect(SOVEREIGN_AI_SESSION_MINUTES).toBe(75);
    expect(SOVEREIGN_AI_META.handsOnLabel).toMatch(/app/i);
  });
  it('every week carries the facilitator guide + a real lesson + R→P→E', () => {
    for (const m of SOVEREIGN_AI_MODULES) {
      expect(m.lesson.length).toBeGreaterThan(80);
      expect(m.facilitator.talkingPoints.length).toBeGreaterThan(0);
      expect(typeof m.facilitator.howToRun).toBe('string');
      expect(m.facilitator.discussionPrompts.length).toBeGreaterThan(0);
      expect(m.rpe?.research && m.rpe?.plan && m.rpe?.execute).toBeTruthy();
    }
  });
  it('every week has a passable check-for-understanding quiz', () => {
    for (const m of SOVEREIGN_AI_MODULES) {
      expect(m.quiz?.questions?.length).toBeGreaterThan(0);
      for (const q of m.quiz.questions) {
        expect(Array.isArray(q.options)).toBe(true);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
    }
  });
});

describe('age-adaptive content (teen + senior on every module)', () => {
  it('EVERY module carries teen + senior level text (one curriculum, age-right)', () => {
    for (const m of SOVEREIGN_AI_MODULES) {
      expect(typeof m.levels?.teen).toBe('string');
      expect(m.levels.teen.length).toBeGreaterThan(40);
      expect(typeof m.levels?.senior).toBe('string');
      expect(m.levels.senior.length).toBeGreaterThan(60);
    }
  });
  it('a teen reads the teen text; a young band gets a short, multi-segment plan; an adult gets the base lesson', () => {
    const m = SOVEREIGN_AI_MODULES[2]; // the model-tier-landscape week
    const teenText = resolveForAge(m, 'teen').text;
    expect(teenText).toBe(m.levels.teen);
    // The child band (45-word segments) falls back to the teen text (no child level)
    // and chunks it into a short, multi-segment paced plan.
    const childPlan = lessonPlanForAge(m, 'child');
    expect(childPlan.totalSegments).toBeGreaterThan(1);
    const adult = lessonPlanForAge(m, 'adult');
    expect(adult.totalSegments).toBeGreaterThanOrEqual(1);               // the base lesson, now chunked into readable sections (DR-0076: every word kept)
  });
});

describe('verified technical substance (DR-0076 — honest, no fabrication)', () => {
  it('the thesis week names resilience + sovereignty and the "we don’t sell data" promise', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov1-generator-in-the-garage');
    const text = (m.lesson + m.levels.senior).toLowerCase();
    expect(text).toMatch(/resilien/);
    expect(text).toMatch(/sovereign/);
    expect(text).toMatch(/don.t sell|never sell|not.*sell/);
  });
  it('the size week teaches quantization and the ~48GB VRAM / 70B fact', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov2-what-a-model-costs-to-run');
    expect((m.lesson + m.levels.senior).toLowerCase()).toMatch(/quantiz/);
    expect(m.lesson + m.levels.senior).toMatch(/48 ?GB/);
    expect(m.lesson + m.levels.senior).toMatch(/70B|70 ?B/);
  });
  it('the tier week names the three tiers, the CPU-only NAS, and verified real models', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov3-model-tier-landscape');
    const blob = m.lesson + m.levels.senior + JSON.stringify(m.facilitator);
    expect(blob).toMatch(/AI Forge|Forge/);
    expect(blob).toMatch(/Synology|CPU/);
    expect(blob.toLowerCase()).toMatch(/deep-reasoning|deep reasoning/);
    // VERIFIED model names (web-confirmed mid-2026 against the Ollama library)
    expect(blob).toMatch(/Qwen2\.5/);
    expect(blob).toMatch(/Gemma 3/);
    expect(blob).toMatch(/DeepSeek-R1/);
    // honest "names move fast — verify the live tag" discipline
    expect(blob.toLowerCase()).toMatch(/ollama list|ollama\.com\/library|move fast|current as of|current-as-of/);
  });
  it('the ceiling week is HONEST that small CPU models are slow + weaker on long complex personas', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov4-honest-ceiling');
    const text = (m.lesson + m.levels.senior).toLowerCase();
    expect(text).toMatch(/slow|latenc/);
    expect(text).toMatch(/persona|multi-step|reasoning/);
    expect(text).toMatch(/ceiling/);
  });
  it('the GPU/AI Forge tier is honest that the farm is planned/unbought today', () => {
    const blob = SOVEREIGN_AI_MODULES.map((m) => m.lesson + m.levels.senior).join(' ').toLowerCase();
    expect(blob).toMatch(/planned|not yet bought|unbought/);
    expect(blob).toMatch(/4070/); // the church 4070s are the only real GPUs today
  });
  it('the routing week names Ollama, the Cage/brakes, RAG, and the local-only sovereignty line', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov5-how-skos-runs-it');
    const blob = (m.lesson + m.levels.senior + JSON.stringify(m.facilitator)).toLowerCase();
    expect(blob).toMatch(/ollama/);
    expect(blob).toMatch(/cage/);
    expect(blob).toMatch(/three brakes|kill-switch|budget/);
    expect(blob).toMatch(/rag|retriev/);
    expect(blob).toMatch(/local-only/);
  });
  it('the trade-offs week is honest that vendors win on multimodal/video + long context', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov6-vendor-vs-local-tradeoffs');
    const text = (m.lesson + m.levels.senior).toLowerCase();
    expect(text).toMatch(/multimodal|video/);
    expect(text).toMatch(/long.?context|very-long/);
  });
  it('the strategy week names all FIVE local-A.I. opportunities', () => {
    const m = SOVEREIGN_AI_MODULES.find((x) => x.id === 'sov7-five-opportunities');
    const text = (m.lesson + m.levels.senior + JSON.stringify(m.facilitator)).toLowerCase();
    expect(text).toMatch(/regulated/);
    expect(text).toMatch(/data-never-leaves|never leaves/);
    expect(text).toMatch(/air-gapped/);
    expect(text).toMatch(/zero-internet|no internet/);
    expect(text).toMatch(/resilience-as-a-service/);
  });
});

describe('no fabrication of the "provider banned a model" scenario (DR-0076)', () => {
  it('never asserts a vendor ban as a real event — if "ban" appears it is framed as illustrative', () => {
    for (const m of SOVEREIGN_AI_MODULES) {
      const blob = `${m.lesson} ${m.levels.teen} ${m.levels.senior} ${m.bigIdea} ${JSON.stringify(m.facilitator)}`;
      // The source video's "Anthropic Fable-5 banned" must never appear as fact.
      expect(blob).not.toMatch(/Fable-?5/i);
      const banMatches = blob.match(/\bban(?:ned|s)?\b/gi) || [];
      if (banMatches.length) {
        // any ban mention must co-occur with an illustrative framing word
        expect(blob.toLowerCase()).toMatch(/imagine|scenario|suppose|illustrat|what if|could/);
      }
    }
  });
});

describe('shared machinery (computed timeline, progress, export, cohort, tutor)', () => {
  it('the timeline is COMPUTED (not painted) from the cohort start', () => {
    const sched = buildSovereignAiSchedule('2026-08-01');
    expect(sched).toHaveLength(SOVEREIGN_AI_MODULES.length);
    expect(sched[0].week).toBe(1);
    expect(sched[0].date instanceof Date).toBe(true);
    expect(sched[1].date.getTime() - sched[0].date.getTime()).toBe(7 * 86400000);
  });
  it('progress is counted from the real record', () => {
    const r = sovereignAiProgressSummary({ 'sov1-generator-in-the-garage': true, 'sov2-what-a-model-costs-to-run': true });
    expect(r.total).toBe(SOVEREIGN_AI_MODULES.length);
    expect(r.done).toBe(2);
    expect(r.pct).toBe(Math.round((2 / SOVEREIGN_AI_MODULES.length) * 100)); // derived (DR-0677); 7 at 29 and 30 weeks
  });
  it('the cohort starts PROPOSED (not confirmed) until Darrell locks it', () => {
    expect(SOVEREIGN_AI_CONFIRMED_COHORT.confirmed).toBe(false);
    expect(resolveSovereignAiCohort(null).confirmed).toBe(false);
    expect(resolveSovereignAiCohort(null).startDate).toBe(SOVEREIGN_AI_PROPOSED_COHORT_START);
    expect(resolveSovereignAiCohort({ confirmed: true }).confirmed).toBe(true);
  });
  it('the markdown export carries the title, the tagline, and a real week', () => {
    const md = exportSovereignAiCurriculumMarkdown('2026-08-01');
    expect(md).toContain('# Sovereign A.I.: Why We Build Local');
    expect(md).toContain(SOVEREIGN_AI_MODULES[0].title);
    expect(md.toLowerCase()).toContain('generator in the garage');
  });
  it('the tutor prompt is sovereign-A.I.-flavored, age-aware, and keeps the verify discipline', () => {
    const sys = tutorSystemPrompt(SOVEREIGN_AI_MODULES[0], SOVEREIGN_AI_TUTOR_META);
    expect(sys).toContain('Sovereign A.I.');
    expect(sys.toLowerCase()).toContain('test');   // verify discipline held
    expect(sys).toContain(SOVEREIGN_AI_MODULES[0].title);
  });
  it('has distinct interest + helper tags so the Governor roster separates sign-ups', () => {
    expect(SOVEREIGN_AI_INTEREST_TAG).toMatch(/Sovereign A\.I\./);
    expect(SOVEREIGN_AI_HELPER_TAG).toMatch(/Sovereign A\.I\./);
    expect(SOVEREIGN_AI_INTEREST_TAG).not.toBe(SOVEREIGN_AI_HELPER_TAG);
  });
});
