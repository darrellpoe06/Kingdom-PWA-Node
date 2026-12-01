# DR-1765: A quote from a recording is heard twice

- **Date:** 2026-12-01
- **Status:** Accepted
- **Tier:** A (a dispatch-only workflow, a script and a test; no app surface, no schema, no spend)
- **Type:** lane
- **Area:** `.github/workflows/recording-witness.yml`, `scripts/recording-witness.py`, `scripts/check-recorded-quote.mjs`, `app/src/__tests__/a-recorded-quote-is-heard-twice.test.js`
- **Pairs with:** DR-1712 (a quote is an exact span checked before it ships), DR-0076 §2, §3 and §7 (a gate, proven to catch, and independent verification), DR-0108 (review our ways), DR-1159 (the order of roads)

## Context

Darrell, 2026-12-01, while two Dr. Myles Munroe sermons were being prepared as Prophetic Voices lessons: "We want verified info." Then: "Do we have to do this every time.... can we anticipate what and where we need data from perpetually?" And: "Are we building a faulty process or a great one based on our DRs and current experiences?"

## What was measured

On 2026-12-01:

- YouTube refuses the cloud sandbox ("Sign in to confirm you're not a bot"), as `source-transcript-nas.yml` already records.
- archive.org holds three Munroe Global sermon recordings with English captions. Their "English" and "English_ASR" files are byte-identical: one machine's hearing, not two.
- The recordings themselves sit on archive.org storage hosts the sandbox's network does not allow. Darrell declined adding them.
- The runner road into the NAS has been down since 2026-11-30 (DR-1712, "The road, measured").
- The plan at that moment was to quote the captions with a note saying they had not been checked against the audio. That would have shipped a man's words on one machine's hearing. It is the faulty version, and it was stopped before anything was written.

## Decision

1. **A quote from a recording is heard twice.** A line goes inside quotation marks in a lesson only when it is a contiguous span of every hearing: the captions AND a second transcript made from the audio itself. A span any hearing lacks is told as summary, never quoted (DR-1712 §1).
2. **The second hearing is a runner.** `recording-witness.yml` downloads one public archive.org recording, transcribes it with faster-whisper (the same pinned version the voice-clarity witness uses), and keeps the timed transcript as an artifact for 30 days. No NAS, no tailnet, no new sandbox host, no secret, no spend.
3. **The comparison is a gate, not a reading.** `scripts/check-recorded-quote.mjs` takes a lesson's quoted lines and two or more hearings and exits 1 naming each line any hearing lacks. It ignores only what a hearing cannot carry: case, punctuation, the `[music]` / `[0:12]` / `>>` marks, and the spelling of names a machine mishears (Munroe, Myles, Bain). It never ignores a word.
4. **The standing source ladder for a voice lesson,** so no session has to ask again:
   - A printed book or article, read through a publisher's or library's preview or a scan, quoted with its page: usable without asking (the standard every Prophetic Voices book lesson already follows).
   - A recording: usable without asking, through the two hearings above. No hearing beyond the captions, no quote.
   - A recording with no public copy a runner can reach: summary only, until one exists.
   - Anything that spends money (covers, paid transcription) stays Darrell's call.

## Honest limit

Both hearings are machines. Two different engines agreeing on the same words is strong evidence that the words were said. It is not a person listening, and a lesson's sources say which recording its lines come from, so anyone can listen.

## Brakes (CLAUDE.md)

- **Budget:** one recording per run and a 90-minute cap.
- **Lock:** one run at a time (concurrency group `recording-witness`). A third dispatch would replace a pending one (LESSONS-LEARNED P64), so recordings are dispatched one at a time and each run is confirmed before the next.
- **Stop:** dispatch-only. Nothing runs unasked.
- Read-only: `permissions: contents: read`, and it writes nothing but its own artifact.

## Verification

- `a-recorded-quote-is-heard-twice.test.js`: 8 pass. Proven to catch: with the rule weakened to "any one hearing is enough", 2 fail ("refuses a line only one hearing holds", "refuses a quote checked against one hearing alone"). A planted one-word misquote fails both hearings.
- `recording-witness.py --selftest`: OK (file choice, timestamps, identifier refusal).
- `workflow-register --check`: OK, 110 workflows, 23,812 lines (ceiling raised by the measured +38, with this record's reason).
- The real proof follows this merge: the two Munroe recordings are dispatched one at a time, and the Family and Success lessons quote only lines the gate passes.

## Impact

A preacher's words in a lesson are his, checked twice, and no session needs to ask how to get them. The Munroe Family and Success lessons are built on this lane once the two hearings are in.

re-review: 2026-12-15, after the first two recordings have been heard: compare the agreement rate between captions and the second hearing, and say whether the default model (small.en) is enough.
