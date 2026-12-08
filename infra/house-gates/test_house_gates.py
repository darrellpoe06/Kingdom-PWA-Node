"""Proven-to-catch tests for house_gates: each refusal is shown refusing."""

import json
import os
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import house_gates as hg

CI = """
jobs:
  good:
    defaults: {run: {working-directory: app}}
    steps:
      - uses: actions/checkout@v7
      - name: in app
        run: test -f here.txt
      - name: sees no token
        run: test -z "${GITHUB_TOKEN:-}" && test "$CI" = true
  bad:
    steps:
      - name: fails
        run: |
          echo the-reason
          false
          echo never
      - name: after
        run: "true"
  expr:
    steps:
      - name: reads github
        run: echo ${{ github.sha }}
  svc:
    services: {db: {image: postgres}}
    steps:
      - name: needs db
        run: "true"
  dirty:
    steps:
      - name: writes a tracked file
        run: echo changed > app/here.txt
"""


def sh(cwd, *args):
    subprocess.run(
        args, cwd=cwd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.repo = os.path.join(self.tmp.name, "repo")
        self.out = os.path.join(self.tmp.name, "verdicts")
        self.remote = os.path.join(self.tmp.name, "public.git")
        os.makedirs(os.path.join(self.repo, ".github", "workflows"))
        os.makedirs(os.path.join(self.repo, "app"))
        with open(os.path.join(self.repo, hg.CI_FILE), "w") as fh:
            fh.write(CI)
        with open(os.path.join(self.repo, "app", "here.txt"), "w") as fh:
            fh.write("x\n")
        sh(self.tmp.name, "git", "init", "-q", "--bare", self.remote)
        sh(self.repo, "git", "init", "-q")
        sh(self.repo, "git", "config", "user.email", "t@example.invalid")
        sh(self.repo, "git", "config", "user.name", "t")
        sh(self.repo, "git", "config", "commit.gpgsign", "false")
        sh(self.repo, "git", "remote", "add", "origin", self.remote)
        self.commit("first")

    def commit(self, msg):
        sh(self.repo, "git", "add", "-A")
        sh(self.repo, "git", "commit", "-q", "-m", msg)

    def public_has(self, branch):
        r = subprocess.run(
            ("git", "rev-parse", "--verify", "-q", "refs/heads/" + branch),
            cwd=self.remote,
            check=False,
            stdout=subprocess.PIPE,
        )
        return r.returncode == 0


class Prove(Base):
    def test_a_passing_leg_passes_in_its_directory_with_no_token(self):
        os.environ["GITHUB_TOKEN"] = "must-not-reach-a-step"
        self.addCleanup(os.environ.pop, "GITHUB_TOKEN", None)
        report, path = hg.prove(self.repo, ("good",), self.out)
        self.assertEqual(report["verdict"], hg.PASSED)
        self.assertEqual(report["counts"], {"passed": 2, "failed": 0, "not_run": 1})
        self.assertTrue(path.endswith(hg.tree_of(self.repo) + ".json"))

    def test_a_failing_step_fails_the_verdict_and_stops_the_rest(self):
        report, _ = hg.prove(self.repo, ("good", "bad"), self.out)
        self.assertEqual(report["verdict"], hg.FAILED)
        failed = next(s for s in report["steps"] if s["status"] == "failed")
        self.assertEqual(failed["name"], "fails")
        self.assertIn("the-reason", failed["tail"])
        self.assertNotIn("never", failed["tail"])  # bash -e, as on GitHub
        self.assertEqual(report["steps"][-1]["why"], "an earlier step failed")

    def test_a_step_that_cannot_be_run_faithfully_is_never_called_green(self):
        for leg, why in (
            ("expr", "reads a GitHub expression"),
            ("svc", "the leg needs a service container"),
        ):
            report, _ = hg.prove(self.repo, ("good", leg), self.out)
            self.assertEqual(report["verdict"], hg.PARTIAL)
            self.assertEqual(
                report["steps"][-1],
                {
                    "leg": leg,
                    "name": report["steps"][-1]["name"],
                    "cwd": ".",
                    "status": "not-run",
                    "why": why,
                },
            )

    def test_a_gate_that_changes_tracked_files_fails(self):
        report, _ = hg.prove(self.repo, ("dirty",), self.out)
        self.assertEqual(report["verdict"], hg.FAILED)
        self.assertFalse(report["clean_after"])

    def test_a_step_past_its_budget_fails(self):
        with open(os.path.join(self.repo, hg.CI_FILE), "a") as fh:
            fh.write(
                "  slow:\n    steps:\n      - name: sleeps\n        run: sleep 5\n"
            )
        self.commit("slow")
        report, _ = hg.prove(self.repo, ("slow",), self.out, step_seconds=1)
        self.assertEqual(report["verdict"], hg.FAILED)
        self.assertIn("budget", report["steps"][0]["why"])

    def test_a_leg_that_asks_for_an_image_runs_only_where_the_machine_is_that_image(
        self,
    ):
        with open(os.path.join(self.repo, hg.CI_FILE), "a") as fh:
            fh.write(
                "  img:\n    container: python:3.8\n    steps:\n      - name: s\n        run: 'true'\n"
            )
        self.commit("img")
        report, _ = hg.prove(self.repo, ("img",), self.out)
        self.assertEqual(report["verdict"], hg.PARTIAL)
        self.assertEqual(
            report["steps"][0]["why"], "the leg asks for a container image"
        )
        report, _ = hg.prove(self.repo, ("img",), self.out, on_image=("img",))
        self.assertEqual(report["verdict"], hg.PASSED)

    def test_the_workspace_expression_is_the_checkout_root_and_no_other_is_guessed(
        self,
    ):
        with open(os.path.join(self.repo, hg.CI_FILE), "a") as fh:
            fh.write(
                "  ws:\n    defaults: {run: {working-directory: app}}\n    steps:\n"
                "      - name: root\n        working-directory: ${{ github.workspace }}\n"
                "        run: test -d app\n"
                "      - name: other\n        working-directory: ${{ runner.temp }}\n"
                "        run: 'true'\n"
            )
        self.commit("ws")
        report, _ = hg.prove(self.repo, ("ws",), self.out)
        self.assertEqual([s["status"] for s in report["steps"]], ["passed", "not-run"])
        self.assertEqual(
            report["steps"][1]["why"], "its directory reads a GitHub expression"
        )

    def test_a_machine_whose_tool_is_not_the_pinned_version_fails_before_any_step(self):
        with open(os.path.join(self.repo, hg.CI_FILE), "a") as fh:
            fh.write(
                "  pin:\n    steps:\n      - uses: actions/setup-python@v7\n"
                "        with: {python-version: '2.1'}\n      - name: s\n        run: 'true'\n"
            )
        self.commit("pin")
        report, _ = hg.prove(self.repo, ("pin",), self.out)
        self.assertEqual(report["verdict"], hg.FAILED)
        self.assertIn("the gate pins 2.1", report["steps"][0]["why"])
        self.assertEqual(report["steps"][1]["status"], "not-run")
        here = f"{sys.version_info[0]}.{sys.version_info[1]}"
        self.assertEqual(hg.toolchain_fault((sys.executable, "--version"), here), "")
        self.assertEqual(
            hg.toolchain_fault((sys.executable, "--version"), here.split(".")[0]), ""
        )
        self.assertIn("no nosuchtool", hg.toolchain_fault(("nosuchtool",), "1"))

    def test_an_unknown_leg_is_refused(self):
        with self.assertRaises(SystemExit):
            hg.plan(os.path.join(self.repo, hg.CI_FILE), ("nope",))


class Publish(Base):
    def refused(self, legs=("good",), **kw):
        with self.assertRaises(hg.Refused) as ctx:
            hg.publish(self.repo, self.out, "origin", "work", legs, **kw)
        self.assertFalse(self.public_has("work"))
        return str(ctx.exception)

    def test_nothing_is_public_before_a_verdict(self):
        self.assertIn("has not been proven", self.refused())

    def test_a_passed_verdict_publishes_that_exact_tree(self):
        hg.prove(self.repo, ("good",), self.out)
        hg.publish(self.repo, self.out, "origin", "work", ("good",))
        self.assertTrue(self.public_has("work"))

    def test_a_failed_verdict_is_not_published(self):
        hg.prove(self.repo, ("good", "bad"), self.out)
        self.assertIn("'failed'", self.refused(("good", "bad")))

    def test_a_partial_verdict_is_not_published_unless_asked(self):
        hg.prove(self.repo, ("good", "expr"), self.out)
        self.assertIn("'partial'", self.refused(("good", "expr")))
        hg.publish(
            self.repo, self.out, "origin", "work", ("good", "expr"), allow_partial=True
        )
        self.assertTrue(self.public_has("work"))

    def test_a_commit_made_after_the_verdict_is_not_published(self):
        hg.prove(self.repo, ("good",), self.out)
        with open(os.path.join(self.repo, "app", "here.txt"), "w") as fh:
            fh.write("y\n")
        self.assertIn("never saw", self.refused())
        self.commit("second")
        self.assertIn("has not been proven", self.refused())

    def test_a_verdict_that_skipped_a_needed_leg_is_not_published(self):
        hg.prove(self.repo, ("good",), self.out)
        self.assertIn("did not run: bad", self.refused(("good", "bad")))

    def test_a_forged_or_stale_verdict_file_is_not_published(self):
        report, path = hg.prove(self.repo, ("good", "bad"), self.out)
        report["verdict"] = hg.PASSED
        report["ci_sha256"] = "0" * 64
        with open(path, "w") as fh:
            json.dump(report, fh)
        self.assertIn("gate file changed", self.refused(("good", "bad")))


if __name__ == "__main__":
    unittest.main()
