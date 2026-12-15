#!/usr/bin/env python3
"""clock-guard.sh proofs (DR-1892): it puts the clock back only when it is
missing, and it repairs the Tailscale interface at most once per brake window."""

import os
import shutil
import subprocess
import tempfile
import time
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
GUARD = os.path.join(HERE, "clock-guard.sh")


def _read(path):
    if not os.path.exists(path):
        return ""
    with open(path) as fh:
        return fh.read()


CLOCK = "*/15\t*\t*\t*\t*\troot\tnode run.mjs --loop=services-sync\n"


class Guard(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.mkdtemp(prefix="clock-guard-")
        self.addCleanup(shutil.rmtree, self.home, True)
        self.crontab = os.path.join(self.home, "crontab")
        self.installer = os.path.join(self.home, "install.sh")
        with open(self.installer, "w", newline="\n") as fh:
            fh.write('printf "%s" "$CLOCK_LINE" >> "$CLOCK_GUARD_CRONTAB"\n')

    def run_guard(self, crontab_text, has_tailnet="true", repair=None):
        with open(self.crontab, "w", newline="\n") as fh:
            fh.write(crontab_text)
        repaired = os.path.join(self.home, "repaired")
        env = dict(
            os.environ,
            CLOCK_GUARD_CRONTAB=self.crontab.replace("\\", "/"),
            CLOCK_GUARD_HOME=self.home.replace("\\", "/"),
            CLOCK_GUARD_INSTALLER=self.installer.replace("\\", "/"),
            CLOCK_GUARD_HAS_TAILNET=has_tailnet,
            CLOCK_GUARD_REPAIR=repair
            or "echo x >> '{}'".format(repaired.replace("\\", "/")),
            CLOCK_LINE=CLOCK,
        )
        done = subprocess.run(
            ["sh", GUARD],
            env=env,
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )
        self.assertEqual(done.returncode, 0, done.stderr)
        said = _read(os.path.join(self.home, "clock-guard.log"))
        return _read(self.crontab), said, len(_read(repaired).split())

    def test_PROVEN_TO_CATCH_a_wiped_clock_is_put_back(self):
        text, said, _ = self.run_guard("0 3 * * * root synoschedtask --run id=11\n")
        self.assertIn("run.mjs --loop=services-sync", text)
        self.assertIn("clock was missing; restored", said)

    def test_a_clock_that_is_there_is_left_alone(self):
        text, said, repairs = self.run_guard(CLOCK)
        self.assertEqual((text, said, repairs), (CLOCK, "", 0))

    def test_a_failed_installer_is_said_plainly(self):
        with open(self.installer, "w", newline="\n") as fh:
            fh.write("exit 3\n")
        _, said, _ = self.run_guard("")
        self.assertIn("install-clock.sh FAILED", said)

    def test_PROVEN_TO_CATCH_a_missing_interface_is_repaired_once_per_window(self):
        _, said, repairs = self.run_guard(CLOCK, has_tailnet="false")
        self.assertEqual(repairs, 1)
        self.assertIn("STILL MISSING", said)
        _, _, repairs = self.run_guard(CLOCK, has_tailnet="false")
        self.assertEqual(
            repairs, 1, "the brake: a second fire inside the window restarts nothing"
        )

    def test_an_old_stamp_lets_the_repair_run_again(self):
        with open(os.path.join(self.home, "tailnet-guard.stamp"), "w") as fh:
            fh.write(str(int(time.time()) - 21601))
        _, _, repairs = self.run_guard(CLOCK, has_tailnet="false")
        self.assertEqual(repairs, 1)

    def test_a_repair_that_works_says_restored(self):
        flag = os.path.join(self.home, "up").replace("\\", "/")
        _, said, _ = self.run_guard(
            CLOCK, has_tailnet=f"test -e '{flag}'", repair=f"touch '{flag}'"
        )
        self.assertIn("tailscale0 was missing; restored", said)


if __name__ == "__main__":
    unittest.main()
