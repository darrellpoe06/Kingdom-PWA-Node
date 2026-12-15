// =============================================================================
// The author's lessons are exactly as they were before the Learn redesign
// =============================================================================
// Phase 1 of the Learn presentation redesign. The committed baseline
// (lib/learn-presentation/learn-integrity-baseline.json) was measured from the
// mounted catalog at commit cd21ca0 (2026-11-24): 13 departments, 51 courses,
// 994 lessons, 4,258 age readings. Every lesson's exact title, whole raw
// content, position, course, department and every age version is hashed.
//
// This test fails the build if ANY of those changes. New lessons pass (the
// author keeps writing); they are listed, not failed.
//
// When the AUTHOR deliberately edits a lesson, re-measure on purpose:
//   LEARN_BASELINE_WRITE=1 npx vitest run src/__tests__/learn-integrity-baseline.test.js
// and commit the new baseline in its own commit that names the lesson changed.
// That moves ONLY the edited lesson's lines (DR-1889). A NEW lesson needs no
// re-measure at all: it passes as "added", and the one writer on main
// (.github/workflows/learn-baseline-catch-up.yml, LEARN_BASELINE_WRITE=new)
// takes it into the baseline. LEARN_BASELINE_WRITE=all is a whole re-measure,
// for a deliberate removal or move. Never re-measure on a new lesson's branch:
// that is what made every two lesson branches meet in this file.
// The redesign itself must never need a re-baseline.
//
// A re-measure moves HASHES only. The anchor — counts + measuredAt — is the
// Phase 1 measurement and is never re-measured: the last test in this file pins
// it, and the catalog is only ever allowed to grow past it. The write path below
// carries the anchor forward for that reason; written as a plain re-measure of
// `now` it wrote today's counts and broke its own pin, so following the line
// above left the build red (found 2026-12-07 re-measuring two edited lessons).
// =============================================================================
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { learnInventory, snapshotInventory, compareSnapshots, remeasure } from '../lib/learn-presentation/integrity.js';

const sha = (s) => createHash('sha256').update(String(s), 'utf8').digest('hex');
const BASELINE = join(process.cwd(), 'src/lib/learn-presentation/learn-integrity-baseline.json');

const now = snapshotInventory(learnInventory(), sha);

describe('Learn content integrity baseline', () => {
  const WRITE = { 1: 'edits', new: 'new', all: 'all' }[process.env.LEARN_BASELINE_WRITE];
  if (process.env.LEARN_BASELINE_WRITE && !WRITE)
    throw new Error('LEARN_BASELINE_WRITE is 1 (an edited lesson), new (the writer on main) or all (a whole re-measure)');
  if (WRITE) {
    it(`writes the baseline (${WRITE}), carrying the pinned anchor forward (explicit re-measure only)`, () => {
      const prior = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null;
      const anchor = prior ? { measuredAt: prior.measuredAt, counts: prior.counts } : null;
      writeFileSync(BASELINE, `${JSON.stringify(remeasure(prior, now, WRITE), null, 1)}\n`);
      const written = JSON.parse(readFileSync(BASELINE, 'utf8'));
      if (anchor) {
        expect(written.counts).toEqual(anchor.counts);
        expect(written.measuredAt).toBe(anchor.measuredAt);
      }
    });
    return;
  }

  const base = JSON.parse(readFileSync(BASELINE, 'utf8'));
  const diff = compareSnapshots(base, now);

  it('no lesson was removed', () => expect(diff.removed).toEqual([]));
  it('no original title changed by a single character', () => expect(diff.retitled).toEqual([]));
  it('no lesson content changed', () => expect(diff.rewritten).toEqual([]));
  it('no lesson moved course or department, or changed order within its course', () => expect(diff.moved).toEqual([]));
  it('no age version was lost or altered', () => {
    expect(diff.versionsLost).toEqual([]);
    expect(diff.versionsChanged).toEqual([]);
  });
  it('no course was removed or re-departmented', () => {
    expect(diff.coursesRemoved).toEqual([]);
    expect(diff.coursesRedepartmented).toEqual([]);
  });
  it('the catalog is never smaller than the baseline', () => {
    expect(now.counts.departments).toBeGreaterThanOrEqual(base.counts.departments);
    expect(now.counts.courses).toBeGreaterThanOrEqual(base.counts.courses);
    expect(now.counts.lessons).toBeGreaterThanOrEqual(base.counts.lessons);
    expect(now.counts.readings).toBeGreaterThanOrEqual(base.counts.readings);
  });
  // 4,258 readings at Phase 1; +2 each as an Eternal pattern becomes a full lesson
  // with child and youth versions it never had (Darrell 2026-11-26): joy-three-days,
  // genesis-holds-the-whole-plan, spirit-formed-and-returns, eyes-opened-by-prayer, the-door, one-mediator, spirit-bears-witness-with,
  // whole-spirit-soul-body, el-elyon-possessor, el-shaddai-almighty,
  // i-am-that-i-am, babel-make-us-a-name, nations-divided-portion,
  // borrowed-crown, they-that-make-them, inscription-that-asked-eternity,
  // before-abraham-i-am, name-that-saves, all-power-is-his,
  // without-me-nothing, triumph-already-public, will-worship-frees-no-one,
  // jesus-i-know-who-are-ye, presence-is-the-liberty, submit-then-resist,
  // not-bondage-again, obedience-blessing (#2905), credit-vs-worship,
  // yahweh-gets-both, glory-refused-or-taken, keep-yourself-by-the-word,
  // knowledge-and-sin, conviction-vs-condemnation, mind-of-christ-in-the-hidden-part,
  // word-is-4d-fact, justice-rationed-at-the-gate, remedy-that-arrives-on-a-calendar,
  // fruit-no-law, god-not-colorblind, own-your-faith, made-in-his-image,
  // thief-targets-identity, testing-not-temptation, pray-for-protection,
  // see-father-in-son, he-already-knew, strengthen-your-brethren,
  // all-things-work-together, admit-wrong-to-grow, god-beyond-dimension,
  // two-courts, judgment-committed-to-son, hear-believe-no-condemnation,
  // word-judges-last-day, appointed-day-ordained-judge, judgment-seat-of-christ,
  // vacate-the-seat, saints-judge-with-him, judge-comes-with-reward,
  // peace-peace, call-evil-good, suppress-the-truth, word-of-testimony,
  // word-written-on-the-heart, sheep-and-goats, wheat-and-tares,
  // not-my-will-but-thine, friendship-world-enmity, handling-word-deceitfully,
  // spirits-seek-a-body, angels-left-their-estate, sons-of-god-and-giants,
  // only-he-knows-the-heart, enemy-injects-thoughts, appointed-then-judgment,
  // god-of-this-world, money-cannot-redeem, wages-and-gift, breath-in-his-hand,
  // past-finding-out, first-and-last, end-from-beginning, foreknew-betrayer,
  // provider-prepared, no-guile-figtree, told-before-he-came, appointment-kept,
  // searched-and-known, known-before-formed, clearly-seen-without-excuse,
  // word-framed-worlds, nothing-unclean, door-sup, overcome-throne,
  // faithful-crown, assembling, sow-bountifully, tested-soul,
  // filled-righteousness, feed-sheep, closet, sheep-voice, confess-cleanse,
  // humble-exalt, vengeance-his, seated-heavenly, good-fight-exercise, more-than-conquerors, quickened, resist-flee, church-born-fire, higher-priority, renew-mind, truth-love, confess-believe, kenosis, die-daily, stand-on-word, believe-life, abide-fruit, grain-wheat, lose-find, rock-house, measure-measured, ask-seek-knock, forgive-forgiven, seek-first, door-christ, word-void, no-weapon, return-return, tithe-windows, potter-shepherd, furnace, give-heart, secret-place, throne-established, honour-kings, break-generational, inside-love, father-fatherless, train-child, soft-answer, wait-renew, pride-fall, meek-inherit, delight-desires, shapen-iniquity, blessed-tree, trust-paths, taste-and-see, humble-heal, joy-untakeable, house-serve, passover-blood, choose-life.
  // Course lessons brought to full (every-course-lesson-is-a-lesson): ai/wk1-what-is-ai, ai/wk2-good-questions, ai/wk3-the-test, ai/wk4-ai-for-school, ai/wk5-ai-that-serves, ai/wk6-build-something, ai/wk7-guard-heart-time, ai/wk8-teach-next, broadcast/bc1-the-whole-chain, broadcast/bc2-camera-and-image, broadcast/bc3-light, broadcast/bc4-obs-switching, broadcast/bc5-cpu-gpu-cuda, broadcast/bc6-bandwidth-network, broadcast/bc7-llms-for-broadcast, broadcast/bc8-pov-sops, broadcast/bc9-excellence-as-worship, infrastructure/inf1-what-is-sovereign, infrastructure/inf2-the-nas, infrastructure/inf3-storage-raid, infrastructure/inf4-network-gateway, infrastructure/inf5-remote-access, infrastructure/inf6-local-ai, infrastructure/inf7-gpu-vram-farm, infrastructure/inf8-church-stack, infrastructure/inf9-keeping-it-alive, infrastructure/inf10-build-right-raise-builders, sovereign-ai/sov1-generator-in-the-garage, sovereign-ai/sov2-what-a-model-costs-to-run, sovereign-ai/sov3-model-tier-landscape, sovereign-ai/sov4-honest-ceiling, sovereign-ai/sov5-how-skos-runs-it, sovereign-ai/sov6-vendor-vs-local-tradeoffs, sovereign-ai/sov7-five-opportunities, sovereign-ai/sov8-build-sovereign-hand-it-on, who-he-is/whohe4-the-kings-and-the-psalms, who-he-is/whohe6-he-comes-in-the-flesh, who-he-is/whohe7-his-ministry-every-scene, who-he-is/whohe8-the-cross, who-he-is/whohe9-he-is-risen-and-he-goes-up, who-he-is/whohe10-his-witnesses-in-acts, who-he-is/whohe11-the-letters-who-he-is-to-the-churches, who-he-is/whohe12-the-revelation-of-jesus-christ, who-he-is/whohe13-he-comes-again, who-he-is/whohe14-for-ever, ai-legal-blueprint/aib1-the-one-rule, ai-legal-blueprint/aib2-do-not-share-list.
  it('the baseline is the measured Phase 1 catalog (13 / 51 / 994 / 4,588)', () => {
    expect(base.counts).toEqual({ departments: 13, courses: 51, lessons: 994, readings: 4588 });
  });
});
