#!/usr/bin/env python3
# Proven-to-catch tests for heartbeat.py (DR-1360). Pure parts only: the stamp
# the app parses, the services count read from disk, and the one-row rule
# (PATCH when a row exists, INSERT only when none). No network: rest() is
# replaced by a recorder. Run from this dir: python3 -m unittest test_heartbeat
import importlib.util
import json
import os
import subprocess
import tempfile
import unittest
from datetime import datetime, timezone

_HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location(
    "heartbeat", os.path.join(_HERE, "heartbeat.py")
)
hb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hb)


class StampTest(unittest.TestCase):
    def test_the_body_carries_the_four_fields_the_app_reads_with_a_utc_z_stamp(self):
        now = datetime(2026, 11, 6, 15, 0, 0, tzinfo=timezone.utc)  # noqa: UP017 -- the NAS runs Python 3.8
        body = json.loads(hb.body_of(now=now, host="poetech", services=29))
        self.assertEqual(
            body,
            {
                "at": "2026-11-06T15:00:00Z",
                "host": "poetech",
                "services": 29,
                "cycle": "services-sync",
            },
        )

    def test_services_count_reads_the_registry_and_says_minus_one_when_unreadable(self):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "services.json")
            with open(p, "w", encoding="utf-8") as fh:
                json.dump(
                    [
                        {"name": "a", "enabled": True},
                        {"name": "b", "enabled": False},
                        {"name": "c", "enabled": True},
                    ],
                    fh,
                )
            self.assertEqual(hb.services_enabled(p), 2)
            self.assertEqual(hb.services_enabled(os.path.join(d, "missing.json")), -1)
        real = hb.services_enabled(os.path.join(_HERE, "services.json"))
        self.assertGreater(real, 20)


class OneRowTest(unittest.TestCase):
    def _recorder(self, existing_id):
        calls = []

        def fake_rest(url, key, method, path, body=None, extra_headers=None):
            calls.append((method, path, body))
            if method == "GET" and path.startswith("agent_inbox?"):
                return [{"id": existing_id}] if existing_id else []
            return None

        hb.rest = fake_rest
        return calls

    def test_PROVEN_TO_CATCH_a_second_cycle_patches_the_same_row_and_never_inserts_a_second(
        self,
    ):
        calls = self._recorder("row-1")
        what = hb.beat(
            "https://x", "k", "inst", hb.body_of(host="poetech", services=1), "uid"
        )
        self.assertEqual(what, "patched")
        methods = [c[0] for c in calls]
        self.assertEqual(methods, ["GET", "PATCH"])
        self.assertIn("agent_inbox?id=eq.row-1", calls[1][1])
        self.assertIn("created_at", calls[1][2])

    def test_the_first_cycle_inserts_one_tagged_row_as_the_owning_account(self):
        calls = self._recorder(None)
        what = hb.beat(
            "https://x", "k", "inst", hb.body_of(host="poetech", services=1), "uid-1"
        )
        self.assertEqual(what, "inserted")
        self.assertEqual([c[0] for c in calls], ["GET", "POST"])
        row = calls[1][2][0]
        self.assertEqual(row["tags"], ["nas-heartbeat"])
        self.assertEqual(row["source"], "nas-loops")
        self.assertEqual(row["created_by"], "uid-1")
        self.assertEqual(row["instance_id"], "inst")

    def test_the_read_filters_by_the_json_tag_the_table_needs(self):
        calls = self._recorder(None)
        hb.existing_row("https://x", "k", "inst")
        self.assertIn("tags=cs.%5B%22nas-heartbeat%22%5D", calls[0][1])
        self.assertIn("instance_id=eq.inst", calls[0][1])


class LedgerTest(unittest.TestCase):
    def test_the_ledger_in_its_own_home_says_what_the_cycle_did(self):
        with tempfile.TemporaryDirectory() as d:
            home = os.path.join(d, "nas-heartbeat")
            body = hb.body_of(host="poetech", services=29)
            self.assertTrue(hb.write_ledger(home, "patched", body))
            with open(os.path.join(home, "last-run.json"), encoding="utf-8") as fh:
                led = json.load(fh)
            self.assertEqual(led["what"], "patched")
            self.assertEqual(led["host"], "poetech")
            self.assertEqual(led["services"], 29)
            self.assertIsNone(led["error"])
            self.assertTrue(led["at"].endswith("Z"))
            # A quiet no-op is still a cycle that RAN: the witness tells it from silence.
            self.assertTrue(hb.write_ledger(home, "no-credential", error="OSError"))
            with open(os.path.join(home, "last-run.json"), encoding="utf-8") as fh:
                led = json.load(fh)
            self.assertEqual((led["what"], led["error"]), ("no-credential", "OSError"))
            self.assertTrue(led["at"].endswith("Z"))

    def test_PROVEN_TO_CATCH_an_unwritable_home_never_raises(self):
        self.assertFalse(hb.write_ledger("/proc/no-such-home/x", "patched"))


def _event(ts, event, summary):
    head = "loop=services-sync kind=deploy cap=200/day usedToday=4 timeout=600s decision=GO(armed)"
    return json.dumps(
        {
            "ts": ts,
            "node": "nas-loops",
            "agent": "nas-loops",
            "event": event,
            "armed": True,
            "detail": f"{head} -> exit=0 in 9000ms | {summary} calls_today=4",
        }
    )


class LastCycleTest(unittest.TestCase):
    """DR-1399: the heartbeat carries the previous cycle's failed / degraded NAMES."""

    NAMES = [
        "lesson-voice",
        "db-backup",
        "choir-dates",
        "sovereign-replay",
        "nas-heartbeat",
    ]

    def _run(self, lines, names=None):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "events.jsonl")
            with open(p, "w", encoding="utf-8") as fh:
                fh.write("\n".join(lines) + "\n")
            return hb.last_cycle(p, names or self.NAMES)

    def test_a_clean_cycle_names_nothing(self):
        got = self._run(
            [
                _event(
                    "2026-11-10T12:00:00Z",
                    "loop_run_done",
                    "services-sync: all services synced",
                )
            ]
        )
        self.assertEqual(
            got,
            {"at": "2026-11-10T12:00:00Z", "ok": True, "failed": [], "degraded": []},
        )

    def test_degraded_names_come_from_the_registry_never_from_the_free_text(self):
        summary = "services-sync: all services synced; DEGRADED: choir-dates (youtube: 429; lesson-voice said nothing | ok)"
        got = self._run([_event("2026-11-10T12:15:00Z", "loop_run_done", summary)])
        self.assertTrue(got["ok"])
        self.assertEqual(got["degraded"], ["choir-dates"])
        self.assertEqual(got["failed"], [])

    def test_failed_names_and_the_newest_cycle_wins(self):
        older = _event(
            "2026-11-10T11:45:00Z",
            "loop_run_done",
            "services-sync: all services synced",
        )
        newer = _event(
            "2026-11-10T12:00:00Z",
            "loop_run_fail",
            "services-sync: FAILED: db-backup (exit 1: pg_dump: error); sovereign-replay (timeout 480s)",
        )
        other = json.dumps(
            {
                "ts": "2026-11-10T12:05:00Z",
                "event": "loop_run_done",
                "detail": "loop=funnel-watchdog -> exit=0",
            }
        )
        got = self._run([older, newer, other, "not json"])
        self.assertEqual(got["at"], "2026-11-10T12:00:00Z")
        self.assertFalse(got["ok"])
        self.assertEqual(got["failed"], ["db-backup", "sovereign-replay"])

    def test_PROVEN_TO_CATCH_a_name_inside_another_name_or_a_reason_is_not_counted(
        self,
    ):
        # "lesson-voice" appears only INSIDE a reason, after "; " but followed by
        # a space and a word, not " (" / ";" / end: it must not be named.
        summary = "services-sync: FAILED: db-backup (exit 1: then lesson-voice said x)"
        got = self._run(
            [_event("2026-11-10T12:00:00Z", "loop_run_fail", summary)],
            names=self.NAMES + ["db"],
        )
        self.assertEqual(got["failed"], ["db-backup"])

    def test_no_log_and_no_cycle_say_none(self):
        self.assertIsNone(hb.last_cycle("/proc/no-such/events.jsonl", self.NAMES))
        self.assertIsNone(
            self._run(
                ["not json", json.dumps({"event": "loop_run_done", "detail": "loop=x"})]
            )
        )

    def test_the_body_carries_the_cycle_only_when_known(self):
        last = {
            "at": "2026-11-10T12:00:00Z",
            "ok": True,
            "failed": [],
            "degraded": ["choir-dates"],
        }
        self.assertEqual(
            json.loads(hb.body_of(host="h", services=3, last=last))["last_cycle"], last
        )
        self.assertNotIn("last_cycle", json.loads(hb.body_of(host="h", services=3)))
        real = hb.service_names(os.path.join(_HERE, "services.json"))
        self.assertIn("sovereign-replay", real)
        self.assertIn("nas-heartbeat", real)


class TheHeartbeatReaderAsksTheSecondRoad(unittest.TestCase):
    """DR-1859: twelve hours of a dark Funnel left the clock's state unread
    while the tunnel answered."""

    @classmethod
    def setUpClass(cls):
        here = os.path.dirname(os.path.abspath(__file__))
        spec = importlib.util.spec_from_file_location(
            "served_heartbeat_1859", os.path.join(here, "..", "..", "scripts", "served-heartbeat-receipt.py"))
        cls.m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.m)

    def _fn(self, first, second):
        calls = []

        def ask_fn(origin, key, timeout, prefix="/sb"):
            calls.append((origin, prefix))
            return first if len(calls) == 1 else second
        return ask_fn, calls

    def test_a_receipt_from_the_funnel_never_asks_the_tunnel(self):
        fn, calls = self._fn(({"seen": True}, ""), (None, "x"))
        self.assertEqual(self.m.ask_both("https://poetech.us", "k", 5, ask_fn=fn), ({"seen": True}, "", "served"))
        self.assertEqual(len(calls), 1)

    def test_a_dark_funnel_asks_the_tunnel_with_no_sb_prefix(self):
        fn, calls = self._fn((None, "the live database answered HTTP 502"), ({"seen": True}, ""))
        self.assertEqual(self.m.ask_both("https://poetech.us", "k", 5, ask_fn=fn), ({"seen": True}, "", "served-second"))
        self.assertEqual(calls[1], ("https://sb.poetech.us", ""))

    def test_both_dark_names_both_reasons(self):
        fn, _ = self._fn((None, "HTTP 502"), (None, "could not be reached"))
        receipt, why, road = self.m.ask_both("https://poetech.us", "k", 5, ask_fn=fn)
        self.assertIsNone(receipt)
        self.assertIn("HTTP 502", why)
        self.assertIn("the second road: could not be reached", why)

    def test_an_absent_function_is_not_asked_twice(self):
        fn, calls = self._fn((None, "the heartbeat receipt (migration 0318) is not on the live database yet"), ({"seen": True}, ""))
        self.assertIsNone(self.m.ask_both("https://poetech.us", "k", 5, ask_fn=fn)[0])
        self.assertEqual(len(calls), 1)


if __name__ == "__main__":
    unittest.main()


class CloneStateTest(unittest.TestCase):
    """DR-1709: the clone says how far along it is, from its installer's own files."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.home = os.path.join(self.tmp, "voice-clone")
        self.venv = os.path.join(self.tmp, "venv")
        self.lite = os.path.join(self.tmp, "voice-lite")
        os.makedirs(self.home)

    def put(self, path, text="x", mode=None):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
        if mode:
            os.chmod(path, mode)

    def lite_ready(self):
        self.put(os.path.join(self.lite, "piper", "piper"), mode=0o755)
        self.put(os.path.join(self.lite, "voices", "en_US-ryan-medium.onnx"))

    def pkg(self, name):
        self.put(os.path.join(self.venv, "lib", "python3.8", "site-packages", name, "__init__.py"))

    def state(self, health=lambda: False, enabled=True):
        return hb.clone_state(home=self.home, venv=self.venv, lite=self.lite, enabled=enabled, health=health)

    def test_off_and_not_started_are_said(self):
        self.assertEqual(self.state(enabled=False), {"step": "off"})
        self.assertEqual(
            hb.clone_state(home=os.path.join(self.tmp, "nowhere"), venv=self.venv, lite=self.lite),
            {"step": "not-started"},
        )

    def test_PROVEN_TO_CATCH_each_step_is_named_in_the_installers_order(self):
        self.assertEqual(self.state()["step"], "voice-lite")
        self.lite_ready()
        self.put(os.path.join(self.home, ".torch-attempt"), "1764460800 v1 torch-2.4.1-cpu\n")
        s = self.state()
        self.assertEqual((s["step"], s["of"]), ("torch", 2))
        self.assertEqual(s["tried_at"], "2025-11-30T00:00:00Z")
        self.assertEqual(s["next_try_at"], "2025-12-01T00:00:00Z")
        self.pkg("torch")
        self.assertEqual(self.state()["step"], "openvoice")
        self.pkg("librosa")
        self.assertEqual(self.state()["step"], "openvoice", "librosa alone is not the modules")
        self.pkg("openvoice")
        self.assertEqual(self.state()["step"], "weights")
        conv = os.path.join(self.home, "models", "converter")
        self.put(os.path.join(conv, "config.json"))
        self.assertEqual(self.state()["step"], "weights", "the large file is still missing")
        self.put(os.path.join(conv, "checkpoint.pth"))
        self.assertEqual(self.state()["step"], "server")
        self.assertEqual(self.state(health=lambda: True), {"step": "ready", "of": 6})

    def test_the_measured_speed_rides_out_and_nothing_else_from_status(self):
        self.lite_ready()
        for p in ("torch", "librosa", "openvoice"):
            self.pkg(p)
        conv = os.path.join(self.home, "models", "converter")
        self.put(os.path.join(conv, "config.json"))
        self.put(os.path.join(conv, "checkpoint.pth"))
        self.put(
            os.path.join(self.home, "status.json"),
            json.dumps({"rtf": 0.8312, "at": "2026-11-30T12:00:00Z", "seconds_spent": 9, "note": "/volume1/secret"}),
        )
        s = self.state(health=lambda: True)
        self.assertEqual(s, {"step": "ready", "of": 6, "rtf": 0.83, "measured_at": "2026-11-30T12:00:00Z"})

    def test_PROVEN_TO_CATCH_the_heartbeat_body_carries_the_clone(self):
        body = json.loads(hb.body_of(services=3, voice_clone={"step": "torch", "of": 2}))
        self.assertEqual(body["voice_clone"], {"step": "torch", "of": 2})
        self.assertNotIn("voice_clone", json.loads(hb.body_of(services=3)))

    def test_the_registry_switch_is_read_by_name(self):
        reg = os.path.join(self.tmp, "services.json")
        self.put(reg, json.dumps({"services": [{"name": "voice-clone", "enabled": False}, {"name": "x", "enabled": True}]}))
        self.assertFalse(hb.service_enabled(reg, "voice-clone"))
        self.assertTrue(hb.service_enabled(reg, "x"))
        self.assertTrue(hb.service_enabled(os.path.join(self.tmp, "none.json"), "voice-clone"))


class InstallerReceiptTest(unittest.TestCase):
    """heartbeat-install.sh leaves a receipt on EVERY run (DR-1360, P66).

    Measured 2026-12-07: agent_inbox held zero nas-heartbeat rows since DR-1360
    shipped, and the installer's no-credential branch exited 0 after printing to
    a stdout nobody keeps -- so "ran and found nothing" and "never ran at all"
    were the same observation. These pin the receipt that tells them apart, the
    pattern infra/nas-supabase/install.sh:379 already settled on.
    """

    INSTALLER = os.path.join(_HERE, "heartbeat-install.sh")

    def setUp(self):
        self._dir = tempfile.TemporaryDirectory()
        self.tmp = self._dir.name
        self.addCleanup(self._dir.cleanup)
        self.status = os.path.join(self.tmp, "nas-heartbeat.status")

    def _run(self, script=None, secrets=None, repo=None):
        env = dict(os.environ)
        env.pop("SUPABASE_SERVICE_KEY", None)
        env["HEARTBEAT_STATUS"] = self.status
        env["SUPABASE_SECRETS"] = secrets or os.path.join(self.tmp, "absent.json")
        env["POETECH_REPO"] = repo or os.path.join(self.tmp, "no-such-repo")
        done = subprocess.run(
            ["sh", script or self.INSTALLER],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        )
        out = done.stdout.decode("utf-8", "replace")
        receipt = None
        if os.path.exists(self.status):
            with open(self.status) as fh:
                receipt = fh.read()
        return done.returncode, out, receipt

    def test_no_credential_still_leaves_a_receipt_and_still_exits_zero(self):
        code, out, receipt = self._run()
        self.assertEqual(code, 0, out)  # a credential-less box must not fail the cycle
        self.assertIsNotNone(receipt, "the no-credential run left no receipt: " + out)
        self.assertIn("no credential", receipt)
        self.assertIn("at: ", receipt)

    def test_a_credential_with_no_repo_says_the_clock_never_pulled_it(self):
        secrets = os.path.join(self.tmp, "supabase.json")
        with open(secrets, "w") as fh:
            fh.write('{"service_key":"not-a-real-key"}')
        code, out, receipt = self._run(secrets=secrets)
        self.assertEqual(code, 0, out)
        self.assertIsNotNone(receipt, "the repo-absent run left no receipt: " + out)
        self.assertIn("repo absent", receipt)

    def test_PROVEN_TO_CATCH_the_old_quiet_exit_leaves_nothing_behind(self):
        # The shape that shipped with DR-1360: print, exit 0, no receipt. If
        # these assertions can pass against it, they are not holding the fix.
        old = os.path.join(self.tmp, "old-install.sh")
        with open(old, "w") as fh:
            fh.write(
                '#!/bin/sh\n'
                'SECRETS="${SUPABASE_SECRETS:-/nope}"\n'
                'if [ ! -s "$SECRETS" ] && [ -z "$SUPABASE_SERVICE_KEY" ]; then\n'
                '  echo "nas-heartbeat: no credential - quiet no-op"\n'
                '  exit 0\n'
                'fi\n'
            )
        code, out, receipt = self._run(script=old)
        self.assertEqual(code, 0, out)
        self.assertIn("no credential", out)        # it did say so, to nobody
        self.assertIsNone(receipt)                 # and left no trace at all
