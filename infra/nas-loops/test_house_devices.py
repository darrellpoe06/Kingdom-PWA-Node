#!/usr/bin/env python3
"""house-devices: the house says which machines it can still reach (DR-1882).

Every test runs with no tailscaled, no network and no bell: the reader, the
probes and the bell are handed in. PROVEN TO CATCH is marked on the tests that
fail when the rule they hold is taken out.
"""

import importlib.util
import json
import os
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location(
    "house_devices", os.path.join(HERE, "house-devices.py")
)
hd = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(hd)

NOW = 1_800_000_000.0
EXPECTED = {
    "tower": {"dark_after_minutes": 60, "what": "It writes lessons"},
    "churchnas": {"dark_after_minutes": 1440, "what": "It is the second copy site"},
}


def status(**peers):
    """A `tailscale status --json` shape. peers: host=(online, minutes_since_seen or None)."""
    out = {}
    for i, (host, (online, ago)) in enumerate(sorted(peers.items())):
        seen = (
            "0001-01-01T00:00:00Z"
            if ago is None
            else hd.datetime.fromtimestamp(NOW - ago * 60, hd.timezone.utc).strftime(
                "%Y-%m-%dT%H:%M:%S.123Z"
            )
        )
        out[f"nodekey:{i}"] = {
            "HostName": host.upper() if i % 2 else host,
            "Online": online,
            "LastSeen": seen,
        }
    return {"Self": {"HostName": "poetech"}, "Peer": out}


def _state(home):
    with open(os.path.join(home, "state.json"), encoding="utf-8") as f:
        return json.load(f)


class Bell:
    def __init__(self, ok=True):
        self.ok, self.rang = ok, []

    def __call__(self, title, message):
        self.rang.append((title, message))
        return (True, "") if self.ok else (False, "connection refused")


def run(home, st, bell, now=NOW, config=None, name_ok=True, road_ok=True, sockets=None):
    cfg = (
        config
        if config is not None
        else {
            "expected": EXPECTED,
            "probes": {
                "names": {"github": "github.com"},
                "roads": {"tower-models": "http://t/api"},
            },
        }
    )
    reader = (
        (lambda: (st, ""))
        if st is not None
        else (lambda: (None, "tailscale status exit 1: stopped"))
    )
    return hd.one_pass(
        home,
        cfg,
        now=now,
        status_reader=reader,
        bell=bell,
        name_probe=lambda host: (
            name_ok,
            "" if name_ok else "gaierror: Temporary failure in name resolution",
        ),
        http_probe=lambda url: (road_ok, "" if road_ok else "URLError: timed out"),
        socket_count=lambda: sockets,
    )


class Judging(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.home = self.tmp.name

    def tearDown(self):
        self.tmp.cleanup()

    def test_every_machine_up_rings_nothing_and_says_ok(self):
        bell = Bell()
        led = run(
            self.home,
            status(tower=(True, 0), churchnas=(True, 0), phone=(True, 0)),
            bell,
        )
        self.assertEqual(
            (led["what"], led["dark"], led["rings"], bell.rang), ("ok", [], 0, [])
        )
        self.assertTrue(os.path.exists(os.path.join(self.home, "last-run.json")))

    def test_PROVEN_TO_CATCH_a_machine_dark_past_its_limit_rings_once_and_only_once(
        self,
    ):
        bell = Bell()
        st = status(tower=(False, 90), churchnas=(True, 0))
        led = run(self.home, st, bell)
        self.assertEqual(led["dark"], ["tower"])
        self.assertEqual(len(bell.rang), 1)
        self.assertIn("tower has been dark for 90 min", bell.rang[0][0])
        self.assertIn("It writes lessons.", bell.rang[0][1])
        # The next four cycles, still dark: the family is not rung again.
        for i in range(1, 5):
            run(self.home, st, bell, now=NOW + i * 900)
        self.assertEqual(len(bell.rang), 1)

    def test_PROVEN_TO_CATCH_a_machine_inside_its_limit_is_listed_and_not_rung(self):
        bell = Bell()
        led = run(self.home, status(tower=(False, 20), churchnas=(False, 600)), bell)
        self.assertEqual(sorted(led["dark"]), ["churchnas", "tower"])
        self.assertEqual(bell.rang, [])

    def test_the_first_pass_takes_tailscales_own_last_seen_so_187_days_is_said_as_187_days(
        self,
    ):
        bell = Bell()
        run(self.home, status(tower=(True, 0), churchnas=(False, 187 * 1440)), bell)
        self.assertEqual(len(bell.rang), 1)
        self.assertIn("churchnas has been dark for 187 days", bell.rang[0][0])

    def test_PROVEN_TO_CATCH_offline_with_no_last_seen_starts_the_clock_now_never_an_invented_outage(
        self,
    ):
        bell = Bell()
        st = status(tower=(False, None), churchnas=(True, 0))
        run(self.home, st, bell)
        self.assertEqual(bell.rang, [])
        run(self.home, st, bell, now=NOW + 59 * 60)
        self.assertEqual(bell.rang, [])
        run(self.home, st, bell, now=NOW + 61 * 60)
        self.assertEqual(len(bell.rang), 1)
        self.assertIn("61 min", bell.rang[0][0])

    def test_a_machine_that_comes_back_rings_once_and_is_forgotten(self):
        bell = Bell()
        run(self.home, status(tower=(False, 90), churchnas=(True, 0)), bell)
        run(
            self.home,
            status(tower=(True, 0), churchnas=(True, 0)),
            bell,
            now=NOW + 1800,
        )
        self.assertEqual([t for t, _ in bell.rang][1], "tower is back")
        run(
            self.home,
            status(tower=(True, 0), churchnas=(True, 0)),
            bell,
            now=NOW + 2700,
        )
        self.assertEqual(len(bell.rang), 2)
        self.assertEqual(_state(self.home)["devices"], {})

    def test_a_back_ring_is_only_for_a_machine_the_family_was_rung_about(self):
        bell = Bell()
        run(self.home, status(tower=(False, 10), churchnas=(True, 0)), bell)
        run(
            self.home, status(tower=(True, 0), churchnas=(True, 0)), bell, now=NOW + 900
        )
        self.assertEqual(bell.rang, [])

    def test_PROVEN_TO_CATCH_a_machine_nobody_expects_is_listed_and_never_rung(self):
        bell = Bell()
        led = run(
            self.home,
            status(tower=(True, 0), churchnas=(True, 0), phone=(False, 99999)),
            bell,
        )
        self.assertEqual((led["dark"], bell.rang), ([], []))
        self.assertIn(
            {
                "host": "phone",
                "state": "dark",
                "minutes": 99999,
                "expected": False,
                "listed": True,
            },
            led["devices"],
        )

    def test_PROVEN_TO_CATCH_an_expected_machine_gone_from_the_list_is_dark_not_absent(
        self,
    ):
        bell = Bell()
        st = status(tower=(True, 0))  # churchnas removed from the tailnet
        led = run(self.home, st, bell)
        self.assertEqual(led["dark"], ["churchnas"])
        run(self.home, st, bell, now=NOW + 1441 * 60)
        self.assertEqual(len(bell.rang), 1)
        self.assertIn("no longer on the tailnet's list", bell.rang[0][1])

    def test_host_names_match_whatever_their_case(self):
        led = run(self.home, status(tower=(True, 0), churchnas=(True, 0)), Bell())
        self.assertEqual(
            sorted(d["host"] for d in led["devices"]), ["churchnas", "tower"]
        )


class Unknown(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.home = self.tmp.name

    def tearDown(self):
        self.tmp.cleanup()

    def test_PROVEN_TO_CATCH_an_unreadable_device_list_is_no_status_never_ok_and_forgets_nothing(
        self,
    ):
        bell = Bell()
        run(self.home, status(tower=(False, 90), churchnas=(True, 0)), bell)
        before = _state(self.home)["devices"]
        led = run(self.home, None, bell, now=NOW + 900)
        self.assertEqual(led["what"], "no-status")
        self.assertIn("stopped", led["error"])
        self.assertNotIn("dark", led)
        self.assertEqual(_state(self.home)["devices"], before)
        self.assertEqual(
            len(bell.rang), 1
        )  # no second ring for the tower, no "back" either

    def test_PROVEN_TO_CATCH_a_dead_bell_leaves_the_ring_owed(self):
        dead, live = Bell(ok=False), Bell()
        st = status(tower=(False, 90), churchnas=(True, 0))
        led = run(self.home, st, dead)
        self.assertEqual((led["rings"], led["delivered"]), (1, 0))
        self.assertEqual(led["bell"][0]["why"], "connection refused")
        run(self.home, st, live, now=NOW + 900)
        self.assertEqual(len(live.rang), 1)

    def test_a_torn_or_missing_config_rings_about_no_machine(self):
        self.assertEqual(hd.load_config(os.path.join(self.home, "absent.json")), {})
        bad = os.path.join(self.home, "bad.json")
        with open(bad, "w") as f:
            f.write("{ torn")
        self.assertEqual(hd.load_config(bad), {})
        bell = Bell()
        led = run(self.home, status(tower=(False, 9999)), bell, config={})
        self.assertEqual((led["what"], bell.rang), ("ok", []))


class Roads(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.home = self.tmp.name

    def tearDown(self):
        self.tmp.cleanup()

    def test_PROVEN_TO_CATCH_this_box_losing_name_lookup_rings_once_and_says_road_down(
        self,
    ):
        bell = Bell()
        up = status(tower=(True, 0), churchnas=(True, 0))
        led = run(self.home, up, bell, name_ok=False)
        self.assertEqual(led["what"], "road-down")
        self.assertIn(
            "Temporary failure in name resolution", led["roads"]["name:github"]
        )
        self.assertEqual(len(bell.rang), 1)
        self.assertIn("name:github", bell.rang[0][0])
        run(self.home, up, bell, now=NOW + 900, name_ok=False)
        self.assertEqual(len(bell.rang), 1)
        led = run(self.home, up, bell, now=NOW + 1800)
        self.assertEqual(
            (led["what"], bell.rang[1][0]), ("ok", "The NAS road 'name:github' is back")
        )

    def test_the_tower_road_down_is_named_with_its_reason(self):
        bell = Bell()
        led = run(
            self.home, status(tower=(True, 0), churchnas=(True, 0)), bell, road_ok=False
        )
        self.assertEqual(led["roads"]["road:tower-models"], "URLError: timed out")
        self.assertIn("timed out", bell.rang[0][1])

    def test_PROVEN_TO_CATCH_udp_sockets_past_the_limit_ring_once_before_names_fail(
        self,
    ):
        cfg = {"expected": {}, "probes": {"udp_sockets_max": 8000}}
        bell = Bell()
        led = run(self.home, status(tower=(True, 0)), bell, config=cfg, sockets=372)
        self.assertEqual((led["what"], led["udp_sockets"], bell.rang), ("ok", 372, []))
        led = run(
            self.home,
            status(tower=(True, 0)),
            bell,
            config=cfg,
            sockets=35729,
            now=NOW + 900,
        )
        self.assertEqual(led["what"], "road-down")
        self.assertIn(
            "35729 UDP sockets in use, over the limit of 8000", bell.rang[0][1]
        )
        run(
            self.home,
            status(tower=(True, 0)),
            bell,
            config=cfg,
            sockets=36000,
            now=NOW + 1800,
        )
        self.assertEqual(len(bell.rang), 1)

    def test_an_unreadable_socket_count_judges_nothing(self):
        cfg = {"expected": {}, "probes": {"udp_sockets_max": 8000}}
        led = run(self.home, status(tower=(True, 0)), Bell(), config=cfg, sockets=None)
        self.assertEqual(led["what"], "ok")
        self.assertNotIn("udp_sockets", led)
        self.assertIsNone(hd.udp_sockets(os.path.join(self.home, "absent")))
        good = os.path.join(self.home, "sockstat")
        with open(good, "w") as f:
            f.write(
                "sockets: used 900\nTCP: inuse 40 orphan 0\nUDP: inuse 372 mem 3189\n"
            )
        self.assertEqual(hd.udp_sockets(good), 372)

    def test_a_pass_never_rings_more_than_its_budget(self):
        many = {f"m{i}": {"dark_after_minutes": 1} for i in range(9)}
        bell = Bell()
        led = run(
            self.home,
            status(**{h: (False, 50) for h in many}),
            bell,
            config={"expected": many},
        )
        self.assertEqual(led["rings"], 9)
        self.assertEqual(len(bell.rang), hd.MAX_RINGS)


class Pieces(unittest.TestCase):
    def test_spans_read_as_a_person_says_them(self):
        self.assertEqual(
            [hd.span(m) for m in (5, 119, 120, 2879, 2880, 187 * 1440)],
            ["5 min", "119 min", "2 hours", "47 hours", "2 days", "187 days"],
        )

    def test_the_shipped_config_parses_and_names_only_lower_case_hosts_with_limits(
        self,
    ):
        cfg = hd.load_config(os.path.join(HERE, "house-devices.json"))
        self.assertTrue(cfg["expected"])
        for host, rule in cfg["expected"].items():
            self.assertEqual(host, host.lower())
            self.assertGreater(int(rule["dark_after_minutes"]), 0)
            self.assertTrue(rule["what"])

    def test_the_bell_goes_only_to_the_pinned_family_topic(self):
        self.assertTrue(hd.NTFY_URL.endswith("/darrell"))
        seen = {}

        class R:
            status = 200

            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

        def opener(req, timeout=0):
            seen.update(
                url=req.full_url, title=req.get_header("X-title"), body=req.data
            )
            return R()

        self.assertEqual(hd.push("t", "m", opener=opener), (True, ""))
        self.assertEqual(
            (seen["url"], seen["title"], seen["body"]), (hd.NTFY_URL, "t", b"m")
        )

    def test_a_status_command_that_fails_is_a_reason_not_a_crash(self):
        def boom(*a, **k):
            raise FileNotFoundError("no tailscale here")

        st, why = hd.read_status(run=boom)
        self.assertIsNone(st)
        self.assertIn("no tailscale here", why)


if __name__ == "__main__":
    unittest.main()
