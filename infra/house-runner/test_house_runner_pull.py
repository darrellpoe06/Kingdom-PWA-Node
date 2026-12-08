"""The NAS registers its own runners and arms the lane only after a green proof (DR-1810)."""

import os
import tempfile
import unittest
from unittest import mock

import house_runner_pull as h


class NextMove(unittest.TestCase):
    def test_too_few_runners_registers_first_even_when_armed(self):
        self.assertEqual(h.next_move(0, 4, False, None, 0), h.REGISTER)
        self.assertEqual(h.next_move(3, 4, True, "success", 0), h.REGISTER)

    def test_unproven_runners_ask_for_the_proof(self):
        self.assertEqual(h.next_move(4, 4, False, None, 0), h.PROVE)

    def test_a_running_proof_is_waited_for_not_asked_twice(self):
        self.assertEqual(h.next_move(4, 4, False, "running", 60), h.WAIT)

    def test_the_lane_arms_only_on_a_green_proof(self):
        self.assertEqual(h.next_move(4, 4, False, "success", 60), h.ARM)
        for proof in (None, "running", "failure"):
            self.assertNotEqual(h.next_move(4, 4, False, proof, 60), h.ARM)

    def test_a_red_proof_is_not_asked_again_inside_the_budget(self):
        self.assertEqual(h.next_move(4, 4, False, "failure", 60), h.PROOF_FAILED)
        self.assertEqual(h.next_move(4, 4, False, "failure", h.PROOF_EVERY), h.PROVE)

    def test_armed_and_up_is_done(self):
        self.assertEqual(h.next_move(4, 4, True, None, 0), h.DONE)


class ProofOf(unittest.TestCase):
    def test_a_proof_from_before_the_registration_does_not_count(self):
        runs = [
            {
                "created_at": "2026-12-08T10:00:00Z",
                "status": "completed",
                "conclusion": "success",
            }
        ]
        after = h._epoch("2026-12-08T11:00:00Z")
        self.assertEqual(h.proof_of(runs, after), (None, 0))
        self.assertEqual(h.proof_of(runs, after - 7200)[0], "success")

    def test_epoch_reads_utc(self):
        self.assertEqual(h._epoch("1970-01-02T00:00:00Z"), 86400)
        self.assertEqual(h._epoch(None), 0)


class OnePass(unittest.TestCase):
    def run_pass(self, up, answers):
        calls = []

        def fake_call(method, path, token, body=None):
            calls.append((method, path, body))
            for (m, frag), ans in answers.items():
                if m == method and frag in path:
                    return ans
            return 0, None

        with (
            tempfile.TemporaryDirectory() as home,
            mock.patch.object(h, "call", fake_call),
            mock.patch.object(h, "runners_up", lambda install: up),
            mock.patch.object(h.subprocess, "run") as run,
        ):
            run.return_value = mock.Mock(returncode=0, stdout=b"")
            result = h.one_pass(home, "/x/install.sh", "tok", want=4, now=1000)
            stamped = os.path.exists(os.path.join(home, ".registered-at"))
        return result, calls, run, stamped

    def test_a_token_that_may_not_register_is_named_and_nothing_is_installed(self):
        result, _, run, stamped = self.run_pass(
            0, {("POST", "registration-token"): (403, None)}
        )
        self.assertEqual(result["what"], "refused")
        self.assertIn("Administration", result["why"])
        run.assert_not_called()
        self.assertFalse(stamped)

    def test_the_registration_token_reaches_the_installer_by_environment_only(self):
        result, _, run, stamped = self.run_pass(
            0, {("POST", "registration-token"): (201, {"token": "REGSECRET"})}
        )
        self.assertEqual(result["what"], h.REGISTER)
        args, kwargs = run.call_args
        self.assertNotIn("REGSECRET", " ".join(args[0]))
        self.assertEqual(kwargs["env"]["REG_TOKEN"], "REGSECRET")
        self.assertTrue(stamped)
        self.assertNotIn("REGSECRET", repr(result))

    def test_the_proof_is_asked_without_install_and_without_arming(self):
        result, calls, _, _ = self.run_pass(
            4,
            {
                ("GET", "variables"): (404, None),
                ("GET", "runs"): (200, {"workflow_runs": []}),
                ("POST", "dispatches"): (204, None),
            },
        )
        self.assertEqual(result["what"], h.PROVE)
        body = next(c[2] for c in calls if "dispatches" in c[1])
        self.assertEqual(body["inputs"], {"install": "false", "arm": "false"})

    def test_a_green_proof_sets_the_variable_and_a_red_one_does_not(self):
        def proof(conclusion):
            return self.run_pass(
                4,
                {
                    ("GET", "variables"): (404, None),
                    ("GET", "runs"): (
                        200,
                        {
                            "workflow_runs": [
                                {
                                    "created_at": "2026-12-08T10:00:00Z",
                                    "status": "completed",
                                    "conclusion": conclusion,
                                }
                            ]
                        },
                    ),
                    ("PATCH", "variables"): (404, None),
                    ("POST", "variables"): (201, None),
                },
            )

        with mock.patch.object(
            h.time, "time", lambda: h._epoch("2026-12-08T10:10:00Z")
        ):
            green, calls, _, _ = proof("success")
            red, red_calls, _, _ = proof("failure")
        self.assertEqual(green["what"], h.ARM)
        self.assertTrue(
            [c for c in calls if c[0] == "POST" and c[1].endswith("/actions/variables")]
        )
        self.assertEqual(red["what"], h.PROOF_FAILED)
        self.assertFalse(
            [c for c in red_calls if c[0] in ("POST", "PATCH") and "variables" in c[1]]
        )


if __name__ == "__main__":
    unittest.main()
