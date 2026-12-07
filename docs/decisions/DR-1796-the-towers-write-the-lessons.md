# DR-1796: The towers write the lessons

**Date:** 2026-12-07
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own code; Claude stays the first writer; the standard, the gates and the brakes are unchanged)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_writer.py` (`OllamaTower`, `tower_writers`, `_with_fallback`, `house_ladder`), `infra/nas-lesson-builder/lesson_builder.py` (the writing round), `infra/nas-lesson-builder/test_lesson_builder.py` (`TheTowersWrite`)
**Sent in by:** Darrell, 2026-12-07: "Let the builder reach the towers so they write the lessons", then "Obviously!!!!!!!!!!!" and "This should have been done!!!!!!!!!!!!!!!!"
**Pairs with:** DR-1795 (house first, and the wait for a mender), DR-1710 (the house model as the fallback writer), DR-0012 (a live stream owns the cards), DR-0076

## Context

The house's lesson writer was the NAS's own Ollama. The NAS has no graphics card. The two towers each hold an RTX 4070, and the builder never asked them.

## What was measured

- `infra/nas-research/install.sh`: "2026-10-19, measured: the NAS's own CPU Ollama ... could not answer "Say OK." with [a 14B model] in 150 s". A lesson is thousands of words; the NAS model cannot write one inside the build's budget.
- The road already exists. `infra/nas-lesson-voice/lesson_voice_transcribe.py` reaches the LEFT tower's Whisper at `100.69.19.13`, and `infra/nas-research/install.sh` picks a tower's Ollama on port 11434 from four addresses, LEFT first.
- `infra/device-availability/pipeline-nodes.json`: LEFT (`tlcmediadpt`) is "THE designated AI worker"; RIGHT (`livestream-main-pc`) feeds the stream and is not expected always on.
- Not measured: whether each tower's Ollama answers the NAS today, and which models each holds today. This sandbox has no road to either.

## Decision

1. **Each tower is a lesson writer** (`ollama-tower`): `tower-left`, then `tower-right`. Each has two addresses, the tailnet IP and then the name, the same four the research lane uses.
2. **A tower is asked what it holds; no model is assumed and none is named in code.** It writes with the model the NAS names (`LESSON_TOWER_MODELS`, else the house LLM door's default) when the tower holds it, else the largest model it holds that is not an embedding or a code model.
3. **Claude stays first.** The towers are house writers: they write when Claude returns nothing, and first when a teaching asks for the house first (DR-1795).
4. **The house is asked one at a time, in order: LEFT tower, RIGHT tower, then the NAS's own model**, stopping at the first that returns a draft. One draft, so a house-written build is never several versions waiting for review, and the slow NAS model is asked only when no tower wrote.
5. **A live stream owns the cards (DR-0012).** While `infra/gpu-scheduler/state/STREAMING_HOLD` stands, no tower is asked. Every call sends `keep_alive: 0`, so the card is released when the reply ends.
6. **Room to write:** a tower is sent `num_ctx` 24576 and `num_predict` 16384. The NAS may set `LESSON_TOWER_NUM_CTX`, `LESSON_TOWER_NUM_PREDICT`, `LESSON_TOWER_LEFT`, `LESSON_TOWER_RIGHT`, and `LESSON_TOWERS=0` to leave the towers out.
7. A dark tower is skipped with its reason in the build report's `writers_tried`, so the NAS says for itself which tower answered.

## What is not covered

- The streaming hold is a file a person sets. The builder cannot see a stream that started without it. The RIGHT tower is therefore second, and asked only when the LEFT tower returned no draft. `re-review: 2026-12-14`: read the first reports and decide whether the RIGHT tower needs a stronger signal.
- A 24,576-token window beside a 14B model is tight on a 12 GB card. Not measured. The first tower-written report shows the time taken.

## Verification

- `test_lesson_builder`: 197 pass (190 before), 7 new in `TheTowersWrite`.
- Proven to catch: the default list ends tower-left, tower-right, the NAS model, all as house writers, with Claude first; a tower picks the largest general model it holds and never the embedding or code model; the second address is tried when the first is dark; a dark tower is skipped with its reason; the hold file stops the probe before the tower is asked; with Claude down and the LEFT tower dark the RIGHT tower writes, one lesson ships and the NAS model is not asked; house-first asks the LEFT tower and no one else.
- `ruff check infra`: 2364, the count before.
- **Not claimed:** no live run. No tower has written a lesson through the builder. The first build report that names `tower-left` or `tower-right` is the proof. `re-review: 2026-12-14`.
