#!/usr/bin/env python3
# Proven-to-catch tests for bg-message-lessons.py (DR-1433).
#
# The two that matter: a message whose archive row names no speaker is NEVER
# sent as Bishop Gwin's (DR-0719: never assume who taught), and a message is
# sent ONCE (its own row is the record). No network: rest() is never called.
# Run from this dir:  python3 -m unittest test_bg_message_lessons
import importlib.util
import json
import os
import unittest

_HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location(
    "bg_message_lessons", os.path.join(_HERE, "bg-message-lessons.py")
)
bg = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bg)

CFG = {
    "since": "2026-08-01",
    "speaker_match": ["Gwin", "Llyod"],
    "per_cycle": 4,
    "done": {"WQIcLeynG0w": "L124"},
}


def msg(vid, date, kind="wednesday", speaker="Bishop Lloyd E. Gwin", title="A message"):
    return {
        "video_id": vid,
        "service_date": date,
        "service_type": kind,
        "speaker": speaker,
        "title": title,
    }


def tx(vid, words=900, text="the words", error=None):
    return {"video_id": vid, "words": words, "text": text, "error": error}


class PlanTest(unittest.TestCase):
    def test_wednesdays_first_then_newest(self):
        ms = [
            msg("sun11", "2026-11-08", "sunday"),
            msg("wed04", "2026-11-04"),
            msg("wed10", "2026-10-28"),
            msg("sun02", "2026-11-01", "sunday"),
        ]
        send, waiting, skipped = bg.plan(
            ms, [tx(m["video_id"]) for m in ms], set(), CFG
        )
        self.assertEqual(
            [m["video_id"] for m, _ in send], ["wed04", "wed10", "sun11", "sun02"]
        )
        self.assertEqual((waiting, skipped), ([], []))

    def test_PROVEN_TO_CATCH_a_message_with_no_named_speaker_is_never_sent_as_his(self):
        ms = [
            msg(
                "anon",
                "2026-10-14",
                "sunday",
                speaker=None,
                title="Help Me, Help the Man Get to Jesus",
            ),
            msg("other", "2026-08-30", "sunday", speaker="Pastor Ken McCray"),
        ]
        send, waiting, skipped = bg.plan(ms, [tx("anon"), tx("other")], set(), CFG)
        self.assertEqual((send, waiting, skipped), ([], [], []))
        # The same row WITH his name is sent, so the check above is not vacuous.
        send, _, _ = bg.plan(
            [msg("anon", "2026-10-14", "sunday")], [tx("anon")], set(), CFG
        )
        self.assertEqual(len(send), 1)

    def test_the_archive_misspelling_of_his_name_still_counts(self):
        send, _, _ = bg.plan(
            [msg("lc", "2026-08-23", "sunday", speaker="Bishop Llyod E. Gwin")],
            [tx("lc")],
            set(),
            CFG,
        )
        self.assertEqual(len(send), 1)

    def test_PROVEN_TO_CATCH_a_message_is_sent_once_and_a_done_one_never(self):
        ms = [msg("wed04", "2026-11-04"), msg("WQIcLeynG0w", "2026-09-02")]
        sent = bg.sent_ids([{"tags": ["lesson", "bg-message", "bg-message:wed04"]}])
        self.assertEqual(sent, {"wed04"})
        send, _waiting, skipped = bg.plan(
            ms, [tx("wed04"), tx("WQIcLeynG0w")], sent, CFG
        )
        self.assertEqual(send, [])
        self.assertEqual(sorted(skipped), ["WQIcLeynG0w", "wed04"])

    def test_no_words_yet_waits_and_an_empty_or_failed_transcript_is_not_words(self):
        ms = [msg("a", "2026-11-04"), msg("b", "2026-10-28"), msg("c", "2026-10-21")]
        send, waiting, _ = bg.plan(
            ms, [tx("b", words=0, text=""), tx("c", error="IpBlocked")], set(), CFG
        )
        self.assertEqual(send, [])
        self.assertEqual([m["video_id"] for m in waiting], ["a", "b", "c"])

    def test_older_than_since_is_left_alone_and_the_budget_paces_a_backfill(self):
        ms = [msg(f"v{i}", f"2026-10-{10 + i:02d}") for i in range(7)] + [
            msg("old", "2026-07-15")
        ]
        send, waiting, _ = bg.plan(ms, [tx(m["video_id"]) for m in ms], set(), CFG)
        self.assertEqual(len(send), 4)
        self.assertNotIn(
            "old", [m["video_id"] for m, _ in send] + [m["video_id"] for m in waiting]
        )


class RowTest(unittest.TestCase):
    def test_the_row_rings_the_builder_and_names_him_and_the_day(self):
        r = bg.row_for(
            msg("7aCAdw5W-Nc", "2026-11-04", title="I AM SOMEBODY!"),
            tx("7aCAdw5W-Nc", text="He said..."),
            "inst",
            "me",
        )
        for t in [
            "lesson",
            "bg-message",
            "bg-message:7aCAdw5W-Nc",
            "voice:BG",
            "church-session-public",
            "service-date:2026-11-04",
            "service-type:wednesday",
        ]:
            self.assertIn(t, r["tags"])
        self.assertTrue(
            r["body"].startswith(
                "Bishop Lloyd E. Gwin -- I AM SOMEBODY! -- Wednesday Bible Study, 2026-11-04"
            )
        )
        self.assertIn("https://www.youtube.com/watch?v=7aCAdw5W-Nc", r["body"])
        self.assertTrue(r["body"].endswith("He said..."))
        self.assertNotIn("lesson-captured", r["tags"])


class ConfigTest(unittest.TestCase):
    def test_the_committed_config_loads_and_names_the_lessons_already_made(self):
        cfg = bg.load_config()
        self.assertEqual(cfg["since"], "2026-08-01")
        self.assertIn("WQIcLeynG0w", cfg["done"])
        self.assertIn("J9U77lAIyjo", cfg["done"])
        self.assertGreaterEqual(cfg["per_cycle"], 1)

    def test_the_ledger_writes_what_the_cycle_did(self):
        import tempfile

        with tempfile.TemporaryDirectory() as d:
            self.assertTrue(bg.write_ledger(d, {"what": "nothing-new", "sent": []}))
            with open(os.path.join(d, "last-run.json"), encoding="utf-8") as fh:
                got = json.load(fh)
            self.assertEqual(got["what"], "nothing-new")
            self.assertIn("at", got)


class MirrorToHosted(unittest.TestCase):
    """DR-1543: his words reach the hosted copy a cloud session can read."""

    T = (
        {"video_id": "a", "text": "words a", "words": 2, "source": "whisper-nas"},
        {"video_id": "b", "text": "words b", "words": 2},
        {"video_id": "c", "text": "", "words": 0},
        {"video_id": "d", "text": "x", "words": 1, "error": "IpBlocked"},
    )

    def test_only_missing_transcripts_with_words_are_copied(self):
        rows = bg.mirror_rows(self.T, {"b"}, "inst-1")
        self.assertEqual([r["video_id"] for r in rows], ["a"])
        self.assertEqual(rows[0]["instance_id"], "inst-1")
        self.assertEqual(rows[0]["source"], "whisper-nas")
        odd = bg.mirror_rows(
            [{"video_id": "z", "text": "w", "words": 1, "source": "nas-mirror"}],
            set(),
            "i",
        )
        self.assertIn(odd[0]["source"], bg.TRANSCRIPT_SOURCES)

    def test_nothing_twice_and_the_cap_holds(self):
        self.assertEqual(bg.mirror_rows(self.T, {"a", "b"}, "i"), [])
        many = [{"video_id": str(i), "text": "w", "words": 1} for i in range(20)]
        self.assertEqual(len(bg.mirror_rows(many, set(), "i")), bg.MIRROR_PER_CYCLE)

    # -- DR-1712: the timeline travels with the words ----------------------
    SEG = [[0.0, "we do give God the glory"], [3.4, "God is able"]]

    def test_a_timeline_the_hosted_copy_lacks_is_sent_with_its_words(self):
        t = [{"video_id": "a", "text": "w", "words": 1, "segments": self.SEG}]
        rows = bg.mirror_rows(t, {"a": False}, "i")
        self.assertEqual([r["video_id"] for r in rows], ["a"])
        self.assertEqual(rows[0]["segments"], self.SEG)

    def test_a_timed_hosted_copy_is_never_sent_again(self):
        t = [{"video_id": "a", "text": "w", "words": 1, "segments": self.SEG}]
        self.assertEqual(bg.mirror_rows(t, {"a": True}, "i"), [])
        # an untimed NAS row never replaces the hosted words
        self.assertEqual(bg.mirror_rows([{"video_id": "a", "text": "w", "words": 1}], {"a": False}, "i"), [])

    def test_the_light_marker_plans_without_the_whole_track(self):
        light = [{"video_id": "a", "words": 9, "first_timed": [0.0, "x"]},
                 {"video_id": "b", "words": 9, "first_timed": None},
                 {"video_id": "c", "words": 9, "first_timed": [0.0, "x"]}]
        self.assertEqual(bg.mirror_needed(light, {"a": False, "b": False, "c": True}), ["a"])
        self.assertEqual(bg.mirror_needed(light, {}), ["a", "b", "c"])  # words missing there: all

    def test_mirror_to_hosted_fetches_in_full_only_what_it_sends(self):
        import tempfile

        calls = []

        def fake_rest(url, key, method, path, body=None, prefer=None):
            calls.append((url, method, path, body))
            if path.startswith("instances"):
                return [{"id": "hinst"}]
            if url == "https://h" and method == "GET":
                return [{"video_id": "a", "first_timed": None}, {"video_id": "b", "first_timed": [0.0, "x"]}]
            if "first_timed" in path:  # the sovereign light read
                return [{"video_id": "a", "words": 9, "first_timed": [0.0, "x"]},
                        {"video_id": "b", "words": 9, "first_timed": [0.0, "x"]},
                        {"video_id": "n", "words": 9, "first_timed": None}]
            if "segments" in path:  # the full read
                return [{"video_id": "a", "text": "words a", "words": 9, "segments": self.SEG},
                        {"video_id": "n", "text": "words n", "words": 9, "segments": None}]
            return None

        saved = bg.rest
        bg.rest = fake_rest
        try:
            with tempfile.TemporaryDirectory() as d:
                p = os.path.join(d, "s.json")
                with open(p, "w") as fh:
                    json.dump({"url": "https://h", "service_key": "k"}, fh)
                os.environ["SUPABASE_SECRETS"] = p
                try:
                    said = bg.mirror_to_hosted("https://sov", "sk", ["a", "b", "n"])
                finally:
                    del os.environ["SUPABASE_SECRETS"]
        finally:
            bg.rest = saved
        full = [c for c in calls if "segments&" in c[2] or c[2].endswith("segments")]
        self.assertEqual(len(full), 1)
        self.assertIn("in.(a,n)", full[0][2])  # b is timed on both sides: never fetched in full
        post = [c for c in calls if c[1] == "POST"][0]
        self.assertEqual([r["video_id"] for r in post[3]], ["a", "n"])
        self.assertEqual(post[3][0]["segments"], self.SEG)
        self.assertNotIn("segments", post[3][1])
        self.assertEqual(said, "2 (1 with timelines)")

    def test_hosted_target_reads_the_secrets_file_and_refuses_an_empty_one(self):
        import tempfile

        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "s.json")
            with open(p, "w") as fh:
                json.dump({"url": "https://h.example/", "service_key": "k"}, fh)
            self.assertEqual(bg.hosted_target(p), ("https://h.example", "k"))
            with open(p, "w") as fh:
                json.dump({"url": ""}, fh)
            self.assertEqual(bg.hosted_target(p), (None, None))
        self.assertEqual(bg.hosted_target("/nonexistent/x.json"), (None, None))


if __name__ == "__main__":
    unittest.main()
