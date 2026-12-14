"""The LEFT tower's runner installer (DR-1822).

Two kinds of test. The static ones read install-tower.ps1 and always run. The
live ones run the script under PowerShell against a real Docker daemon with a
stand-in runner image; they run only with HOUSE_RUNNER_LIVE=1, because they
need a daemon and a PowerShell image the required check does not carry.

    HOUSE_RUNNER_LIVE=1 python3 -m unittest test_install_tower -v
"""

import os
import re
import shutil
import subprocess
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "install-tower.ps1")
PWSH_IMAGE = os.environ.get(
    "HOUSE_RUNNER_PWSH_IMAGE", "mcr.microsoft.com/powershell:lts-ubuntu-22.04"
)
STANDIN = "standin-runner:test"
LIVE = os.environ.get("HOUSE_RUNNER_LIVE") == "1"


def source():
    with open(SCRIPT, "rb") as fh:
        return fh.read()


def code_lines():
    """The script's lines with comments and single-quoted strings removed."""
    out = []
    for line in source().decode("ascii").splitlines():
        line = re.sub(r"'[^']*'", "''", line)
        out.append(line.split("#", 1)[0])
    return out


class TheScriptIsSafeToPaste(unittest.TestCase):
    def test_ascii_only(self):
        self.assertEqual([b for b in source() if b > 127], [])

    def test_nothing_newer_than_powershell_5(self):
        code = "\n".join(code_lines())
        for newer in (
            "&&",
            "||",
            "??",
            "?.",
            "-SkipHttpErrorCheck",
            "ForEach-Object -Parallel",
        ):
            self.assertNotIn(newer, code, newer)
        self.assertIsNone(re.search(r"\?\s+[^:\n]+\s+:\s", code), "a ternary")

    def test_the_token_is_never_an_argument_a_file_or_a_printed_line(self):
        text = source().decode("ascii")
        params = text[text.index("param(") : text.index("$ErrorActionPreference")]
        self.assertNotIn("Token", params)
        for writer in (
            "Out-File",
            "Set-Content",
            "Add-Content",
            "Export-",
            "Start-Transcript",
        ):
            self.assertNotIn(writer, text, writer)
        for line in code_lines():
            # No statement that prints may name the variable.
            self.assertNotRegex(line, r"(Write-\w+|Say)\b[^;{}]*REG_TOKEN", line)
        # It rides the registering container's environment by NAME, never by value.
        self.assertIn("'-e', 'REG_TOKEN')", text)
        self.assertNotIn("REG_TOKEN=", text)

    def test_only_the_registering_container_is_given_the_token(self):
        text = source().decode("ascii")
        self.assertEqual(text.count("'-e', 'REG_TOKEN'"), 1)
        start = text[text.index("$flags = @('-d'") :]
        self.assertNotIn("REG_TOKEN", start[: start.index("./run.sh")])

    def test_up_proves_the_machine_before_it_registers(self):
        text = source().decode("ascii")
        up = text[text.index("'up' {") : text.index("'start' {")]
        self.assertLess(up.index("Test-Host"), up.index("config.sh"))
        self.assertIn("exit 6", up[: up.index("config.sh")])

    def test_a_runner_lives_at_the_same_path_on_the_docker_host(self):
        text = source().decode("ascii")
        self.assertIn("'/volumes/' + $volume + '/_data'", text)
        self.assertIn("($volume + ':' + $dir), '-w', $dir", text)
        self.assertNotRegex(text, r"-v', *'[A-Za-z]:\\")

    def test_say_does_not_feed_a_function_s_return_value(self):
        text = source().decode("ascii")
        say = text[text.index("function Say") :].splitlines()[0]
        self.assertIn("Write-Host", say)


@unittest.skipUnless(
    LIVE, "set HOUSE_RUNNER_LIVE=1 with a Docker daemon to run the live tests"
)
class TheScriptRunsAgainstDocker(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.docker = shutil.which("docker")
        ctx = tempfile.mkdtemp()
        shutil.copy(cls.docker, os.path.join(ctx, "docker"))
        with open(os.path.join(ctx, "config.sh"), "w") as fh:
            fh.write(
                '#!/bin/bash\ntok=""; args="$*"\n'
                'while [ $# -gt 0 ]; do [ "$1" = "--token" ] && tok="$2"; shift; done\n'
                '[ "$tok" = "GOODTOKEN" ] || exit 1\n'
                'echo "${args//GOODTOKEN/<token>}" > .runner\n'
            )
        with open(os.path.join(ctx, "run.sh"), "w") as fh:
            fh.write("#!/bin/bash\necho started > .started\nexec sleep 600\n")
        for name in ("config.sh", "run.sh"):
            os.chmod(os.path.join(ctx, name), 0o755)
        with open(os.path.join(ctx, "Dockerfile"), "w") as fh:
            fh.write("FROM " + PWSH_IMAGE + "\n")
            fh.write(
                "COPY docker /usr/bin/docker\nCOPY config.sh run.sh /home/runner/\n"
            )
        subprocess.run(
            [cls.docker, "build", "-q", "-t", STANDIN, ctx],
            check=True,
            capture_output=True,
        )
        shutil.rmtree(ctx)
        cls.clean()

    @classmethod
    def tearDownClass(cls):
        cls.clean()

    @classmethod
    def clean(cls):
        for i in ("1", "2", "3", "probe"):
            subprocess.run(
                [cls.docker, "rm", "-f", "tower-runner-" + i],
                capture_output=True,
                check=False,
            )
            subprocess.run(
                [cls.docker, "volume", "rm", "tower-runner-" + i],
                capture_output=True,
                check=False,
            )

    def ps1(self, *args, env=None, image=STANDIN):
        cmd = [
            self.docker,
            "run",
            "--rm",
            "-v",
            "/var/run/docker.sock:/var/run/docker.sock",
            "-v",
            HERE + ":/s:ro",
            "-e",
            "HOUSE_RUNNER_IMAGE=" + image,
        ]
        for k, v in (env or {}).items():
            cmd += ["-e", k + "=" + v]
        cmd += [
            STANDIN,
            "pwsh",
            "-NoProfile",
            "-NonInteractive",
            "-File",
            "/s/install-tower.ps1",
        ]
        r = subprocess.run(
            cmd + list(args),
            capture_output=True,
            text=True,
            stdin=subprocess.DEVNULL,
            check=False,
        )
        return r.returncode, r.stdout + r.stderr

    def names(self):
        r = subprocess.run(
            [self.docker, "ps", "-a", "--format", "{{.Names}}"],
            capture_output=True,
            text=True,
            check=False,
        )
        return sorted(n for n in r.stdout.split() if n.startswith("tower-runner-"))

    def test_1_the_proof_passes_here_and_fails_where_a_job_could_not_see_the_files(
        self,
    ):
        code, out = self.ps1("prove")
        self.assertEqual(code, 0, out)
        self.assertIn("proof passed", out)
        code, out = self.ps1("prove", image=PWSH_IMAGE)  # no Docker client inside
        self.assertEqual(code, 6, out)
        self.assertIn("proof FAILED", out)
        self.assertEqual(self.names(), [])

    def test_2_a_refused_token_registers_and_starts_nothing(self):
        code, out = self.ps1("up", "2", env={"REG_TOKEN": "WRONG"})
        self.assertEqual(code, 5, out)
        self.assertNotIn("WRONG", out)
        self.assertEqual(self.names(), [])

    def test_3_no_token_and_no_prompt_is_its_own_refusal(self):
        code, out = self.ps1("up", "1")
        self.assertEqual(code, 7, out)
        self.assertEqual(self.names(), [])

    def test_4_up_registers_starts_and_keeps_the_token_out_of_the_runners(self):
        code, out = self.ps1(
            "up", "2", env={"REG_TOKEN": "GOODTOKEN", "HOUSE_RUNNER_CPUS": "1.5"}
        )
        self.assertEqual(code, 0, out)
        self.assertNotIn("GOODTOKEN", out)
        self.assertEqual(self.names(), ["tower-runner-1", "tower-runner-2"])
        seen = subprocess.run(
            [self.docker, "inspect", "tower-runner-1", "tower-runner-2"],
            capture_output=True,
            text=True,
            check=False,
        ).stdout
        self.assertNotIn("GOODTOKEN", seen)
        self.assertIn('"NanoCpus": 1500000000', seen)
        self.assertIn('"Name": "unless-stopped"', seen)
        files = subprocess.run(
            [self.docker, "exec", "tower-runner-1", "cat", ".runner", ".started"],
            capture_output=True,
            text=True,
            check=False,
        ).stdout
        self.assertIn("--name tower-runner-1 --labels house", files)
        self.assertIn("started", files)
        self.assertNotIn("GOODTOKEN", files)

    def test_5_a_second_up_needs_no_token_and_stop_stops_them(self):
        code, out = self.ps1("up", "2")
        self.assertEqual(code, 0, out)
        code, out = self.ps1("stop")
        self.assertEqual(code, 0, out)
        code, out = self.ps1("status")
        self.assertEqual(out.count("Exited"), 2, out)
        self.assertEqual(self.ps1("nonsense")[0], 2)


if __name__ == "__main__":
    unittest.main()
