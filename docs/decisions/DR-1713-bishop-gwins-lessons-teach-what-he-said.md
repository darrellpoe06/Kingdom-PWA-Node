# DR-1713: Bishop Gwin's lessons teach what HE said, with his portrait

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B (lesson content naming the house's bishop in his own words; additive covers in preview)
**Type:** word
**Area:** `app/src/lib/bishop-gwin-lessons.js` (new: the registry, the portrait figure, the quote matcher), `app/src/__tests__/bishop-gwin-lessons-quote-him.test.js` (new gate), `app/src/lib/living-lessons-rebuilt/` (new: L14, L124, L202 rebuilt, imported by `living-lessons-class.js` in place), `app/src/lib/living-lessons/ll325-god-is-able.js` (rebuilt), `app/src/lib/living-lessons/ll352…ll361` (new), their tests, `app/src/lib/lesson-figures.js` (registry), `app/public/lesson-figures/bishop-gwin/`, `app/public/learn-thumbs/living-lessons/<his lesson ids>/`, `presentation-records.json`, `lesson-title-answers/living-lessons.json`, `bible-study-session-names-bishop-gwin.test.js`, `infra/nas-loops/bg-message-lessons.json`, `docs/99-session-notes/sources/bishop-gwin/` (the house's transcripts of the 24 recordings quoted)
**Sent in by:** Darrell, 2026-11-30: *"What about BG's lessons?!!!"* / *"BG is our main leader... for our institution so we need pictures of him too"* / *"Show me BG's lessons with his pictures when built!!!!"*. Then, the same night, through the parent session: *"I don't need the timestamps inside the lessons... I don't want to know some of the fluffy things... just need the quality of the lessons"*, refined: a short plain mention of which message a line came from is fine; no paragraphs about our process; keep his background, context and history in full.
**Narrative:** `docs/99-session-notes/2026-12-01-bishop-gwins-lessons.md` (the export), `docs/99-session-notes/2026-12-01-bishop-gwin-messages-catalog.md` (all 251 messages and their lesson status)
**Pairs with:** DR-0076 (verification), DR-0098 (teach the Word, do not debate it), DR-0210 (Yahweh in our voice; never inside a quotation), DR-0331 (render Darrell for meaning; quoted Scripture verbatim), DR-0711 / DR-0712 / DR-0719 / DR-0727 (L202, who spoke, naming BG), DR-1287 / DR-1296 (lesson figures), DR-1433 / DR-1543 (his messages become lessons from the NAS), DR-1556 (L325), DR-1712 (the recorded-moment standard, PR #2978)

## Context

The leaders' inventory of 2026-11-26 found his four lessons retold his messages in our words. L124 said outright that "the message itself is not reproduced"; L14, L202 and L325 carried none of his sentences. The house holds 251 archive rows for him and the words of 200 of his services.

## What was measured

- `choir_sermons` ⋈ `video_transcripts` (SELECT only, 2026-12-01): 251 rows with him as recorded speaker, 214 with a recording, 200 with words held (2,130,431 words). The words are whole-service **YouTube machine captions** (`source` youtube-asr), not Whisper as the request remembered, and **none** carries a timeline (`segments` empty for all 200; DR-1712 is refilling them on the NAS). Other people speak in every file (prayer leaders, readers, members in the Wednesday class, Pastor McCrae).
- So a quote cannot be pinned to a second today, and the machine's speaker mark (">>") also fires on every "Amen". Darrell's later word settled the first: no timestamps on the page; the moment is optional data (DR-1712, refined). The second needed a reader, not a regex (below).
- The 25 November 2026 message already has a lesson in flight: L350 (PR #2971, from his written outline of the same message).

## Decision

1. **Each of his lessons quotes him.** Fourteen lessons are listed in `bishop-gwin-lessons.js` with the recordings they quote: L14, L124, L202 and L325 rebuilt in place (ids, numbers and dates kept), and ten new, L352 to L361. Each exports `HIS_LINES`, every line of his it prints inside ‘ ’. The gate holds every line to the house's own transcript of one of its recordings (letters and digits, in order, unbroken; punctuation and capitals ours), requires at least eight of his lines and six in the adult lesson, each recording named in `sources` by its link, and the portrait as the lesson's figure. ASCII double quotes stay Scripture-only (each with its reference, KJV verbatim). His lines keep his "God"; our voice says Yahweh (`voiceAllowFor`).
2. **His argument in his order, then weighed by the Word.** Each adult lesson: who is speaking and the service, his points in his order with his lines, THE WORD WEIGHS IT (Scripture explaining Scripture; where a phrase of his goes beyond the text, the lesson stays gently with what the Word says, never staging a debate), what to do this week, and talk-together; plus four bands, two parables and ten questions under the shared gate.
3. **Who said it is checked by readers who did not write it** (DR-1712 §5). Three independent reviews read every quoted line in context. They removed or re-credited what was not certainly his: a member's "pray it, don't say it" (L360, now credited to Brother Jacob), two class-discussion lines (L355), a line the room disowned (L124), a line from the call to give whose speaker is not certain (L352), Sister Early's word (L357), one sentence he said in another service (L358), and two framings that put his words in another's mouth or the reverse (L325, L354).
4. **His portrait.** The church's own photograph (attached 2026-11-12 for the Love Corner) is copied byte for byte to `/lesson-figures/bishop-gwin/` and registered as the figure of all fourteen lessons. The shelf cover is the 1200px portrait at full height on the right of a 16:9 canvas, the open left side continuing the photograph's own gray backdrop for the headline; the build asserts the portrait's pixels are unchanged. Each record carries its own copy under `learn-thumbs/living-lessons/<id>/` (the Learn cover contract; status `review`, preview-only as every record is); the generated covers L14, L124, L202 and L325 carried before are replaced in the repo (their paid originals stay in the NAS masters, DR-1360).
5. **One message, one lesson.** The 25 November lesson (his preached lines on his own four written points) is parked at `docs/99-session-notes/sources/bishop-gwin-pending-l350/` and replaces L350's text under L350's id when #2971 merges. re-review: 2026-12-08.
6. **No process paragraphs.** Per Darrell's 2026-11-30 word, L202 no longer closes each reading with "HOW THIS LESSON CAME TO YOU" (DR-0727's closing clause). Everything else DR-0727 and DR-0711 require stays: Evangelist Mary E. Gwin's service by Darrell's own account, credited to him, and DP's words credited to DP.
7. **The weekly-study finder reads the rebuilt files**, and a lesson in this registry counts as positive evidence that Bishop Gwin taught it (every line it gives him stands in his recorded words).
8. **The NAS loop will not build these twice:** their 22 recordings are in `bg-message-lessons.json` `done`.

## Impact

A reader of any of his lessons hears his own sentences, in his order, in context, and sees his face. The bishop of the house is taught as he taught.

## Verification

- `bishop-gwin-lessons-quote-him.test.js`: 14 lessons x 5 checks, plus the portrait byte-equality and PROVEN TO CATCH (one changed word, a line of ours, an unquoted line, a short list, an adult lesson without him: each named).
- Each lesson's own shared gate (`livingLessonGate`): spine in every band, every quotation verbatim, our voice, talk-together in every band, band ladder and shares, two parables, ten questions. The reader-length ceiling (3,500 adult / 2,000 child), process-language, quoted-verse, lesson-figures and title-answer gates. The full suite result is recorded in the PR.
- Unchecked, named: the spellings of founders' names in L354 and of members named in the Wednesday classes, as the machine heard them (rendered generally where the transcript contradicts itself); his figures that the lessons carry as his (the Labor Day date, local reading proficiency, the loan program) where the lesson keeps them; the Sunday dates of two undated recordings, read from their own announcements (L325: 2026-11-15; L202: 2026-09-27). re-review: 2026-12-15.
