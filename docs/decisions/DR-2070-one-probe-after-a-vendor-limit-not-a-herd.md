# DR-2070: One probe after a vendor limit, not a herd

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** B (NAS lesson builder, AI-class brakes; ships through the lane and takes effect when the builder restarts on the NAS)
**Type:** decision
**Area:** NAS lesson builder (`infra/nas-lesson-builder/lesson_builder.py`)
**Sent in by:** Darrell, 2026-12-19: "165 builds failed on your weekly limit... why would you wait until 165 failed instead of intuitive development based on those factors until we found the correct method?... Ways and documentation and DRs are to make sure we are doing that... what opportunities and constraints and fix it before we burn out."
**Pairs with:** DR-1202, DR-1710, DR-1819, DR-1829, DR-0248, DR-0108, DR-0075, DR-0076

## Context

Research lessons are written by the vendor's model on Darrell's plan. A weekly limit is one wall for every row. The house already had three answers to it: a per-row backoff (DR-1202, DR-1710), one pause for the whole house (DR-1829), and one probe per look once a failure was on record (DR-1819). The weekly limit was still hit again and again, and the question is why the safeguards that were written did not stop it, and why it took 165 failures to look.

## What was measured

Failed build attempts per day, counted from `build:failed@` tags on the lesson rows (agent_inbox, 2026-12-19):

| day | attempts | rows | hours active |
| --- | --- | --- | --- |
| 12-05 | 32 | 7 | 18 |
| 12-06 | 113 | 30 | 23 |
| 12-07 | 195 | 57 | 24 |
| 12-08 | 125 | 65 | 19 |
| 12-09, 12-10, 12-14, 12-15 | 65 each | 65 | **1** |

Two different failures. 12-05 to 12-08 was the limit hit around the clock, before the house pause (DR-1829) and the probe (DR-1819) existed on 12-08. That was fixed. The four days after were the other one: **65 rows each failed on the same weekly-limit error inside one hour**, on 12-14 within about two minutes, four of them in the same second. The safeguards were there and did not hold.

Cause, in `consider()` and `vendor_limit_hold()`: the hold reads the newest limit failure at or after the newest wake, and a wake (service start, the pause ending, a publish) is the moment there is none. So the first look after every wake had no cap and started every eligible row. "One probe" existed only after a failure had been written, and the herd arrived before it. The hold's memory was also 24 hours against a limit that lasts a week. Every test around it asserted the herd ("after a wake, all 3 rows start").

## Impact

A wall now costs one try, not sixty-five. Rows are not dropped or capped in number: they start on later looks as the probe ends, so "every waiting teaching is built" (Darrell, 2026-09-29) holds. The weekly limit is still spent only by work that gets through.

## Decision

1. `vendor_start_cap()`: within seven days of any vendor limit failure, the vendor's writer carries a ceiling of **one build in flight**, whatever a wake says. Nothing else starts while it runs. With no limit in a week there is **no ceiling**, so normal throughput is unchanged. A house writer that answers (a tower) is under none of it. It only ever starts fewer builds.
2. `LESSON_VENDOR_AFTER_LIMIT_CAP` (default 1) and `LESSON_VENDOR_LIMIT_WEEK_SECONDS` (default 7 days) set it.
3. The tests that asserted the herd are corrected, and three new ones pin the ceiling.

## Verification

`test_PROVEN_TO_CATCH_the_first_look_after_a_wake_is_one_probe_not_a_herd` starts 65 waiting rows with a limit on record and asserts exactly one build, and **fails (3 builds, not 1) when the ceiling is lifted**. Also `test_no_second_build_starts_while_the_probe_is_in_flight` and `test_with_no_limit_in_a_week_there_is_no_ceiling_and_a_house_writer_has_none`. The builder suite (370 tests across five files) passes.

## Opportunities and constraints, for the next pass (DR-0108, DR-0075)

- **The reset time is in the message and is not read.** The real text is "resets 3pm (America/Winnipeg)"; `limit_resets_at` parses only "resets Nov 23", so the house backs off by doubling instead of waiting for the named time. Parsing a clock time with a zone is the next measured gain. re-review: 2026-12-26.
- **A try that wrote a version still counts as a failure on a limit.** The failures read "(1 written)": the writer spent tokens, then the repair step met the wall. A cheap pre-flight that reads the limit before a write would save the first spend. It needs a vendor call that costs nothing, which is not yet measured. re-review: 2026-12-26.
- **Rewriting all age versions on every retry** ("all-at-once") spends the most per attempt; rewriting only the failed version is the larger saving and a larger change. Not built here.
- **The cause of a rare herd should be seen the day it happens.** `why_the_builds_failed.py` reports failures; a daily check that says "N rows failed on one limit in one hour" would have raised this on 12-09, not 12-19. Recommended as a census word, not built.
- **Constraint:** the ceiling takes effect when the builder service restarts on the NAS; this repo change does not restart it. re-review: 2026-12-20.
