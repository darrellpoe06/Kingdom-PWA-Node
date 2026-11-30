# DR-1712: Every recorded quote carries its moment, and every transcript keeps its timeline

- **Date:** 2026-11-30
- **Status:** Decided (declared by Darrell)
- **Grounds:** Darrell, 2026-11-30, while Bishop Gwin's lessons were being rebuilt from his recorded messages, verbatim: *"We need to have a quality standards??!!!!!!!! Why no timestamps?"*; *"So in the future we ashamed a better outcome and way... make sense?"*; *"Make sure it works... tested... etc..."*; *"Do whatever works for BG... obviously..."*; *"Make sure we have flawless critiques... make sense?"*; *"Keep all timelines so we can always sync up etc..."*; *"Make sure these things don't undermine our workflows... make sense?!!! Testing is important..."*
- **Pairs with:** DR-0076 (verification), DR-1045 (captions keep their timings, migration 0295), DR-1353 (a batch is one run), DR-0248 (deterministic brakes), DR-0711 (who spoke).

## Context

A lesson built from a preacher's recorded message teaches what HE said. A reader can only trust a quote they can check, and a quote from a recording is checked by hearing it. Bishop Gwin's existing lessons (L14, L124, L202, L325) retell his messages in our words and quote him little or not at all; none gives a time or a link that opens where he said it.

## What was measured

- `video_transcripts` (hosted copy): 887 rows, **0** with `segments` (the timings column added by DR-1045 / 0295). Of Bishop Gwin's 212 transcribed messages, **0** carry a timeline. The newest caption fetch recorded there is 2026-09-14.
- `infra/nas-sme-pipeline/youtube-captions.py` (the `source-transcript-nas.yml` road, the one that works from the NAS's residential IP) joined each caption track into one string and **discarded the times**. `scripts/captions-json-to-text.mjs` said so in its own header: "NO TIMESTAMPS on this route".
- `load-transcripts.py` (the NAS transcript trickle) has written timings since DR-1045, but it counted any row with words as finished, so the hundreds of rows fetched before then could **never** get their timeline.
- `source-transcript-nas.yml` declared a `more_video_ids` batch input (DR-1353) that no step read.
- Of the lessons on main, **0** cite a recording with a time; the only recording-shaped sources were Dr. Price's book scans (pages, not times).

## Impact

A reader hearing Bishop Gwin (or Pastor Darby, Dr. Munroe, Malcolm X) quoted in a lesson can tap the line and hear him say it, at the second it was said, in its full context. Every transcript the church's channel carries keeps its full timeline, so any lesson, reader or player can follow along with the recording. A quote that cannot be found does not ship.

## Decision

1. **The standard.** A lesson that quotes a person from a recording cites, for each source, the recording, the time of the quoted lines written `at m:ss` (or `at h:mm:ss`), and a link that opens at that time (`youtu.be/<id>?t=<seconds>`; archive.org `?start=<seconds>`). The quote is copied from the timed captions; a span the machine misheard is summarized, never quoted. Enforced by `app/src/lib/recorded-moments.js` and its gate.
2. **Every transcript keeps its timeline.** `youtube-captions.py` keeps the caption track's timings in the same `[[start_seconds, text], ...]` shape `load-transcripts.py` writes. `load-transcripts.py` treats a row with words but no timeline as owed: it refills timelines AFTER every video owed its words, inside the same `--max` budget. A refill only ever ADDS the timeline: an empty, withdrawn or blocked answer writes nothing, so stored words are never traded for an empty row. A refill refused by an IP block still counts toward the all-blocked backoff. A database without the column reads every row as timed (nothing is owed where nothing can be filled).
3. **The road that works.** `source-transcript-nas.yml` runs the fetcher from the commit being dispatched (copied to a temp file on the NAS, removed after), so a fix works on its first run, and honours `more_video_ids` (at most 10 ids per run: the budget brake). Each batch id gets its own readable `transcript-<id>.txt`, printed `[m:ss] text`.
4. **Critique before shipping.** A lesson built from a recording is reviewed by a reader that did not write it: every quote checked word for word against the timed captions, every link opened at its stated second, every verse against the KJV corpus, and his meaning held in its context and weighed by the Word. The critique ships with the export.

## Verification

- `infra/nas-sme-pipeline/test_load_transcripts.py`: 44 tests green on Python 3.11 AND 3.8.20 (the NAS's), including end-to-end runs of `main()` with fakes for the network. Proven to catch by planting three faults, each caught: a refill that writes on failure (`test_a_refill_never_erases_stored_words`), refills ahead of new words (`test_words_first_then_timelines`), a blocked refill that skips the backoff (`test_a_blocked_refill_trips_the_backoff`).
- `nas-captions-render-and-say-what-is-missing.test.js`: 15 green; the timed render keeps every word in order, prints `h:mm:ss` past the hour, and an old untimed file still says it has no times.
- `scripts/nas-python38-guard.py` on 3.8.20: 144 files, 0 findings. `source-adapter-guard.mjs`: PASS. The pinned workflow and pipeline tests (services-sync guard, provenance, lanes): 89 green.
- `recorded-quotes-carry-their-moment.test.js`: 7 green. Its first run on the real catalog CAUGHT two lessons quoting Dr. Price from a YouTube video with no time: `econ6-accountability-and-judgment` and `pv-munroe-how-a-kingdom-works` both quoted "Slavery could never have existed without the consent of the Church." The Price lessons built from his books (DR-1697) carry that sentence only as a summary of his case, never as his words. Both now quote his own line from Vol. 1, cited to the book: "That is the reason slavery could exist — because the Church gave its approval for slave owners to practice slavery and call themselves Christians." A link that only lets the reader hear a whole message, quoting nothing, needs no time (`pv-price`'s "hear him" link).
- **The road, measured 2026-11-30.** `church-video-witness.yml` run 46534123777 (dispatched to read the NAS rows for 2026-11-18) failed at "Tailnet join FAILED using the authkey credential": the runner road into the NAS is down, as DR-1360 foresaw. So the permanent road is the one the NAS starts itself: the transcript trickle (`load-transcripts.py` on the services-sync clock). With this change on main, the NAS mirror runs the new loader and refills every missing timeline on its own clock within its existing brakes (8 per fire, about 8 fires a day, IP-block backoff intact), newest first. The `source-transcript-nas.yml` changes take effect whenever its runner road is restored.
