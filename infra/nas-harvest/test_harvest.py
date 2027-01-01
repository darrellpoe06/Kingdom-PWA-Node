#!/usr/bin/env python3
"""The house reads its own services (DR-2650): what is owed is read once, by the app's own rules, and it stops on its clock."""

import json
import os
import shutil
import subprocess
import unittest

import harvest

HERE = os.path.dirname(os.path.abspath(__file__))


class Harvest(unittest.TestCase):
    def test_reads_until_nothing_is_owed(self):
        pages = [[{"video_id": "a"}, {"video_id": "b"}], [{"video_id": "c"}], []]
        kept = []

        def call(name, args):
            if name == "service_harvest_owed":
                self.assertEqual(args, {"p_rules": 3, "p_limit": harvest.PAGE})
                return pages.pop(0)
            kept.extend(args["p_rows"])
            return len(args["p_rows"])

        self.assertEqual(harvest.run(call, lambda o: o, 3), (3, False))
        self.assertEqual(len(kept), 3)

    def test_stops_on_its_clock_and_says_there_is_more(self):
        t = [0]
        n = [0]

        def call(name, args):
            if name == "service_harvest_owed":
                n[0] += 1
                return [{"video_id": str(n[0])}]
            t[0] += 60
            return 1

        self.assertEqual(
            harvest.run(call, lambda o: o, 1, wall_s=100, now=lambda: t[0]), (2, True)
        )

    def test_never_goes_round(self):
        with self.assertRaises(RuntimeError):
            harvest.run(
                lambda n, a: [{"video_id": "a"}] if n == "service_harvest_owed" else 1,
                lambda o: o,
                1,
            )

    @unittest.skipUnless(shutil.which("node"), "no node here")
    def test_the_apps_own_rules_read_it_on_this_machine(self):
        node = shutil.which("node")
        self.assertGreaterEqual(int(harvest.ask_node(node, ["--rules"])), 1)
        words = [[i * 10, "and the people had a mind to work"] for i in range(20)] + [
            [300, "turn with me to Nehemiah chapter 6 verse 3"]
        ]
        out = json.loads(
            harvest.ask_node(
                node,
                [],
                json.dumps(
                    [
                        {
                            "instance_id": "i",
                            "video_id": "v",
                            "words_at": "x",
                            "segments": words,
                            "text": "",
                            "songs": 0,
                        }
                    ]
                ).encode(),
            )
        )
        self.assertIn(
            {"k": "scripture", "at": 300, "w": "Nehemiah 6:3", "ref": "Nehemiah 6:3"},
            out[0]["moments"],
        )
        self.assertEqual(out[0]["harvests"]["songs"]["status"], "na")

    def test_the_road_ends_well_when_there_is_no_node(self):
        r = subprocess.run(
            ["/bin/sh", "-n", os.path.join(HERE, "install.sh")], check=False
        )
        self.assertEqual(r.returncode, 0)


if __name__ == "__main__":
    unittest.main()
