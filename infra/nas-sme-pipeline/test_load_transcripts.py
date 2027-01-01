#!/usr/bin/env python3
# Proven-to-catch tests for load-transcripts.py's caption-grace classification.
# The bug this guards (Darrell 2026-07-06): a video uploaded hours ago has no
# auto-captions YET (YouTube takes a couple days to generate them), and the loader
# used to record that as a DURABLE no-caption verdict -> the fresh sermon would be
# skipped forever and never pick up its captions. The fix age-gates the verdict:
# a "no captions" result on a recent upload is transient (retry), only an OLD
# video's missing captions become a durable verdict. If within_caption_grace ever
# regresses (e.g. stops treating a day-old upload as recent), these fail.
#
# Pure functions only -- imported without youtube_transcript_api (which the loader
# imports lazily inside main()). Run: python3 -m unittest infra.nas-sme-pipeline...
# or, from this dir: python3 -m unittest test_load_transcripts
import calendar
import importlib.util
import os
import shutil
import tempfile
import time
import unittest

from datetime import date

_HERE = os.path.dirname(os.path.abspath(__file__))


def _load(modname, filename):
    spec = importlib.util.spec_from_file_location(modname, os.path.join(_HERE, filename))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)  # top-level imports are stdlib only (deps are lazy)
    return mod


lt = _load("load_transcripts", "load-transcripts.py")
ci = _load("transcript_backfill_ci", "transcript-backfill-ci.py")

NOW = calendar.timegm(time.strptime("2026-07-06", "%Y-%m-%d"))  # fixed clock (epoch)


class CaptionGraceTest(unittest.TestCase):
    def test_fresh_upload_is_within_grace(self):
        # The exact scenario: "Celebrate!" uploaded ~12h ago -> still processing.
        self.assertTrue(lt.within_caption_grace("2026-07-06", now_ms=NOW, grace_days=4))
        self.assertTrue(lt.within_caption_grace("2026-07-05", now_ms=NOW, grace_days=4))
        self.assertTrue(lt.within_caption_grace("2026-07-03", now_ms=NOW, grace_days=4))

    def test_old_upload_is_outside_grace(self):
        # Old enough that missing captions are a real verdict -> Whisper fallback.
        self.assertFalse(lt.within_caption_grace("2026-06-01", now_ms=NOW, grace_days=4))
        self.assertFalse(lt.within_caption_grace("2026-07-01", now_ms=NOW, grace_days=4))  # 5 days

    def test_boundary_is_exclusive(self):
        # Exactly grace_days old is NOT within grace (>= window -> verdict stands).
        self.assertFalse(lt.within_caption_grace("2026-07-02", now_ms=NOW, grace_days=4))

    def test_unknown_date_is_conservatively_durable(self):
        # No/garbage date -> treat as old so a genuinely caption-less video is not
        # retried forever.
        self.assertFalse(lt.within_caption_grace(None, now_ms=NOW))
        self.assertFalse(lt.within_caption_grace("", now_ms=NOW))
        self.assertFalse(lt.within_caption_grace("not-a-date", now_ms=NOW))

    def test_grace_window_is_configurable(self):
        # A wider window keeps a 5-day-old upload transient (long-video ASR lag).
        self.assertTrue(lt.within_caption_grace("2026-07-01", now_ms=NOW, grace_days=7))


class CiVariantCaptionGraceTest(unittest.TestCase):
    # transcript-backfill-ci.py mirrors load-transcripts.py; its date-based
    # within_caption_grace must classify the same way so both fetch paths agree.
    TODAY = date(2026, 7, 6)

    def test_fresh_upload_is_within_grace(self):
        self.assertTrue(ci.within_caption_grace("2026-07-06", today=self.TODAY, grace_days=4))
        self.assertTrue(ci.within_caption_grace(date(2026, 7, 5), today=self.TODAY, grace_days=4))

    def test_old_upload_is_outside_grace(self):
        self.assertFalse(ci.within_caption_grace("2026-07-01", today=self.TODAY, grace_days=4))

    def test_boundary_is_exclusive(self):
        self.assertFalse(ci.within_caption_grace("2026-07-02", today=self.TODAY, grace_days=4))

    def test_unknown_date_is_conservatively_durable(self):
        self.assertFalse(ci.within_caption_grace(None, today=self.TODAY))
        self.assertFalse(ci.within_caption_grace("not-a-date", today=self.TODAY))


class VerdictClassifyTest(unittest.TestCase):
    def test_no_caption_errors_are_verdicts(self):
        self.assertTrue(lt.is_verdict("TranscriptsDisabled: Subtitles are disabled"))
        self.assertTrue(lt.is_verdict("NoTranscriptFound: empty caption track"))

    def test_ip_block_is_never_a_verdict(self):
        # The other half of DR-0076: an environmental block is not a fact about
        # the video, so it must never be persisted as a verdict.
        self.assertFalse(lt.is_verdict("RequestBlocked: YouTube is blocking this IP"))
        self.assertFalse(lt.is_verdict("IpBlocked: ..."))



class BackoffDecayTest(unittest.TestCase):
    """The 2026-08-06 ways-review fix: the pause must clear ITSELF.

    Proven-to-catch. The pause used to be a human-cleared kill-switch whose only
    documented clear path (the app's resume-transcripts job) routes through
    ops-runner.py -- which is installed by NOTHING. So three blocked runs would
    have stopped the drain permanently and silently, re-creating the exact
    month-long stall the trickle lane exists to end (DR-0248: the deterministic
    class carries budget + lock, never a manual override).
    """

    def setUp(self):
        self._tmp = tempfile.mkdtemp()
        self._orig_pause = lt.PAUSE_FLAG
        self._orig_blocked = lt.BLOCKED_RUNS
        lt.PAUSE_FLAG = os.path.join(self._tmp, ".transcripts-paused")
        lt.BLOCKED_RUNS = os.path.join(self._tmp, ".transcripts-blocked-runs")

    def tearDown(self):
        lt.PAUSE_FLAG = self._orig_pause
        lt.BLOCKED_RUNS = self._orig_blocked
        shutil.rmtree(self._tmp, ignore_errors=True)

    def test_no_flag_is_not_paused(self):
        self.assertFalse(lt.pause_active())

    def test_a_fresh_pause_holds(self):
        with open(lt.PAUSE_FLAG, "w") as fh:
            fh.write("paused")
        self.assertTrue(lt.pause_active())

    def test_an_expired_pause_clears_ITSELF_and_the_next_fire_runs(self):
        with open(lt.PAUSE_FLAG, "w") as fh:
            fh.write("paused")
        stale = time.time() - (lt.PAUSE_DECAY_SECONDS + 60)
        os.utime(lt.PAUSE_FLAG, (stale, stale))
        self.assertFalse(lt.pause_active(), "an expired backoff must NOT still block")
        self.assertFalse(os.path.exists(lt.PAUSE_FLAG), "the expired flag must be removed, not merely ignored")

    def test_decay_window_is_bounded_and_real(self):
        # A decay so long it outlives the problem is a kill-switch wearing a hat.
        self.assertGreaterEqual(lt.PAUSE_DECAY_SECONDS, 3600)
        self.assertLessEqual(lt.PAUSE_DECAY_SECONDS, 48 * 3600)


class PaginationTest(unittest.TestCase):
    """PostgREST silently caps an unbounded GET at 1000 rows.

    The corpus passed 858 videos on 2026-08-03 and grows every service. A
    truncated existing_state makes already-loaded videos look unloaded, so every
    run re-fetches the same head of the list and burns its whole --max budget
    without ever reaching the real gaps -- a permanent phantom gap, no error.
    """

    def test_pages_until_a_short_page_proves_the_end(self):
        calls = []
        pages = [[{"n": i} for i in range(lt.PAGE)], [{"n": 0}, {"n": 1}]]

        def fake_rest(url, key, method, path, body=None, extra_headers=None):
            calls.append(path)
            return pages[len(calls) - 1] if len(calls) <= len(pages) else []

        orig, lt.rest = lt.rest, fake_rest
        try:
            rows = lt.rest_all("u", "k", "video_transcripts?select=video_id")
        finally:
            lt.rest = orig
        self.assertEqual(len(rows), lt.PAGE + 2, "every page must be kept, not just the first")
        self.assertEqual(len(calls), 2, "a short page ends the walk")
        self.assertIn("offset=0", calls[0])
        self.assertIn(f"offset={lt.PAGE}", calls[1])
        self.assertTrue(all("limit=" in c for c in calls), "every page must be explicitly bounded")

    def test_a_single_short_page_costs_exactly_one_call(self):
        calls = []

        def fake_rest(url, key, method, path, body=None, extra_headers=None):
            calls.append(path)
            return [{"n": 1}]

        orig, lt.rest = lt.rest, fake_rest
        try:
            rows = lt.rest_all("u", "k", "choir_sermons?select=video_id")
        finally:
            lt.rest = orig
        self.assertEqual(len(rows), 1)
        self.assertEqual(len(calls), 1)



class DrainedIsNotAStallTest(unittest.TestCase):
    """DR-0723. Measured 2026-10-01: 756/876 transcribed, all 120 others
    no-caption VERDICTS (harvest-health: owed=0). The loader counted the
    verdicts as owed and printed "STALL: 0 videos advanced while gaps remain"
    on every fire, so the services-sync summary read DEGRADED all day while
    the caption drain was finished. Owed is no text AND no verdict."""

    def _state(self, text=0, verdict=0, unanswered=0):
        st, ids = {}, []
        for i in range(text):
            st[f"t{i}"] = {"has_text": True, "has_verdict": False}; ids.append(f"t{i}")
        for i in range(verdict):
            st[f"v{i}"] = {"has_text": False, "has_verdict": True}; ids.append(f"v{i}")
        for i in range(unanswered):
            ids.append(f"u{i}")  # no row at all: never fetched
        return st, ids

    def test_the_measured_corpus_owes_nothing(self):
        st, ids = self._state(text=756, verdict=120)
        self.assertEqual(lt.coverage(st, ids), (756, 120, 0))

    def test_a_drained_corpus_is_not_a_stall(self):
        # The exact 2026-10-01 fire: nothing attempted, 120 verdicts, 0 owed.
        self.assertEqual(lt.run_outcome(0, 0, 0, 0, owed=0), "drained")

    def test_a_real_stall_still_reds(self):
        # Videos with no text and no verdict, and nothing attempted: a fault.
        st, ids = self._state(text=10, verdict=2, unanswered=3)
        self.assertEqual(lt.coverage(st, ids), (10, 2, 3))
        self.assertEqual(lt.run_outcome(0, 0, 0, 0, owed=3), "stall")

    def test_refetch_never_reads_as_a_stall(self):
        self.assertEqual(lt.run_outcome(0, 0, 0, 0, owed=3, refetch=True), "drained")

    def test_all_blocked_is_still_blocked(self):
        self.assertEqual(lt.run_outcome(0, 0, 4, 0, owed=4), "blocked")

    def test_any_answer_is_progress(self):
        self.assertEqual(lt.run_outcome(1, 0, 3, 0, owed=3), "ok")
        self.assertEqual(lt.run_outcome(0, 0, 0, 1, owed=0), "ok")

    def test_a_row_with_neither_text_nor_verdict_is_owed(self):
        # A transient error row (RequestBlocked) is neither: owed, retried.
        st = {"x": {"has_text": False, "has_verdict": False}}
        self.assertEqual(lt.coverage(st, ["x"]), (0, 0, 1))



class RecheckVerdictTest(unittest.TestCase):
    """DR-1045 -- Darrell 2026-10-15: "YouTube doesn't caption until a day or few
    later and then there is always captions." The 10-11-2026 Sunday was asked at
    2026-10-15 01:45 UTC, 1.7 h past the 4-day grace, got TranscriptsDisabled,
    and the verdict became permanent. A verdict is now asked again daily for a
    month."""

    def _epoch(self, iso):
        return calendar.timegm(time.strptime(iso, "%Y-%m-%dT%H:%M:%S"))

    def test_the_10_11_sunday_is_asked_again(self):
        # 20 h after its last ask (2026-10-15 01:45 UTC) it is due again.
        now = self._epoch("2026-10-15T22:00:00")
        self.assertFalse(lt.within_caption_grace("2026-10-11", now_ms=now))
        self.assertTrue(lt.recheck_due("2026-10-11", "2026-10-15T01:45:14+00", now_s=now))

    def test_proven_to_catch_the_old_rule_left_it_resolved_forever(self):
        now = self._epoch("2026-10-16T02:00:00")
        prior = {"has_text": False, "has_verdict": True, "fetched_at": "2026-10-15T01:45:14+00"}
        recent = lt.within_caption_grace("2026-10-11", now_ms=now)
        old_rule = prior["has_text"] or (prior["has_verdict"] and not recent)
        recheck = lt.recheck_due("2026-10-11", prior["fetched_at"], now_s=now)
        new_rule = prior["has_text"] or (prior["has_verdict"] and not recent and not recheck)
        self.assertTrue(old_rule)
        self.assertFalse(new_rule)

    def test_asked_at_most_once_a_day(self):
        now = self._epoch("2026-10-15T13:00:00")
        self.assertFalse(lt.recheck_due("2026-10-11", "2026-10-15T09:00:00", now_s=now))
        self.assertTrue(lt.recheck_due("2026-10-11", "2026-10-14T16:00:00", now_s=now))

    def test_after_its_first_month_a_video_is_asked_once_a_month(self):
        now = self._epoch("2026-10-15T13:00:00")
        self.assertFalse(lt.recheck_due("2026-09-01", "2026-10-10T00:00:00", now_s=now))
        self.assertTrue(lt.recheck_due("2017-09-01", "2026-09-10T00:00:00", now_s=now))

    def test_unknown_last_ask_is_old_and_unknown_date_never_loops(self):
        now = self._epoch("2026-10-15T13:00:00")
        self.assertTrue(lt.recheck_due("2026-10-11", None, now_s=now))
        self.assertTrue(lt.recheck_due("2026-10-11", "garbage", now_s=now))
        self.assertFalse(lt.recheck_due(None, None, now_s=now))
        self.assertFalse(lt.recheck_due("soon", None, now_s=now))


class CaptionTimingsTest(unittest.TestCase):
    """DR-1045 -- the caption track keeps the second each phrase began."""

    class Seg:
        def __init__(self, text, start):
            self.text, self.start = text, start

    def test_timings_kept_in_order_empty_lines_dropped(self):
        segs = [self.Seg("call to worship", 912.345), self.Seg("  ", 915.0),
                self.Seg("let us\npray", 918.06), self.Seg("no start", None)]
        self.assertEqual(lt.caption_segments(segs), [[912.3, "call to worship"], [918.1, "let us pray"]])

    def test_no_track_is_no_timings(self):
        self.assertEqual(lt.caption_segments(None), [])
        self.assertEqual(lt.caption_segments([]), [])


class ResearchLinksAreASourceTest(unittest.TestCase):
    """A link Darrell sends through the Research tab is fetched by THIS NAS, with
    no GitHub runner and no tailnet key in the road (DR-1353). Darrell,
    2026-11-06: "I don't want to need anything... they should be supporting,
    not necessary." Proven-to-catch: the parser is exercised on his real link
    shapes, the source reads rows tagged research newest-first and dedupes, and a
    read that fails must not stop the sermon drain."""

    def setUp(self):
        self.lt = _load("load_transcripts_research", "load-transcripts.py")

    def test_every_link_shape_he_sends_yields_its_id_once(self):
        text = ("History Lesson\nhttps://youtu.be/MjbVly1MEgA?is=fFMyQr1P8pvhN_CP\n"
                "https://www.youtube.com/watch?v=eXHnlu_t5i4&t=10s https://youtube.com/shorts/769OLpmt6oQ "
                "https://www.youtube.com/live/cmXmOKGWNek https://youtu.be/MjbVly1MEgA")
        self.assertEqual(self.lt.youtube_ids_in(text), ["MjbVly1MEgA", "eXHnlu_t5i4", "769OLpmt6oQ", "cmXmOKGWNek"])

    def test_text_without_a_link_yields_nothing(self):
        self.assertEqual(self.lt.youtube_ids_in("Lesson. The lot is cast into the lap."), [])
        self.assertEqual(self.lt.youtube_ids_in(None), [])

    def test_research_rows_are_read_newest_first_tagged_research_and_deduped(self):
        seen = {}
        def fake_rest_all(url, key, path):
            seen["path"] = path
            return [
                {"id": "b", "body": "History lesson\nhttps://youtu.be/z5RKj5skzHQ", "tags": ["research", "create:lesson"]},
                {"id": "a", "body": "https://youtu.be/MjbVly1MEgA and https://youtu.be/z5RKj5skzHQ", "tags": ["research"]},
                {"id": "c", "body": "a question with no link", "tags": ["research"]},
            ]
        self.lt.rest_all = fake_rest_all
        ids = self.lt.research_video_ids("https://x.supabase.co", "k", "inst-1")
        self.assertEqual(ids, ["z5RKj5skzHQ", "MjbVly1MEgA"])
        self.assertIn("agent_inbox?select=", seen["path"])
        self.assertIn("instance_id=eq.inst-1", seen["path"])
        self.assertIn("tags=cs.", seen["path"])
        self.assertIn("order=created_at.desc", seen["path"])

    def test_PROVEN_TO_CATCH_a_row_not_tagged_research_is_never_asked_for(self):
        # The filter lives in the request, so a lesson or thought row cannot
        # leak in by content: the path must carry the research tag filter.
        captured = {}
        def fake_rest_all(url, key, path):
            captured["path"] = path
            return []
        self.lt.rest_all = fake_rest_all
        self.lt.research_video_ids("u", "k", "i")
        self.assertIn('%5B%22research%22%5D', captured["path"])

if __name__ == "__main__":
    unittest.main()


class TimelineRefillTest(unittest.TestCase):
    """DR-1712 (Darrell 2026-11-30: "Why no timestamps?" / "Keep all timelines so we
    can always sync up" / "Make sure these things don't undermine our workflows").
    A transcript with its words but not its timings is owed a fetch until the
    timings land; the refill goes AFTER every video owed its words, inside the
    same --max budget; it only ever ADDS the timeline (a failed refill writes
    nothing, so stored words are never traded for an empty row); and a refill
    refused by an IP block still trips the all-blocked backoff."""

    # -- the pure decision -------------------------------------------------
    def test_fetch_reason(self):
        r = lt.fetch_reason
        self.assertEqual(r(None, False, False), "new")
        self.assertIsNone(r({"has_text": True, "has_timeline": True, "has_verdict": False}, False, False))
        self.assertEqual(r({"has_text": True, "has_timeline": False, "has_verdict": False}, False, False), "timeline")
        # a row read where the column does not exist carries no has_timeline: never owed
        self.assertIsNone(r({"has_text": True, "has_verdict": False}, False, False))
        self.assertIsNone(r({"has_text": False, "has_verdict": True}, False, False))
        self.assertEqual(r({"has_text": False, "has_verdict": True}, True, False), "retry")
        self.assertEqual(r({"has_text": False, "has_verdict": True}, False, True), "retry")
        self.assertEqual(r({"has_text": False, "has_verdict": False}, False, False), "retry")

    # -- existing_state against a database with and without the column ------
    def test_existing_state_reads_the_timeline_marker(self):
        calls = []

        def fake_rest_all(url, key, path):
            calls.append(path)
            return [{"video_id": "a", "words": 9, "error": None, "fetched_at": None, "first_timed": [0.0, "hi"]},
                    {"video_id": "b", "words": 9, "error": None, "fetched_at": None, "first_timed": None}]

        with _patched(lt, rest_all=fake_rest_all):
            st = lt.existing_state("u", "k", "i")
        self.assertIn("first_timed:segments->0", calls[0])
        self.assertTrue(st["a"]["has_timeline"])
        self.assertFalse(st["b"]["has_timeline"])

    def test_a_database_without_the_column_still_drains(self):
        import urllib.error

        def fake_rest_all(url, key, path):
            if "segments" in path:
                raise urllib.error.HTTPError(path, 400, "column does not exist", None, None)
            return [{"video_id": "b", "words": 9, "error": None, "fetched_at": None}]

        with _patched(lt, rest_all=fake_rest_all):
            st = lt.existing_state("u", "k", "i")
        self.assertTrue(st["b"]["has_timeline"])  # nothing owed where nothing can be refilled
        self.assertIsNone(lt.fetch_reason(st["b"], False, False))

    # -- a whole run, end to end, with fakes for the network ----------------
    def _run(self, state, answers, max_=8):
        """Drive main() over ids newest-first; answers[vid] = (text, words, err, segments)."""
        import sys
        import types
        writes, asked = [], []
        fake = types.ModuleType("youtube_transcript_api")
        fake.YouTubeTranscriptApi = object
        ids = list(state.keys()) + [v for v in answers if v not in state]

        def fetch(api, vid):
            asked.append(vid)
            return answers[vid]

        patches = dict(
            pause_active=lambda: False, load_secrets=lambda p: ("u", "k"), resolve_instance=lambda u, k, s: "i",
            research_video_ids=lambda u, k, i: [], video_ids_from_cloud=lambda u, k, i: [(v, None) for v in ids],
            existing_state=lambda u, k, i: state, build_api=lambda c: None, fetch_caption=fetch,
            upsert_transcript=lambda u, k, i, vid, rec, dry: writes.append((vid, rec)),
            acquire_lock=lambda: None, release_lock=lambda: None,
            record_blocked_run=lambda: writes.append(("BACKOFF", None)), clear_blocked_runs=lambda: None,
        )
        argv, mods = sys.argv, dict(sys.modules)
        sys.argv = ["load-transcripts.py", "--max", str(max_), "--sleep-max", "0", "--sleep-min", "0"]
        sys.modules["youtube_transcript_api"] = fake
        code = 0
        try:
            with _patched(lt, **patches):
                lt.main()
        except SystemExit as e:
            code = e.code or 0
        finally:
            sys.argv = argv
            sys.modules.clear(); sys.modules.update(mods)
        return asked, writes, code

    TIMED = [[0.0, "we give God"], [1.5, "the glory"]]

    def test_words_first_then_timelines(self):
        state = {"old1": {"has_text": True, "has_timeline": False, "has_verdict": False},
                 "old2": {"has_text": True, "has_timeline": False, "has_verdict": False}}
        answers = {"old1": ("w", 1, None, self.TIMED), "old2": ("w", 1, None, self.TIMED), "new": ("w", 1, None, self.TIMED)}
        asked, writes, code = self._run(state, answers, max_=2)
        self.assertEqual(asked, ["new", "old1"])  # the new video's words before any refill, budget honoured
        self.assertEqual(writes[1][1]["segments"], self.TIMED)
        self.assertEqual(code, 0)

    def test_a_refill_never_erases_stored_words(self):
        state = {"v": {"has_text": True, "has_timeline": False, "has_verdict": False}}
        for answer in [("", 0, "TranscriptsDisabled: off", []), ("w", 1, None, [])]:
            asked, writes, code = self._run(state, {"v": answer})
            self.assertEqual(asked, ["v"])
            self.assertEqual(writes, [], answer)  # NOTHING written: the words stay
            self.assertEqual(code, 0)

    def test_a_blocked_refill_trips_the_backoff(self):
        state = {"v": {"has_text": True, "has_timeline": False, "has_verdict": False}}
        asked, writes, code = self._run(state, {"v": ("", 0, "IpBlocked: blocked", [])})
        self.assertEqual(writes, [("BACKOFF", None)])
        self.assertEqual(code, 3)

    def test_a_resolved_corpus_fetches_nothing(self):
        state = {"v": {"has_text": True, "has_timeline": True, "has_verdict": False}}
        asked, writes, code = self._run(state, {})
        self.assertEqual((asked, writes, code), ([], [], 0))


class CaptionFetcherKeepsTimingsTest(unittest.TestCase):
    """DR-1712. youtube-captions.py (the source-transcript-nas.yml route) used to
    join the caption segments and drop their times. It now keeps them, in the
    exact shape load-transcripts.py writes, and the text is still every word."""

    def test_fetch_one_keeps_every_word_and_its_moment(self):
        yc = _load("youtube_captions", "youtube-captions.py")

        class Seg:
            def __init__(self, start, text):
                self.start, self.text = start, text

        class Api:
            def fetch(self, vid, languages=None):
                return [Seg(0.04, "we do give God"), Seg(2.5, "  "), Seg(3.46, "the glory\nand praise"), Seg(None, "lost")]

        text, err, timed = yc.fetch_one(Api(), "x")
        self.assertIsNone(err)
        self.assertEqual(timed, [[0.0, "we do give God"], [3.5, "the glory and praise"]])
        self.assertEqual(text, "we do give God the glory and praise")
        self.assertEqual(timed, lt.caption_segments(Api().fetch("x")))  # one shape, both roads

    def test_a_failed_fetch_returns_no_timeline(self):
        yc = _load("youtube_captions", "youtube-captions.py")

        class Api:
            def fetch(self, vid, languages=None):
                raise RuntimeError("IpBlocked")

        self.assertEqual(yc.fetch_one(Api(), "x")[0::2], ("", []))


class _patched:
    """Temporarily replace module attributes (stdlib only, no mock dependency)."""

    def __init__(self, mod, **attrs):
        self.mod, self.attrs, self.saved = mod, attrs, {}

    def __enter__(self):
        for k, v in self.attrs.items():
            self.saved[k] = getattr(self.mod, k)
            setattr(self.mod, k, v)

    def __exit__(self, *exc):
        for k, v in self.saved.items():
            setattr(self.mod, k, v)
