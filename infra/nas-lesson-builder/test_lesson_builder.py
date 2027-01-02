#!/usr/bin/env python3
"""
The proofs for the NAS lesson builder (DR-0669). Run from this directory:

    python3 -m unittest test_lesson_builder -v

Stdlib only (the repo's Python test convention: ci.yml runs unittest). Every
brake, the verse re-verification, the identical-prompt rule, the modes, the
never-auto-replace rule for backfill and the decision stage are each FIRED by
a test, and each has a proven-to-catch case (DR-0076 s3).
"""
import json
import re
import os
import signal
import shutil
import subprocess
import sys
import tempfile
import types
import threading
import time
import datetime
import unittest
from unittest import mock
import unittest.mock

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)

import lesson_builder as lb  # noqa: E402
import lesson_gates as gates  # noqa: E402
import lesson_writer as lw  # noqa: E402

lb.PEOPLE_IN_BUILD = False  # these suites count a writer's calls; test_lesson_people.py proves this part


CORPUS = gates.Corpus(REPO)
# The fixtures below are small on purpose; the depth floors are proven on
# their own (Gates.test_PROVEN_TO_CATCH_a_thin_draft_fails_the_standard_floors).
STANDARD_FLOORS = dict(gates.FLOORS)
gates.FLOORS.update(lesson_words=50, band_words=20, spans=5, quiz=4, talkingPoints=4, benefits=6)
CLOSE = lw.CLOSING_LINE


def v(book, c, n):
    return CORPUS.verse_text(book, c, n)


def q(book, c, n, span=None):
    """A quotation with its reference, straight from the corpus."""
    t = span or v(book, c, n)
    return '"{}" ({} {}:{})'.format(t, book, c, n)


# Every lesson sends you to someone (DR-0733): its OWN prompts in all three
# directions, on the lesson and on every band, or the talk-together gate refuses it.
TALK = ("TALK ABOUT IT TOGETHER. Parents, ask your children what this lesson shows about Yahweh and listen to the end "
        "before you teach. Children, ask your mom or dad what the Keeper has kept them from. Friends, tell each other "
        "one verse from this lesson and ask what you did with it.")

def make_lesson(drift=False, title="The Keeper Never Sleeps — the Watch, the Scale, and the Proof"):
    """A writer's draft built from real KJV text (so the gates pass unless we
    break it on purpose)."""
    keeper = q("Psalms", 121, 4)
    if drift == "unfixable":
        # Words that are not this verse at all, under its reference: no editor
        # may overwrite them with the verse (DR-1710 RESTORE_MIN_RUN), so the
        # verse gate must still refuse them.
        keeper = '"The watchman on the wall never closes his eyes at night" (Psalms 121:4)'
    elif drift:
        keeper = keeper.replace("slumber", "rest")
    scale = q("Proverbs", 20, 10)
    prove = q("1 Thessalonians", 5, 21)
    love = q("John", 3, 16)

    def band(label, extra):
        return ("The Keeper Never Sleeps: the watch, the scale, and the proof. {} Yahweh keeps His people: {}. "
                "He weighs with one scale: {}. We test what we hear: {}. {} {} {}").format(label, keeper, scale, prove, extra, TALK, CLOSE)
    return {
        "verdict": "lesson", "placement": "living-lessons", "title": title,
        "slug": "the-keeper-never-sleeps-the-watch-the-scale-and-the-proof",
        "bigIdea": "THE KEEPER NEVER SLEEPS. Darrell spoke this lesson. " + keeper,
        "inApp": "Yahweh keeps watch while we sleep. Read Psalm 121 this week.",
        "anchor": {"ref": "Psalms 121:4; Proverbs 20:10; 1 Thessalonians 5:21", "theme": "Yahweh keeps, weighs and proves."},
        "benefits": ["Rest in the Keeper."] * 6,
        "stories": [{"kind": "parable", "tone": t, "title": "The Night Watchman " + t,
                     "body": "This is an openly made-up story. " + "Samuel walked the wall all night and he did not sleep. " * 8,
                     "verse": "Psalms 121:4"} for t in ("light", "solemn")],
        "levels": {"child": band("Child.", "Jesus loves you."), "youth": band("Youth.", "Trust Him."),
                   "teen": band("Teen.", "Hold fast."), "senior": band("Senior.", "Keep watch.")},
        "quiz": {"questions": [{"q": "Who never sleeps?", "options": ["Yahweh", "A guard"], "answer": 0,
                                "explain": keeper}] * 4},
        "facilitator": {"talkingPoints": ["Read " + keeper, "Weigh " + scale, "Prove " + prove, "Love " + love]},
        "lesson_intro": "THE KEEPER NEVER SLEEPS. Darrell spoke this teaching to the family.",
        "movements": [{"title": "The Keeper", "text": "Yahweh keeps: " + keeper},
                      {"title": "The scale", "text": "One weight: " + scale},
                      {"title": "The proof", "text": "Test it: " + prove}],
        "lesson_close": "He gave His Son: " + love + " " + TALK + " " + CLOSE,
        "dr_summary": "A spoken teaching on the Keeper, the scale and the proof.",
    }


# --- fakes --------------------------------------------------------------------

class FakeRun:
    """subprocess.run stand-in: records argv/stdin, returns a scripted reply."""

    def __init__(self, reply=b"", code=0, stderr=b"", on_call=None):
        self.calls, self.reply, self.code, self.stderr, self.on_call = [], reply, code, stderr, on_call

    def __call__(self, argv, input=None, capture_output=True, timeout=None, cwd=None, env=None):
        self.calls.append({"argv": list(argv), "input": input, "cwd": cwd})
        if self.on_call:
            self.on_call(argv, cwd)
        out = self.reply if "--version" not in argv else b"1.0.0"
        return subprocess.CompletedProcess(argv, self.code if "--version" not in argv else 0, out, self.stderr)


class FakeOpener:
    def __init__(self, replies):
        self.replies, self.requests = list(replies), []

    def __call__(self, req, timeout=None):
        self.requests.append(req)
        body = self.replies.pop(0) if self.replies else {}
        test = self

        class R:
            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def read(self):
                return json.dumps(body).encode("utf-8")
        R.test = test
        return R()


class ScriptedWriter(lw.Writer):
    kind = "scripted"

    def __init__(self, name, reply, primary=False, reachable=True, mutate=False, delay=0.0, family="claude"):
        super().__init__({"name": name, "primary": primary, "family": family}, env={})
        self.reply, self.reachable, self.mutate, self.delay = reply, reachable, mutate, delay
        self.received = []

    def probe(self):
        return (True, "ok") if self.reachable else (False, lw.NOT_CONFIGURED + "scripted off")

    def render(self, prompt):
        return prompt + " (changed)" if self.mutate else prompt

    def transmit(self, wire, timeout):
        self.received.append(wire)
        if self.delay:
            time.sleep(self.delay)
        return (json.dumps(self.reply) if not isinstance(self.reply, str) else self.reply), {"input_tokens": 1}


class FakeDb:
    def __init__(self, rows=()):
        self.rows = {r["id"]: dict(r, tags=list(r.get("tags") or [])) for r in rows}
        self.versions_rows, self.decisions, self.log = [], {}, []
        self.st = None

    def pending(self):
        return [dict(r, tags=list(r["tags"])) for r in self.rows.values() if "lesson" in r["tags"] and "lesson-captured" not in r["tags"]]

    def claim(self, rid, ts):
        t = self.rows[rid]["tags"]
        if "lesson-building" in t or "lesson-captured" in t:
            return False
        t += ["lesson-building", lb.stage_tag("claimed", ts)]
        return True

    def add_tags(self, rid, tags):
        if rid not in self.rows:
            self.rows[rid] = {"id": rid, "tags": []}
        for x in tags:
            if x not in self.rows[rid]["tags"]:
                self.rows[rid]["tags"].append(x)

    def remove_tags(self, rid, names):
        self.rows[rid]["tags"] = [t for t in self.rows[rid]["tags"] if t not in names]

    def write_preview(self, rows):
        self.previews = getattr(self, "previews", []) + [rows]

    def insert_version(self, r):
        lb.refuse_published_backfill(r)
        rec = dict(r, id="v{}".format(len(self.versions_rows) + 1))
        self.versions_rows.append(rec)

    def versions(self, build_id):
        return [dict(x, gates=x.get("gate_results")) for x in self.versions_rows if x["build_id"] == build_id and not x.get("backfill")]

    def rows_by_build(self, build_id):
        return [r for r in self.rows.values() if "build-group:" + build_id in r["tags"]]

    def decision(self, did):
        return self.decisions.get(did)

    def claim_decision(self, did):
        d = self.decisions.get(did)
        if d and d["status"] == "decided":
            d["status"] = "building"
            return True
        return False

    def update_decision(self, did, **f):
        self.decisions[did].update(f)

    def settings(self):
        return self.st


class FakeGit:
    """A worktree made of COPIES of the real repo files a lesson touches."""
    FILES = [lb.LIVING, lb.DATES, lb.CROSSLIST, lb.INDEX, lb.LEDGER] + [p for p, _ in lb.BASELINES]

    def __init__(self, push_fails=False, forbid=False):
        self.tmp = tempfile.mkdtemp(prefix="fakegit-")
        self.pushed, self.committed, self.push_fails, self.forbid = [], [], push_fails, forbid
        self.catalog = []
        self.on_origin, self.refused, self.given_back = {"ll": set(), "dr": set()}, set(), []

    def fetch(self):
        pass

    def catalog_texts(self):
        return self.catalog

    def max_numbers(self):
        return 195, 669

    def main_ll(self):
        return 195

    def reserved(self, kind):
        return set(self.on_origin[kind])

    def reserve(self, kind, n, who):
        if (kind, n) in self.refused:
            return False
        self.on_origin[kind].add(n)
        return True

    def unreserve(self, kind, n):
        self.on_origin[kind].discard(n)
        self.given_back.append((kind, n))

    def worktree_add(self, branch, build_id):
        if self.forbid:
            raise AssertionError("this road must never touch the repository")
        wt = os.path.join(self.tmp, build_id)
        for f in self.FILES:
            os.makedirs(os.path.dirname(os.path.join(wt, f)), exist_ok=True)
            shutil.copy(os.path.join(REPO, f), os.path.join(wt, f))
        return wt

    def worktree_remove(self, path):
        pass

    def read(self, wt, rel):
        with open(os.path.join(wt, rel), encoding="utf-8") as f:
            return f.read()

    def write(self, wt, rel, text):
        p = os.path.join(wt, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(text)

    def commit(self, wt, subject, body):
        if self.forbid:
            raise AssertionError("never commit here")
        self.committed.append(subject)

    def push(self, wt, branch):
        if self.forbid:
            raise AssertionError("never push here")
        if self.push_fails:
            raise RuntimeError("push refused by the remote")
        self.pushed.append(branch)


OWNER = lb.OWNER_IDS[0]


def row(rid, body, tags=("lesson",), who=OWNER, at="2026-09-29T05:00:00"):
    return {"id": rid, "instance_id": "i1", "created_by": who, "body": body, "tags": list(tags), "created_at": at}


TEACHING = ("Yahweh is the Keeper of Israel and He never sleeps. We weigh every claim with one honest scale "
            "and we prove all things before we hold them fast. That is how we keep watch in a sleeping world.")


def build(db, git, writers, group=None, **kw):
    b = lb.Build(group or list(db.rows.values()), db, git, writers, CORPUS, data_dir=tempfile.mkdtemp(),
                 today="2026-09-29", **kw)
    return b, b.run()


# =============================================================================
# the writers
# =============================================================================

class WhoSpoke(unittest.TestCase):
    """DR-0712: the writer is told who spoke, and never to guess (proven-to-catch)."""
    OWNER = "f13843f2-742b-4f8a-82af-7ecfbdc536ec"

    def rules(self, tags):
        return lw.row_rules([{"created_by": self.OWNER, "tags": tags}], {self.OWNER})

    def test_max_ll_reads_both_spellings_of_an_entry_id(self):
        """PROVEN-TO-CATCH (DR-0750 corrections): L199–L206 are written with
        JSON-style double-quoted keys; a scan that reads only `id: 'll…'`
        sees 198 as the top and numbers a new lesson L199 over the real one."""
        single = "    id: 'll198-the-goldilocks-zone',\n"
        double = '    "id": "ll206-kings-who-search-it-out",\n'
        self.assertEqual(lb.max_ll([single]), 198)
        self.assertEqual(lb.max_ll([double]), 206)
        self.assertEqual(lb.max_ll([single + double]), 206)
        self.assertEqual(lb.max_ll([single, double, None, ""]), 206)
        # The old pattern, kept here as the break this proof catches.
        self.assertEqual(max(int(m) for m in re.findall(r"id: 'll(\d+)-", single + double)), 198)

    def test_the_standard_carries_the_speaker_rules(self):
        for must in ("DP is Darrell Poe", "BG is Bishop Gwin", "S1, S2", "Never guess",
                     "the church posts publicly", "health and sick lists", "further witnesses",
                     "Name the teacher from the speaker marks (DR-0712: voice:BG) or the recording; when it is Bishop Gwin, say Bishop Gwin or BG, never 'the teacher' alone; never assume who taught."):
            self.assertIn(must, lw.STANDARD)

    def test_marked_unmarked_and_public_session_rows(self):
        marked = self.rules(["lesson", "voice-transcript", "speakers:marked", "voice:BG", "voice:DP"])
        self.assertIn("known voices heard: BG, DP", marked)
        self.assertNotIn("NOT marked", marked)
        unmarked = self.rules(["lesson", "voice-transcript", "speakers:unmarked"])
        self.assertIn("speakers are NOT marked", unmarked)
        self.assertIn("say so where they do not", unmarked)
        public = self.rules(["lesson", "voice-transcript", "speakers:marked", "church-session-public"])
        self.assertIn("only as the teacher calls them", public)
        # DR-0719: speaker marks carrying BG name him; a name tag alone is not evidence he taught.
        self.assertIn("never 'the teacher' alone", marked)
        named_only = self.rules(["lesson", "voice-transcript", "lesson-name-ok", "lesson-name:Bishop Gwin"])
        self.assertNotIn("The speaker marks carry BG", named_only)
        self.assertNotIn("The speaker marks carry BG", unmarked)
        # PROVEN-TO-CATCH: a row that is not a public church session never gets the naming line.
        self.assertNotIn("posts publicly", unmarked)
        self.assertNotIn("posts publicly", marked)


class Writers(unittest.TestCase):
    def test_extract_json_tolerates_a_fence_and_a_sentence(self):
        self.assertEqual(lw.extract_json('Here:\n```json\n{"a": "b}"}\n```'), {"a": "b}"})
        with self.assertRaises(ValueError):
            lw.extract_json("no object here")

    def test_schema_sound_and_broken(self):
        self.assertEqual(lw.schema_problems(make_lesson()), [])
        bad = make_lesson()
        bad["levels"]["teen"] = "no closing line"
        del bad["movements"]
        p = lw.schema_problems(bad)
        self.assertTrue(any("teen" in x for x in p) and any("movements" in x for x in p))

    def test_bad_verdict_says_what_it_received(self):
        """DR-1249. Four rows sat for ~100h carrying only "verdict must be
        lesson | test-only | not-a-lesson", which cannot tell a wrong WORD
        from a missing field from the extractor taking the wrong object -- and
        the prompt was already confirmed to offer all three words, so there
        was nothing left to read without opening the row's body."""
        # A wrong word: the refusal must quote it.
        bad = make_lesson()
        bad["verdict"] = "not a lesson"
        p = lw.schema_problems(bad)
        self.assertEqual(len(p), 1, p)
        self.assertIn("'not a lesson'", p[0])
        self.assertIn("verdict must be lesson | test-only | not-a-lesson", p[0])

        # Missing entirely: None must be distinguishable from an empty string.
        gone = make_lesson()
        del gone["verdict"]
        pg = lw.schema_problems(gone)
        self.assertIn("None", pg[0])
        empty = make_lesson()
        empty["verdict"] = ""
        self.assertIn("''", lw.schema_problems(empty)[0])

        # The key list is what separates a truncated/alien object from a full
        # lesson object that merely used the wrong word.
        self.assertIn("title", p[0])
        thin = {"verdict": "nope", "foo": 1}
        pt = lw.schema_problems(thin)
        self.assertIn("2 key(s)", pt[0])
        self.assertIn("foo", pt[0])
        self.assertNotIn("title", pt[0])

        # NEVER a body: no value from any other field may appear.
        bad2 = make_lesson()
        bad2["verdict"] = "nope"
        bad2["bigIdea"] = "SECRETSENTENCE the words a person spoke"
        self.assertNotIn("SECRETSENTENCE", lw.schema_problems(bad2)[0])

        # A prose-stuffed verdict is bounded rather than echoed whole.
        long_v = make_lesson()
        long_v["verdict"] = "x" * 400
        self.assertLess(len(lw.schema_problems(long_v)[0]), 300)

        # The three good words still pass clean.
        for w in ("lesson", "test-only", "not-a-lesson"):
            ok = make_lesson()
            ok["verdict"] = w
            self.assertEqual([x for x in lw.schema_problems(ok) if "verdict" in x], [])

    def test_cli_envelope(self):
        text, usage = lw.parse_cli_reply(json.dumps({"type": "result", "subtype": "success", "is_error": False,
                                                     "result": "{}", "usage": {"input_tokens": 3, "output_tokens": 4},
                                                     "total_cost_usd": 0.01}))
        self.assertEqual((text, usage["output_tokens"], usage["cost_usd"]), ("{}", 4, 0.01))
        with self.assertRaises(RuntimeError):
            lw.parse_cli_reply(json.dumps({"is_error": True, "result": "Invalid API key · Please run /login"}))

    def test_cli_local_runs_claude_p_json_with_the_prompt_on_stdin(self):
        env = json.dumps({"type": "result", "subtype": "success", "is_error": False, "result": "OK"}).encode()
        run = FakeRun(env)
        w = lw.CliLocal({"name": "c", "bin": sys.executable}, env={}, run=run)
        out = w.send("PROMPT", 10)
        call = run.calls[-1]
        at = call["argv"].index(sys.executable)
        self.assertEqual(call["argv"][at + 1:at + 4], ["-p", "--output-format", "json"])
        self.assertEqual(call["input"], b"PROMPT")
        self.assertEqual(out["text"], "OK")
        self.assertNotIn("--bare", call["argv"])  # --bare skips the subscription login (Claude Code docs)

    def test_the_probe_knows_installed_but_not_signed_in(self):
        class AuthRun(FakeRun):
            def __call__(self, argv, **kw):
                if argv[-2:] == ["auth", "status"]:
                    return subprocess.CompletedProcess(argv, 1, b'{"loggedIn": false}', b"")
                return super().__call__(argv, **kw)
        ok, why = lw.CliLocal({"name": "c", "bin": sys.executable}, env={}, run=AuthRun()).probe()
        self.assertFalse(ok)
        self.assertIn("NOT signed in", why)

    def test_the_cli_runs_with_no_tools_and_keeps_no_session(self):
        local = lw.cli_args({}, {})
        self.assertEqual(local[local.index("--tools") + 1], "")
        self.assertIn("--no-session-persistence", local)
        remote = lw.cli_args({}, {}, remote=True)
        self.assertNotIn("--tools", remote)  # an empty argument does not survive a remote shell
        self.assertEqual(remote[remote.index("--disallowedTools") + 1], "'*'")

    def test_cli_ssh_goes_to_the_configured_target(self):
        env = json.dumps({"type": "result", "subtype": "success", "result": "OK"}).encode()
        run = FakeRun(env)
        w = lw.CliSsh({"name": "tower", "target": "creed@tower.example"}, env={}, run=run)
        self.assertTrue(w.probe()[0])
        w.send("P", 10)
        self.assertIn("creed@tower.example", run.calls[-1]["argv"])
        self.assertIn("BatchMode=yes", run.calls[-1]["argv"])
        self.assertEqual(run.calls[-1]["input"], b"P")

    def test_api_writers_and_families(self):
        op = FakeOpener([{"content": [{"type": "text", "text": "A"}], "usage": {"input_tokens": 1, "output_tokens": 2}}])
        w = lw.Api({"name": "a", "model": "m-from-config", "key_env": "K"}, env={"K": "secret"}, opener=op)
        self.assertEqual(w.send("P", 5)["text"], "A")
        self.assertEqual(op.requests[0].headers.get("X-api-key"), "secret")
        self.assertEqual(w.family, "claude")

        op = FakeOpener([{"message": {"content": "O"}, "prompt_eval_count": 5, "eval_count": 6}])
        w = lw.Ollama({"name": "o", "model": "m", "url": "http://tower:11434"}, env={}, opener=op)
        self.assertEqual(w.send("P", 5)["usage"]["output_tokens"], 6)
        self.assertEqual(json.loads(op.requests[0].data)["keep_alive"], 0)
        self.assertEqual(w.family, "ollama")

        op = FakeOpener([{"choices": [{"message": {"content": "C"}}], "usage": {"prompt_tokens": 1, "completion_tokens": 2}}])
        w = lw.OpenAICompatible({"name": "g", "base_url": "http://x/v1", "model": "m", "max_tokens": 10}, env={}, opener=op)
        self.assertEqual(w.send("P", 5)["text"], "C")
        self.assertIn("max_tokens", json.loads(op.requests[0].data))
        self.assertEqual(w.family, "compat")

        op = FakeOpener([{"choices": [{"message": {"content": "C"}}], "usage": {}}])
        w = lw.OpenAIApi({"name": "gpt", "model": "m", "max_tokens": 10}, env={"OPENAI_API_KEY": "k"}, opener=op)
        self.assertTrue(w.probe()[0])
        w.send("P", 5)
        self.assertTrue(op.requests[0].full_url.startswith("https://api.openai.com/v1/chat/completions"))
        self.assertIn("max_completion_tokens", json.loads(op.requests[0].data))
        self.assertEqual(op.requests[0].headers.get("Authorization"), "Bearer k")
        self.assertEqual(w.family, "openai")

        op = FakeOpener([{"candidates": [{"content": {"parts": [{"text": "G"}]}}],
                          "usageMetadata": {"promptTokenCount": 7, "candidatesTokenCount": 8}}])
        w = lw.GeminiApi({"name": "gem", "model": "m1"}, env={"GEMINI_API_KEY": "gk"}, opener=op)
        out = w.send("P", 5)
        self.assertEqual((out["text"], out["usage"]["input_tokens"]), ("G", 7))
        self.assertIn(":generateContent?key=gk", op.requests[0].full_url)
        self.assertEqual(w.family, "gemini")

    def test_api_caches_the_standard_prefix_and_reports_the_cache_fields(self):
        """DR-1265: the house STANDARD goes on the wire as a cached system
        block; the text is unchanged and the identical-prompt proof still
        holds; a prompt that does not open with the STANDARD is sent as before;
        the usage carries the cache fields the API reports."""
        prompt = lw.build_prompt("the teaching", [], [], [("John 1:1", "In the beginning was the Word")])
        op = FakeOpener([{"content": [{"type": "text", "text": "A"}],
                          "usage": {"input_tokens": 40, "output_tokens": 2,
                                    "cache_creation_input_tokens": 1500, "cache_read_input_tokens": 0}}])
        w = lw.Api({"name": "a", "model": "m", "key_env": "K"}, env={"K": "secret"}, opener=op)
        out = w.send(prompt, 5)
        body = json.loads(op.requests[0].data)
        self.assertEqual(body["system"][0]["cache_control"], {"type": "ephemeral"})
        self.assertEqual(body["system"][0]["text"], lw.STANDARD.rstrip())
        self.assertTrue(body["messages"][0]["content"].startswith("ROW RULES"))
        # not one byte of text lost: the prompt is the system block, then only
        # newlines (the seam build_prompt already makes), then the user block
        sysb, userb = body["system"][0]["text"], body["messages"][0]["content"]
        self.assertTrue(prompt.startswith(sysb) and prompt.endswith(userb))
        self.assertEqual(prompt[len(sysb):len(prompt) - len(userb)].strip("\n"), "")
        self.assertEqual(out["sent_sha256"], lw.sha256_text(prompt))
        self.assertEqual(out["usage"]["cache_creation_input_tokens"], 1500)
        self.assertEqual(out["usage"]["cache_read_input_tokens"], 0)
        # a second identical prompt is what the API would read back; the field says so
        op2 = FakeOpener([{"content": [{"type": "text", "text": "A"}],
                           "usage": {"input_tokens": 40, "output_tokens": 2,
                                     "cache_creation_input_tokens": 0, "cache_read_input_tokens": 1500}}])
        w2 = lw.Api({"name": "a", "model": "m", "key_env": "K"}, env={"K": "secret"}, opener=op2)
        self.assertEqual(w2.send(prompt, 5)["usage"]["cache_read_input_tokens"], 1500)
        # PROVEN TO CATCH: a prompt that does not open with the STANDARD has no system block
        op3 = FakeOpener([{"content": [{"type": "text", "text": "A"}], "usage": {}}])
        w3 = lw.Api({"name": "a", "model": "m", "key_env": "K"}, env={"K": "secret"}, opener=op3)
        w3.send("P", 5)
        self.assertNotIn("system", json.loads(op3.requests[0].data))
        # and the breakpoint can be switched off from NAS config without a code change
        op4 = FakeOpener([{"content": [{"type": "text", "text": "A"}], "usage": {}}])
        w4 = lw.Api({"name": "a", "model": "m", "key_env": "K", "cache": False}, env={"K": "secret"}, opener=op4)
        w4.send(prompt, 5)
        self.assertNotIn("system", json.loads(op4.requests[0].data))

    def test_gemini_cli_headless_on_stdin_without_p(self):
        run = FakeRun(json.dumps({"response": "R", "stats": {"models": {}}}).encode())
        w = lw.GeminiCli({"name": "gcli", "bin": sys.executable, "model": "m"}, env={}, run=run)
        self.assertTrue(w.probe()[0])
        out = w.send("PROMPT", 5)
        argv = run.calls[-1]["argv"]
        self.assertEqual(out["text"], "R")
        self.assertIn("--output-format", argv)
        self.assertNotIn("-p", argv)  # -p text is appended to stdin and would change the prompt
        self.assertEqual(run.calls[-1]["input"], b"PROMPT")

    def test_codex_cli_exec_reads_stdin_and_the_last_message_file(self):
        def write_last(argv, cwd):
            if "exec" in argv:
                with open(argv[argv.index("--output-last-message") + 1], "w") as f:
                    f.write("X")
        run = FakeRun(b"", on_call=write_last)
        w = lw.CodexCli({"name": "codex", "bin": sys.executable}, env={}, run=run)
        self.assertTrue(w.probe()[0])
        self.assertEqual(w.send("PROMPT", 5)["text"], "X")
        argv = run.calls[-1]["argv"]
        for flag in ("exec", "--skip-git-repo-check", "--ephemeral", "--sandbox", "read-only"):
            self.assertIn(flag, argv)
        self.assertEqual(argv[-1], "-")
        self.assertEqual(run.calls[-1]["input"], b"PROMPT")

    def test_command_seam_and_openclaw_family(self):
        run = FakeRun(b"TEXT")
        w = lw.Command({"name": "openclaw-tower", "argv": [sys.executable, "x"]}, env={}, run=run)
        self.assertEqual((w.send("P", 5)["text"], w.family), ("TEXT", "openclaw"))

    def test_an_unconfigured_writer_is_reported_not_configured_never_an_error(self):
        for cls, cfg in ((lw.Api, {}), (lw.GeminiApi, {}), (lw.OpenAIApi, {}), (lw.CliSsh, {}),
                         (lw.Ollama, {}), (lw.OpenAICompatible, {}), (lw.Command, {})):
            ok, why = cls(dict(cfg, name=cls.kind), env={}).probe()
            self.assertFalse(ok)
            self.assertTrue(why.startswith(lw.NOT_CONFIGURED), (cls.kind, why))

    def test_the_seam_loads_another_lanes_adapter_by_kind(self):
        d = tempfile.mkdtemp()
        with open(os.path.join(d, "clawtest_writer.py"), "w") as f:
            f.write("import lesson_writer as lw\nclass W(lw.Writer):\n    kind='clawtest'\n"
                    "    def probe(self):\n        return True, 'ok'\n    def transmit(self, wire, t):\n        return 'hi', {}\nWRITER = W\n")
        ws, problems = lw.writers_from_configs([{"name": "c", "kind": "clawtest"}, {"name": "x", "kind": "nope"}], env={}, extra_paths=[d])
        self.assertEqual([w.kind for w in ws], ["clawtest"])
        self.assertEqual(problems[0]["writer"], "x")

    def test_no_model_identifier_lives_in_the_builder_code(self):
        for f in ("lesson_writer.py", "lesson_builder.py", "lesson_gates.py", "band_gates.mjs", "install.sh"):
            with open(os.path.join(HERE, f), encoding="utf-8") as fh:
                text = fh.read().lower()
            for bad in ("claude-3", "claude-sonnet", "claude-opus", "claude-haiku", "gpt-4", "gpt-5", "gemini-1", "gemini-2", "o3-", "qwen2"):
                self.assertNotIn(bad, text, "{} names a model ({}): models live in NAS config only".format(f, bad))


class SamePrompt(unittest.TestCase):
    def test_every_writer_receives_the_identical_prompt_in_parallel(self):
        ws = [ScriptedWriter("a", make_lesson(), primary=True, delay=0.3), ScriptedWriter("b", make_lesson(), delay=0.3),
              ScriptedWriter("c", make_lesson(), delay=0.3)]
        t0 = time.time()
        res, tried = lw.fan_out(ws, "THE PROMPT", 10)
        self.assertLess(time.time() - t0, 0.8, "writers ran one after another, not in parallel")
        self.assertEqual({w.received[0] for w in ws}, {"THE PROMPT"})
        self.assertTrue(all(r["identical_prompt"] and r["ok"] for r in res))
        self.assertEqual(len({r["prompt_sha256"] for r in res}), 1)

    def test_PROVEN_TO_CATCH_a_writer_that_alters_the_prompt_is_marked_and_cannot_ship(self):
        ws = [ScriptedWriter("honest", make_lesson(), primary=True), ScriptedWriter("mutator", make_lesson(), mutate=True)]
        res, _ = lw.fan_out(ws, "THE PROMPT", 10)
        bad = [r for r in res if r["writer"] == "mutator"][0]
        self.assertFalse(bad["ok"])
        self.assertIn("prompt-mismatch", bad["error"])

    def test_an_unreachable_writer_is_skipped_and_reported(self):
        res, tried = lw.fan_out([ScriptedWriter("a", make_lesson(), primary=True), ScriptedWriter("off", {}, reachable=False)], "P", 5)
        self.assertEqual([r["writer"] for r in res], ["a"])
        self.assertFalse([t for t in tried if t["writer"] == "off"][0]["configured"])


class FakeFixes:
    """Stands in for the parity loop's fixes package (infra/nas-lesson-parity,
    DR-0671): records every call so a test can prove who was passed through."""

    def __init__(self, raise_on=None):
        self.calls, self.raise_on = [], raise_on

    def apply_stage(self, stage, ctx):
        self.calls.append((stage, dict(ctx)))
        if stage == self.raise_on:
            raise RuntimeError("a broken fix")
        out = dict(ctx)
        if stage == "pre":
            out["prompt"] = ctx["prompt"] + "\n[VERSES RETRIEVED]"
        else:
            out["body"] = dict(ctx["body"], parity_marker="post-fixed")
        return out


class ParityWiring(unittest.TestCase):
    """The tower parity loop's fixes run for tower writers only (DR-0671 on
    DR-0669); the parity module is optional; a promoted writer is primary."""

    def mixed(self):
        return [ScriptedWriter("claude", make_lesson(), primary=True, family="claude"),
                ScriptedWriter("ollama", make_lesson(), family="ollama"),
                ScriptedWriter("claw", make_lesson(), family="openclaw"),
                ScriptedWriter("compat", make_lesson(), family="compat")]

    def test_tower_writers_get_the_pre_fix_and_claude_gets_the_builds_prompt(self):
        fx = FakeFixes()
        ws = self.mixed()
        res, _ = lw.fan_out(ws, "THE PROMPT", 10, fixes=fx, teaching=TEACHING)
        self.assertEqual(ws[0].received, ["THE PROMPT"])
        for w in ws[1:]:
            self.assertEqual(w.received, ["THE PROMPT\n[VERSES RETRIEVED]"], w.name)
        self.assertEqual(len(fx.calls), 3)
        self.assertTrue(all(c[0] == "pre" and c[1]["teaching"] == TEACHING for c in fx.calls))
        by = {r["writer"]: r for r in res}
        self.assertTrue(all(r["ok"] and r["identical_prompt"] for r in res))
        self.assertNotIn("parity_fixes", by["claude"])
        self.assertTrue(by["ollama"]["parity_fixes"][0]["prompt_changed"])
        # The build's prompt hash is the same for all; the fixed hash is kept beside it.
        self.assertEqual(len({r["prompt_sha256"] for r in res}), 1)
        self.assertEqual(by["ollama"]["parity_fixes"][0]["fixed_prompt_sha256"],
                         lw.sha256_text("THE PROMPT\n[VERSES RETRIEVED]"))

    def test_PROVEN_TO_CATCH_claude_is_never_passed_through_apply_stage(self):
        fx = FakeFixes()
        claude_only = [ScriptedWriter("cli-local", make_lesson(), primary=True, family="claude"),
                       ScriptedWriter("api", make_lesson(), family="claude")]
        lw.fan_out(claude_only, "P", 10, fixes=fx, teaching=TEACHING)
        self.assertEqual(fx.calls, [])
        self.assertEqual(lw.apply_post_fix(fx, {"family": "claude"}, TEACHING, {"a": 1}), {"a": 1})
        self.assertEqual(fx.calls, [])
        self.assertFalse(lw.is_tower("claude"))
        # the check itself catches: had it been passed through, a call is recorded
        lw.apply_fixes(fx, "pre", "ollama", {"teaching": "", "prompt": "P"})
        self.assertEqual(len(fx.calls), 1)

    def test_a_tower_that_alters_even_the_fixed_prompt_is_still_caught(self):
        w = ScriptedWriter("ollama", make_lesson(), family="ollama", mutate=True)
        res, _ = lw.fan_out([w], "P", 10, fixes=FakeFixes(), teaching=TEACHING)
        self.assertFalse(res[0]["ok"])
        self.assertIn("prompt-mismatch", res[0]["error"])

    def test_the_post_fix_repairs_tower_bodies_before_gates_and_never_claudes(self):
        fx = FakeFixes()
        db = FakeDb([row("r1", TEACHING)])
        ws = [ScriptedWriter("claude", make_lesson(), primary=True, family="claude"),
              ScriptedWriter("ollama", make_lesson(), family="ollama")]
        b, rep = build(db, FakeGit(), ws, mode="all-at-once", fixes=fx)
        self.assertEqual(rep["outcome"], "awaiting-review")
        stored = {r["writer"]: r for r in db.versions_rows}
        self.assertEqual(stored["ollama"]["body"].get("parity_marker"), "post-fixed")
        self.assertNotIn("parity_marker", stored["claude"]["body"])
        self.assertEqual([c[0] for c in fx.calls], ["pre", "post"])
        self.assertEqual([p["stage"] for p in stored["ollama"]["gate_results"]["parity_fixes"]], ["pre", "post"])
        self.assertNotIn("parity_fixes", stored["claude"]["gate_results"])

    def test_a_fix_that_raises_keeps_its_input_and_is_recorded(self):
        w = ScriptedWriter("ollama", make_lesson(), family="ollama")
        res, _ = lw.fan_out([w], "P", 10, fixes=FakeFixes(raise_on="pre"), teaching=TEACHING)
        self.assertEqual(w.received, ["P"])
        self.assertTrue(res[0]["ok"])
        self.assertFalse(res[0]["parity_fixes"][0]["applied"])
        self.assertIn("a broken fix", res[0]["parity_fixes"][0]["error"])

    def test_the_parity_module_is_optional(self):
        self.assertIsNone(lw.load_parity_fixes(os.path.join(tempfile.mkdtemp(), "nas-lesson-parity")))
        w = ScriptedWriter("ollama", make_lesson(), family="ollama")
        res, _ = lw.fan_out([w], "P", 10, fixes=None, teaching=TEACHING)
        self.assertEqual(w.received, ["P"])
        self.assertNotIn("parity_fixes", res[0])
        d = tempfile.mkdtemp()
        os.makedirs(os.path.join(d, "fixes"))
        with open(os.path.join(d, "fixes", "__init__.py"), "w") as f:
            f.write("def apply_stage(stage, ctx):\n    return ctx\n")
        saved = sys.modules.pop("fixes", None)
        try:
            mod = lw.load_parity_fixes(d)
            self.assertTrue(callable(mod.apply_stage))
        finally:
            sys.modules.pop("fixes", None)
            if saved is not None:
                sys.modules["fixes"] = saved
            if d in sys.path:
                sys.path.remove(d)

    def test_the_real_parity_package_loads_when_it_is_in_the_repo(self):
        path = os.path.join(REPO, "infra", "nas-lesson-parity")
        if not os.path.isfile(os.path.join(path, "fixes", "__init__.py")):
            self.skipTest("the parity loop (#1845) has not landed in this tree")
        saved = sys.modules.pop("fixes", None)
        try:
            self.assertTrue(callable(lw.load_parity_fixes(path).apply_stage))
        finally:
            sys.modules.pop("fixes", None)
            if saved is not None:
                sys.modules["fixes"] = saved

    def ws(self):
        out = [ScriptedWriter("cli-local", {}, primary=True, family="claude"),
               ScriptedWriter("tower-a", {}, family="ollama"), ScriptedWriter("tower-b", {}, family="compat")]
        for w in out:
            w.label = w.name  # the model label from NAS config
        return out

    def test_a_promoted_writer_is_primary(self):
        ws = self.ws()
        note = lw.promoted_primary(ws, [{"writer_family": "ollama", "model_label": "tower-a", "status": "primary", "held": False}])
        self.assertEqual(lw.primary_name(ws), "tower-a")
        self.assertEqual([w.primary for w in ws], [False, True, False])
        self.assertIn("promoted", note)
        ws2 = self.ws()
        lw.promoted_primary(ws2, [{"writer_family": "compat", "model_label": "", "status": "primary", "held": False}])
        self.assertEqual(lw.primary_name(ws2), "tower-b")

    def test_PROVEN_TO_CATCH_no_promotion_keeps_the_config_primary(self):
        for promos in (None, [], [{"writer_family": "ollama", "model_label": "tower-a", "status": "ready", "held": False}],
                       [{"writer_family": "ollama", "model_label": "tower-a", "status": "primary", "held": True}],
                       [{"writer_family": "ollama", "model_label": "another-model", "status": "primary", "held": False}]):
            ws = self.ws()
            note = lw.promoted_primary(ws, promos)
            self.assertEqual(lw.primary_name(ws), "cli-local", promos)
            self.assertIn("config", note)

    def test_an_absent_promotion_table_reads_as_none(self):
        class Con:
            def run(self, *_a, **_k):
                raise RuntimeError('relation "public.lesson_parity_promotion" does not exist')
        db = object.__new__(lb.Db)
        db.con = Con()
        self.assertIsNone(db.promotions())

        class Con2:
            def run(self, *_a, **_k):
                return [["ollama", "tower-a", "primary", False]]
        db.con = Con2()
        self.assertEqual(db.promotions()[0]["status"], "primary")


class Modes(unittest.TestCase):
    def setUp(self):
        self.ws = [ScriptedWriter("claude", {}, primary=True), ScriptedWriter("gemini", {}), ScriptedWriter("gpt", {})]

    def names(self, mode, sel=()):
        return [w.name for w in lw.select_writers(self.ws, mode, sel)[0]]

    def test_primary_selected_all(self):
        self.assertEqual(self.names("primary"), ["claude"])
        self.assertEqual(self.names("selected", ["gpt"]), ["claude", "gpt"])
        self.assertEqual(self.names("all-at-once"), ["claude", "gemini", "gpt"])

    def test_PROVEN_TO_CATCH_primary_mode_never_runs_a_second_writer(self):
        chosen = self.names("primary", ["gemini", "gpt"])
        self.assertEqual(len(chosen), 1)
        self.assertNotEqual(self.names("all-at-once"), chosen)

    def test_unknown_mode_falls_back_and_says_so(self):
        ws, note = lw.select_writers(self.ws, "everything")
        self.assertEqual(len(ws), 3)
        self.assertIn("unknown mode", note)

    def test_a_row_may_choose_its_own_run(self):
        self.assertEqual(lw.mode_for_row(["lesson", "writer-mode:selected", "writer:gemini"], "primary"), ("selected", ["gemini"]))
        self.assertEqual(lw.mode_for_row(["lesson"], "primary"), ("primary", []))


# =============================================================================
# the gates
# =============================================================================

class Gates(unittest.TestCase):
    def module(self, obj=None):
        return lb.lesson_module(obj or make_lesson(), 196)

    def test_a_real_lesson_passes_every_python_gate(self):
        g = gates.gate_version(make_lesson(), self.module(), CORPUS, lw.schema_problems)
        self.assertTrue(g["passed"], json.dumps(g)[:800])
        self.assertEqual(g["verse"]["verbatim"], g["verse"]["spans"])
        self.assertGreater(g["verse"]["spans"], 10)

    def test_PROVEN_TO_CATCH_a_lesson_that_sends_you_to_no_one_fails_the_talk_together_gate(self):
        quiet = make_lesson()
        quiet["lesson_close"] = quiet["lesson_close"].replace(TALK, "")
        quiet["levels"] = {b: t.replace(TALK, "") for b, t in quiet["levels"].items()}
        g = gates.gate_version(quiet, self.module(quiet), CORPUS, lw.schema_problems)
        self.assertFalse(g["talk_together"]["passed"])
        missing = g["talk_together"]["missing"]
        # the three directions, absent from the module as a whole
        self.assertEqual(sorted(x for x in missing if ":" not in x), ["children", "friends", "parents"])
        # and every place a reader reads, named one by one (DR-0795)
        self.assertEqual(
            sorted(x for x in missing if ":" in x),
            ["child: no parents + children + friends",
             "lesson: no parents + children + friends",
             "senior: no parents + children + friends",
             "teen: no parents + children + friends",
             "youth: no parents + children + friends"])
        self.assertFalse(g["passed"])
        full = gates.gate_version(make_lesson(), self.module(), CORPUS, lw.schema_problems)
        self.assertTrue(full["talk_together"]["passed"], json.dumps(full["talk_together"]))

    def test_PROVEN_TO_CATCH_one_short_band_fails_though_the_module_as_a_whole_reads_full(self):
        """DR-0795: strip the friend line from the teen band ALONE. The pooled
        module still carries all three (the other bands have them), so the old
        module-level gate passed it; the per-place check names the teen band."""
        one = make_lesson()
        friend_line = [s for s in TALK.split(". ") if "friend" in s.lower()]
        self.assertTrue(friend_line, "the fixture's talk block has a friend line to strip")
        levels = dict(one["levels"])
        levels["teen"] = levels["teen"].replace(friend_line[0] + ". ", "").replace(friend_line[0], "")
        one["levels"] = levels
        mod = self.module(one)
        self.assertEqual(gates.talk_together_gate(mod)[1], ["teen: no friends"])
        g = gates.gate_version(one, mod, CORPUS, lw.schema_problems)
        self.assertFalse(g["talk_together"]["passed"])
        self.assertFalse(g["passed"])

    def test_PROVEN_TO_CATCH_one_changed_word_fails_the_verse_gate(self):
        g = gates.gate_version(make_lesson(drift=True), self.module(make_lesson(drift=True)), CORPUS, lw.schema_problems)
        self.assertFalse(g["verse_passed"])
        self.assertFalse(g["passed"])
        self.assertTrue(any(f["kind"] == "not-the-verse" and f["ref"] == "Psalms 121:4" for f in g["verse"]["faults"]))

    def test_the_standard_floors_are_the_newest_lessons(self):
        self.assertEqual((STANDARD_FLOORS["lesson_words"], STANDARD_FLOORS["band_words"], STANDARD_FLOORS["spans"],
                          STANDARD_FLOORS["quiz"], STANDARD_FLOORS["talkingPoints"], STANDARD_FLOORS["benefits"]),
                         (2000, 1000, 40, 6, 10, 12))

    def test_PROVEN_TO_CATCH_a_thin_draft_fails_the_standard_floors(self):
        m = self.module()
        probs = gates.depth_problems(m, 25, STANDARD_FLOORS)
        self.assertTrue(any("full lesson" in p for p in probs))
        self.assertTrue(any("child band" in p for p in probs))
        self.assertTrue(any("quotations" in p for p in probs))
        fat = dict(m, lesson=m["lesson"] + " word" * 2000,
                   levels={b: m["levels"][b] + " word" * 1000 for b in gates.FULL_BANDS},
                   quiz={"questions": m["quiz"]["questions"] * 2}, facilitator={"talkingPoints": ["t"] * 10},
                   benefits=["b"] * 12)
        self.assertEqual(gates.depth_problems(fat, 40, STANDARD_FLOORS), [])

    def test_the_apostrophe_glyph_is_set_to_the_corpus_and_a_wrong_word_still_fails(self):
        typed = "Joseph's day: \"And Joseph's master took him, and put him into the prison\" (Genesis 39:20)"
        fixed = gates.canonical_apostrophes({"lesson": typed})["lesson"]
        self.assertTrue(fixed.startswith("Joseph's day"))  # our prose untouched
        self.assertTrue(gates.verse_gate({"lesson": fixed}, CORPUS)["passed"])
        self.assertFalse(gates.verse_gate({"lesson": typed}, CORPUS)["passed"])
        wrong = gates.canonical_apostrophes({"lesson": typed.replace("master", "lord")})
        self.assertFalse(gates.verse_gate(wrong, CORPUS)["passed"])

    def test_a_speakers_words_lose_their_quotes_and_the_Word_never_does(self):
        """The mend repairs only the direction it can prove (DR-1641).

        The two mistakes are not equal, so the cases are asymmetric on purpose:
        a speaker's words keeping their quotes is the harmless outcome (the gate
        refuses the draft, as it does today), while a verse losing its quotes
        would print the Word as our own prose. So everything uncertain stays
        quoted, and only a span the corpus does not hold is mended.
        """
        said = 'Bishop Gwin said, "the covenant is not a contract" that day.'
        out, mended = gates.mend_unreferenced_quotes({"lesson": said}, CORPUS)
        self.assertEqual(mended, ["the covenant is not a contract"])
        self.assertEqual(out["lesson"],
                         "Bishop Gwin said, the covenant is not a contract that day.")
        # and the draft now passes the gate that had refused it
        self.assertFalse(gates.quotation_gate({"lesson": said})["passed"])
        self.assertTrue(gates.quotation_gate(out)["passed"])

        # A REFERENCED span is not touched at all.
        ref = '"Prove all things" (1 Thessalonians 5:21) is the rule.'
        out, mended = gates.mend_unreferenced_quotes({"lesson": ref}, CORPUS)
        self.assertEqual(mended, [])
        self.assertEqual(out["lesson"], ref)

        # Scripture that FORGOT its reference keeps its quotes: mending it would
        # mean choosing which verse it is, and a reference is never guessed.
        forgot = 'He wrote "Prove all things" to them.'
        out, mended = gates.mend_unreferenced_quotes({"lesson": forgot}, CORPUS)
        self.assertEqual(mended, [])
        self.assertEqual(out["lesson"], forgot)
        self.assertFalse(gates.quotation_gate(out)["passed"])

        # A MISQUOTED verse keeps its quotes too, and this is why the test is a
        # word RUN and not an exact match. Measured on the live queue
        # 2026-11-24: every row still refused on `span-without-reference` also
        # carried `not-the-verse`, so the writer misquotes -- and a misquote is
        # in no corpus, so an exact test demoted real Scripture to our prose.
        # Measured separation: a misquote keeps a 5-7 word run of the KJV, a
        # speaker's own sentence only 2-3.
        for misquote in ("Prove all things and hold fast to that which is good",
                         "For God so loved the world that He gave His only begotten Son"):
            _, mended = gates.mend_unreferenced_quotes(
                {"lesson": f'He wrote "{misquote}" to them.'}, CORPUS)
            self.assertEqual(mended, [], misquote)
        # ... and a verse too short to hold such a run is asked the exact
        # question instead, so two words of Scripture are still protected.
        _, mended = gates.mend_unreferenced_quotes({"lesson": 'It reads "Jesus wept" here.'}, CORPUS)
        self.assertEqual(mended, [])
        # while a speaker's longer sentence is still mended
        for speech in ("you cannot negotiate with what you did not create",
                       "we build it so the family can use it tomorrow"):
            _, mended = gates.mend_unreferenced_quotes(
                {"lesson": f'He said "{speech}" then.'}, CORPUS)
            self.assertEqual(mended, [speech])

        # The glyph a writer typed must not decide it: the corpus writes U+2019.
        straight = 'He wrote "And Joseph\'s master took him" to them.'
        self.assertTrue(CORPUS.contains_phrase("And Joseph’s master took him"))
        _, mended = gates.mend_unreferenced_quotes({"lesson": straight}, CORPUS)
        self.assertEqual(mended, [], "a straight apostrophe must not demote a verse")

        # Nested structures are walked, and non-strings survive untouched.
        deep = {"levels": {"child": said}, "benefits": [said], "n": 7, "ok": True}
        out, mended = gates.mend_unreferenced_quotes(deep, CORPUS)
        self.assertEqual(len(mended), 2)
        self.assertNotIn('"', out["levels"]["child"])
        self.assertNotIn('"', out["benefits"][0])
        self.assertEqual((out["n"], out["ok"]), (7, True))

    def test_proven_to_catch_the_mend_in_both_directions(self):
        """Neuter each half and a case above must fail."""
        # (1) mend nothing -> the speaker's words keep their quotes
        with unittest.mock.patch.object(gates, "QUOTED", re.compile(r"(?!x)x")):
            _, mended = gates.mend_unreferenced_quotes(
                {"lesson": 'He said, "the covenant is not a contract" today.'}, CORPUS)
            self.assertEqual(mended, [])  # the live case asserts one span

        # (2) mend everything -> a verse that forgot its reference is demoted
        class Blind:
            def echoes_scripture(self, span, min_run=4):
                return False
        _, mended = gates.mend_unreferenced_quotes(
            {"lesson": 'He wrote "Prove all things" to them.'}, Blind())
        self.assertEqual(mended, ["Prove all things"])  # the live case asserts none

        # (3) the EXACT test, which is what shipped first and was wrong: a
        # misquoted verse is in no corpus, so it was demoted to our prose.
        class Exact:
            def echoes_scripture(self, span, min_run=4):
                return CORPUS.contains_phrase(span)
        _, mended = gates.mend_unreferenced_quotes(
            {"lesson": 'He wrote "Prove all things and hold fast to that which is good" to them.'},
            Exact())
        self.assertEqual(len(mended), 1, "the exact test demotes a misquote; the run test must not")

        # (4) an unreadable corpus must answer True, never False
        empty = gates.Corpus(repo=tempfile.mkdtemp())
        self.assertTrue(empty.contains_phrase("anything at all"))
        self.assertTrue(empty.echoes_scripture("anything at all here and more"))

    def test_unresolvable_and_shouted(self):
        self.assertEqual(gates.check_span(CORPUS, "x", "Psalms", "121", "99")["kind"], "unresolvable")
        self.assertEqual(gates.check_span(CORPUS, "Behold, he that keepeth Israel shall NEITHER slumber", "Psalms", "121", "4")["kind"], "shouted")
        self.assertIsNone(gates.check_span(CORPUS, "alike abomination to the LORD", "Proverbs", "20", "10"))

    def test_quotation_gate_catches_each_class(self):
        for text, needle in (('He said "hold fast" today.', "with a reference"),
                             ('"Prove all things ... good" (1 Thessalonians 5:21)', "ellipsis"),
                             ("See DR-0643.", "record id"), ("Half, 50 % of us.", "percentage"),
                             ("“Prove all things”", "curly")):
            m = {"lesson": text}
            probs = gates.quotation_gate(m)["problems"]
            self.assertTrue(any(needle in p for p in probs), (text, probs))

    def test_voice_gate(self):
        self.assertFalse(gates.voice_gate({"lesson": "God keeps us."})["passed"])
        self.assertTrue(gates.voice_gate({"lesson": 'Yahweh keeps us. "For God so loved the world" (John 3:16)'})["passed"])
        self.assertFalse(gates.voice_gate({"lesson": "Satan lost."})["passed"])
        self.assertFalse(gates.voice_gate({"lesson": "we follow jesus"})["passed"])

    def test_the_voice_gate_says_WHICH_shape_of_God_it_refused(self):
        """DR-1670. `generic-God-not-Yahweh` refused 25 of the 33 waiting rows and
        could not say which use, so nothing could decide whether the writer was
        wrong or the gate stricter than the rule. The refusal now names the shape
        -- in this module's own constants, never a span of the draft."""
        for text, needle in (
            ("God's people were brought out", 'the possessive "God\'s"'),
            ("God the Father sent His Son", 'the "God the" a title construct'),
            ("God is love", 'the generic "God" in our own voice'),
        ):
            probs = gates.voice_gate({"lesson": text})["problems"]
            self.assertFalse(gates.voice_gate({"lesson": text})["passed"], text)
            self.assertTrue(any(needle in p for p in probs), (text, probs))

    def test_the_covenant_construct_is_ALLOWED_and_the_near_misses_are_not(self):
        """DR-1672, and the rule decided it. DR-0210's own test is "the reader must
        never be left guessing which god is meant", it says in the same breath
        "not a mechanical find-replace", and CLAUDE.md forbids a blind sweep
        BECAUSE it corrupts the text. "the God of Abraham" names Him by covenant
        -- already clear, and unconvertible ("the Yahweh of Abraham" is the
        corruption). The near misses stay refused: a possessive carries no
        qualifier, and "the Father" alone is already allowed and clearer."""
        for text in ("the God of Abraham, Isaac and Jacob brought them out",
                     "the God of Israel keeps His word",
                     "Yahweh, the God of Jacob, is our refuge"):
            self.assertTrue(gates.voice_gate({"lesson": text})["passed"], text)
        for text in ("God's people were brought out", "God the Father sent His Son",
                     "God is love", "we trust God"):
            self.assertFalse(gates.voice_gate({"lesson": text})["passed"], text)

    def test_PROVEN_TO_CATCH_an_allowed_construct_hiding_a_bare_God(self):
        """The allowed construct is still SUBTRACTED before the standalone check, so
        it can never smuggle a bare "God" past the gate by sitting in the same
        text. Drop that subtraction and this is what goes wrong."""
        both = gates.voice_gate({"lesson": "the God of Israel is one; God is love"})
        self.assertFalse(both["passed"])
        self.assertTrue(any(p.endswith('the generic "God" in our own voice (say Yahweh)')
                            for p in both["problems"]), both["problems"])
        # ...and the allowed construct is not ALSO filed as the standalone use.
        only = gates.voice_gate({"lesson": "the God of Israel is one"})
        self.assertEqual(only["problems"], [])

    def test_PROVEN_TO_CATCH_the_verdict_moves_for_exactly_the_declared_shapes(self):
        """DR-1670 named the shapes and moved no verdict; DR-1672 moved exactly ONE;
        the church NAME is the second and last (2026-12-08). The gate's historic
        bare `\\bGod\\b` search is still the oracle for every other shape, so any
        FURTHER divergence is a bug. This pins the intended differences by name
        and refuses all others -- a third one cannot arrive unannounced."""
        import re as _re
        allowed_now = {"the God of Abraham, Isaac and Jacob", "the God of Israel is one",
                       "The Church of the Living God in Champaign, Illinois",
                       "Church of the Living God"}
        corpus = [
            "the God of Abraham, Isaac and Jacob", "the God of Israel is one",
            "God's people", "God the Father", "God is love", "God of abraham",
            "the God of Israel is one; God is love",
            "the Godhead is three in one", "Yahweh brought them out", "godly fear",
            "the gods of Egypt", "Jesus is the Lamb of Yahweh", "", "God",
            "His word stands", "Gods of wood and stone", "God’s own hand",
            # the NAME is allowed; the common phrase it contains is not.
            "The Church of the Living God in Champaign, Illinois",
            "Church of the Living God",
            "He is the living God", "almighty God has spoken", "the true God answers",
        ]
        for text in corpus:
            ours = gates.our_voice(text)
            oracle = bool(_re.search(r"\bGod\b", ours))
            refused = bool(gates.god_shapes(ours))
            if text in allowed_now:
                self.assertTrue(oracle, text)       # the old gate DID refuse it
                self.assertFalse(refused, text)     # and now it does not
            else:
                self.assertEqual(oracle, refused, (text, gates.god_shapes(ours)))

    def test_PROVEN_TO_CATCH_the_church_name_the_gate_refused_and_no_repair_could_reach(self):
        """A congregation's legal name is a proper noun, not a way of naming Him.

        Before this, `The Church of the Living God in Champaign, Illinois` was
        refused as the standalone generic "God" AND left untouched by the
        repair (`_GOD_KEEP_AFTER` declines every qualified "God", because
        converting one mechanically is the corruption CLAUDE.md forbids). Both
        halves are asserted here, because it is the PAIR that made the row
        unclearable: a refusal the repair can reach costs one more attempt, a
        refusal it cannot reach costs every remaining attempt forever.
        """
        name = "The Church of the Living God in Champaign, Illinois"
        # The gate allows the name...
        self.assertEqual(gates.god_shapes(gates.our_voice(name)), [])
        self.assertTrue(gates.voice_gate({"lesson": "He preached it at " + name})["passed"])
        # ...and the repair still leaves it byte for byte, so nothing rewrites
        # a real institution's name on the way through.
        notes = []
        self.assertEqual(gates.voice_text(name, notes), name)

    def test_PROVEN_TO_CATCH_the_name_does_not_decide_the_phrase(self):
        """The scope line. Whether the common phrase "the living God" may stand in
        our own voice is Darrell's open ruling (#3026 / DR-1782, on `hold`), and
        allowing the church NAME must not decide it by the back door. "Living"
        capitalised is a proper noun; lowercase is the phrase. If this ever goes
        green, the name entry has widened into the ruling."""
        for phrase in ("He is the living God", "almighty God has spoken",
                       "the true God answers", "one God, one Lord"):
            self.assertTrue(gates.god_shapes(gates.our_voice(phrase)), phrase)
        # And the name cannot smuggle a bare "God" through beside it: the
        # allowed span is still subtracted before the standalone check.
        both = gates.voice_gate(
            {"lesson": "The Church of the Living God in Champaign, Illinois; God is love"})
        self.assertFalse(both["passed"])

    def test_the_gate_allows_the_name_the_writer_is_TOLD_to_write(self):
        """ONE INSTRUCTION, TWO READERS -- the writer and the gate. lesson_writer.py
        instructs the writer to name this church; the gate must allow the name
        as the writer is told to spell it. Read from the writer's own file, not
        retyped here, so a change to either side has to face the other."""
        with open(os.path.join(HERE, "lesson_writer.py"), encoding="utf-8") as f:
            prompt = f.read()
        spelled = re.findall(r"[Tt]he Church of the Living God[^\"']*", prompt)
        self.assertTrue(spelled, "the writer no longer names the church -- re-read this pair")
        for s in spelled:
            self.assertEqual(gates.god_shapes(gates.our_voice(s.strip())), [], s)

    def test_quoted_Scripture_is_never_touched_by_any_of_this(self):
        """The DR-0076 bright line. our_voice() strips every quoted span first, so
        the KJV's own "God" is never seen by the voice gate -- before or after
        DR-1672."""
        verse = 'Yahweh is faithful. "For God so loved the world" (John 3:16)'
        self.assertTrue(gates.voice_gate({"lesson": verse})["passed"])
        self.assertEqual(gates.god_shapes(gates.our_voice(verse)), [])

    def test_holy_names_in_step_with_typographic_theology(self):
        with open(os.path.join(REPO, "app/src/lib/typographic-theology.js"), encoding="utf-8") as f:
            js = f.read()
        block = js[js.index("HOLY_NAME_WORDS = ["):]
        block = block[:block.index("];")]
        import re
        self.assertEqual(tuple(re.findall(r"'([^']+)'", block)), gates.HOLY_NAME_WORDS)

    @unittest.skipIf(shutil.which("node") is None, "node not on this machine")
    def test_parity_the_repo_own_gates_agree_with_python_on_a_published_lesson(self):
        # L205 (the first lesson under the talk-together rule, DR-0733), exported
        # by node from the real catalog, gated by both layers.
        script = ("import('{}/app/src/lib/living-lessons-class.js').then(m => process.stdout.write("
                  "JSON.stringify(m.LIVING_LESSONS_MODULES.find(x => x.id.startsWith('ll205-')))))").format(REPO)
        # Plain node reads the per-file lessons only through the preload (DR-1468).
        mod = json.loads(subprocess.run(["node", "--import", "./scripts/register-json-imports.mjs", "-e", script],
                                        cwd=REPO, capture_output=True, check=True).stdout)
        js = gates.node_band_gates(mod, repo=REPO)
        self.assertNotIn("skipped", js, js)
        py = gates.verse_gate(mod, CORPUS)
        self.assertEqual((py["spans"], py["verbatim"]), (js["verse"]["spans"], js["verse"]["verbatim"]))
        self.assertTrue(js["passed"], js)
        self.assertEqual(js["talkTogether"]["passed"], gates.talk_together_gate(mod)[0])
        self.assertTrue(js["talkTogether"]["passed"])
        drift = json.loads(json.dumps(mod))
        self.assertIn("let God be true, but every man a liar", drift["lesson"])
        drift["lesson"] = drift["lesson"].replace("let God be true, but every man a liar", "let God be true, but every man a fool")
        self.assertFalse(gates.node_band_gates(drift, repo=REPO)["verse"]["passed"])
        self.assertFalse(gates.verse_gate(drift, CORPUS)["passed"])


class Selection(unittest.TestCase):
    def v(self, name, passed=True, verse=True, verbatim=10):
        return {"writer": name, "elapsed_ms": 1, "gates": {"passed": passed, "verse_passed": verse,
                                                            "verse": {"verbatim": verbatim}, "structure": {"counts": {}}}}

    def test_primary_ships_when_it_passes(self):
        self.assertEqual(gates.select_version([self.v("b", verbatim=99), self.v("a")], "a")[0]["writer"], "a")

    def test_best_passing_when_primary_fails(self):
        c, why = gates.select_version([self.v("a", passed=False), self.v("b", verbatim=5), self.v("c", verbatim=9)], "a")
        self.assertEqual(c["writer"], "c")
        self.assertIn("did not pass", why)

    def test_PROVEN_TO_CATCH_a_verse_failed_version_never_ships_even_as_primary(self):
        c, _ = gates.select_version([self.v("a", passed=True, verse=False)], "a")
        self.assertIsNone(c)


# =============================================================================
# deterministic stages
# =============================================================================

class Stages(unittest.TestCase):
    def test_eligibility_mirrors_the_routine(self):
        cases = [(["lesson"], OWNER, True), (["lesson", "lesson-captured"], OWNER, False),
                 (["lesson", "voice"], OWNER, False), (["lesson", "voice", "voice-transcript"], OWNER, True),
                 (["lesson", "voice-failed"], OWNER, False), (["lesson"], "member", False),
                 (["lesson", "lesson-approved"], "member", True), (["lesson", "canary"], OWNER, False),
                 (["lesson", "awaiting-review"], OWNER, False),
                 (["lesson", "withdrawn"], OWNER, False),
                 (["lesson", "voice", "voice-transcript", "withdrawn"], OWNER, False),
                 # MAX_ATTEMPTS is 5 (DR-1676, raised from DR-1641's 4 because the
                 # gate changed under the rows): two and four spent attempts still
                 # have an informed retry left, five are spent. The literals are
                 # kept -- a case reading the constant could not catch a loop.
                 (["lesson", "build:failed@2026-09-29T00:00:00Z", "build:failed@2026-09-29T01:00:00Z"], OWNER, True),
                 (["lesson", "build:failed@2026-09-29T00:00:00Z", "build:failed@2026-09-29T01:00:00Z",
                   "build:failed@2026-09-29T02:00:00Z", "build:failed@2026-09-29T03:00:00Z"], OWNER, True),
                 (["lesson", "build:failed@2026-09-29T00:00:00Z", "build:failed@2026-09-29T01:00:00Z",
                   "build:failed@2026-09-29T02:00:00Z", "build:failed@2026-09-29T03:00:00Z",
                   "build:failed@2026-09-29T04:00:00Z", lb.code_tag()], OWNER, False)]
        for tags, who, ok in cases:
            self.assertEqual(lb.eligibility(row("r", TEACHING, tags, who))[0], ok, tags)

    def test_a_rate_limit_is_waited_out_not_counted_as_a_failed_lesson(self):
        """DR-1202, measured 2026-10-22: row d5480d79 failed twice in 34 seconds on
        the model API's 429 and fell to the Routine with nothing wrong in it. The
        real reason tag it carried is used here, byte for byte."""
        real = ('build-reason:no version passed every gate (1 written): cli-local cli-local exit 1: '
                'oncurrency_limit":0,"budget":0},"by_type":{}},"is_error":true,"num_turns":1,'
                '"subtype":"success","api_error_status":429,"result":"Y')
        two = ["lesson", "build:failed@2026-10-22T01:24:20Z", "build:failed@2026-10-22T01:24:34Z", real]
        at = lambda hhmm: datetime.datetime.strptime("2026-10-22T" + hhmm + ":00Z", "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc).timestamp()
        self.assertTrue(lb.rate_limited(two))
        ok, why = lb.eligibility(row("r", TEACHING, two, OWNER), now=at("01:30"))
        self.assertFalse(ok)
        self.assertIn("waiting out the model's limit", why)
        # DR-1710: the wait DOUBLES -- 30 min after the first, 1 h after the
        # second -- so at 02:00 (35 min after the second) it still waits.
        ok, why = lb.eligibility(row("r", TEACHING, two, OWNER), now=at("02:00"))
        self.assertFalse(ok)
        self.assertIn("waiting out the model's limit", why)
        self.assertEqual(lb.eligibility(row("r", TEACHING, two, OWNER), now=at("02:30")), (True, "eligible"),
                         "after the cooldown it is offered again, though two attempts are spent")
        # NO COUNT STRANDS IT (DR-1829). The 13-try ceiling left 64 rows dead on
        # 2026-12-08 with nothing wrong in their words. Thirteen machine-side
        # failures are still the machine's: once the wait passes it is offered.
        spent = two + ["build:failed@2026-10-2{}T0{}:00:00Z".format(3 + h // 9, h % 9) for h in range(11)]
        self.assertEqual(lb.failed_attempts(spent), 13)
        self.assertEqual(lb.eligibility(row("r", TEACHING, spent, OWNER), now=at("09:00") + 30 * 86400), (True, "eligible"))
        # THE SERVICE'S RULE IS THE TRIGGER, and it is the brake against a loop:
        # a row the machine failed waits for the house's next WAKE after that
        # failure, so a failure can never re-offer itself.
        last = lb.last_failed_at(spent)
        ok, why = lb.eligibility(row("r", TEACHING, spent, OWNER), now=last + 10 ** 6, woke_at=last - 1)
        self.assertFalse(ok, "PROVEN TO CATCH: no wake since its failure, so it waits however long it has been")
        self.assertIn("next wake", why)
        self.assertEqual(lb.eligibility(row("r", TEACHING, spent, OWNER), woke_at=last + 1), (True, "eligible"))

    def test_the_rate_limit_signal_survives_the_200_character_cut(self):
        """DR-1232, measured 2026-10-27 on fifteen rows (lesson_versions.error, read
        over the tailnet): the CLI's envelope puts api_error_status ~250 characters
        into its 400-byte tail, so after reason_tag's 200-character cut the tag
        ended at `"killed":{"parent"` and rate_limited() saw nothing. The rows
        were counted as two failed lessons with nothing wrong in them. The real
        400-byte tail is used here, byte for byte."""
        tail = ('ailed":0,"killed":{"parent":0,"user":0,"system":0},"refused":{"depth_limit":0,'
                '"concurrency_limit":0,"budget":0},"by_type":{}},"is_error":true,"num_turns":1,'
                '"subtype":"success","api_error_status":429,"result":"You have hit your limit",'
                '"type":"result","duration_ms":465,"uuid":"0f6d1c2e-aaaa-bbbb-cccc-1234567890ab","queued_turn_count":0}')
        why = "no version passed every gate (1 written): cli-local cli-local exit 1: " + tail
        self.assertGreater(why.index("429"), 200, "the fixture reproduces the cut: 429 sits past 200 characters")
        tag = lb.reason_tag(why)
        self.assertTrue(tag.startswith("build-reason:rate-limited: no version passed"), tag)
        self.assertLessEqual(len(tag), len("build-reason:") + 200)
        self.assertTrue(lb.rate_limited(["lesson", tag]))
        # PROVEN TO CATCH: the old cut alone loses the signal
        old = "build-reason:" + why[:200]
        self.assertFalse(lb.rate_limited(["lesson", old]), "the old tag ends before 429 and reads as a plain failure")
        # a reason that is not a rate limit is untouched
        self.assertEqual(lb.reason_tag("verse gate: Numbers 35:11 not verbatim"),
                         "build-reason:verse gate: Numbers 35:11 not verbatim")
        # and one that already says so is not prefixed twice
        self.assertEqual(lb.reason_tag("rate-limited: HTTP 429"), "build-reason:rate-limited: HTTP 429")

    def test_a_failed_cli_run_names_its_status_first(self):
        """DR-1232: the writer's error opens with HTTP <status> so a reader (and
        the 200-character tag) sees the rate limit before the envelope's noise."""
        out = ('{"type":"result","subtype":"success","is_error":true,"num_turns":1,'
               '"api_error_status":429,"result":"You have hit your limit","duration_ms":465,'
               '"usage":{},"total_cost_usd":0}').encode("utf-8")
        said = lw.cli_failure_tail(out, b"")
        self.assertTrue(said.startswith("HTTP 429 (success): You have hit your limit"), said)
        self.assertTrue(lb.rate_limited([lb.reason_tag("cli-local exit 1: " + said)]))
        # not an envelope: the old tail, unchanged
        self.assertEqual(lw.cli_failure_tail(b"", b"claude: command not found"), "claude: command not found")

    def test_a_stuck_ref_in_the_builder_s_own_clone_is_healed_then_fetched_again(self):
        """DR-1232, measured 2026-10-27: two re-offered teachings died in Git.fetch()
        on "(unable to update local ref)" -- the builder's own clone, not the
        teaching -- and were tagged build:failed for it."""
        d = tempfile.mkdtemp()
        os.makedirs(os.path.join(d, "repo", ".git", "refs", "remotes", "origin"))
        lock = os.path.join(d, "repo", ".git", "refs", "remotes", "origin", "stuck.lock")
        open(lock, "w").close()
        calls = []
        stuck = ["* [new branch] fix/corpus -> origin/fix/corpus (unable to update local ref)"]
        def fake_run(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            calls.append(argv[3:])
            if argv[3] == "fetch" and stuck:
                raise RuntimeError("git -C repo exit 1: " + stuck.pop())
            return ""
        git = lb.Git(data_dir=d)
        with unittest.mock.patch.object(lb, "_run", fake_run):
            git.fetch()
        fetches = [c for c in calls if c and c[0] == "fetch"]
        self.assertEqual(len(fetches), 2, "fetch, heal, fetch again")
        healed = [c[0] for c in calls if c and c[0] in ("remote", "pack-refs", "gc")]
        self.assertEqual(healed, ["remote", "pack-refs", "gc"])
        self.assertFalse(os.path.exists(lock), "the stale lock is gone")
        # PROVEN TO CATCH: a failure that is not a stuck ref is raised at once, untouched
        calls.clear()
        def plain_fail(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            calls.append(argv[3:])
            if argv[3] == "fetch":
                raise RuntimeError("git -C repo exit 128: fatal: could not read from remote repository")
            return ""
        with unittest.mock.patch.object(lb, "_run", plain_fail):
            with self.assertRaises(RuntimeError):
                git.fetch()
        self.assertEqual(len([c for c in calls if c and c[0] == "fetch"]), 1)
        # and a ref that stays stuck after the heal is still a failure, said once more
        def always_stuck(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            if argv[3] == "fetch":
                raise RuntimeError("git -C repo exit 1: (unable to update local ref)")
            return ""
        with unittest.mock.patch.object(lb, "_run", always_stuck):
            with self.assertRaises(RuntimeError):
                git.fetch()

    def test_the_readiness_probe_takes_the_same_lock_as_the_call(self):
        """DR-1749. DR-1232 serialized `claude -p` and left the PROBE unlocked,
        so the readiness check -- which the service runs on its own clock, not
        the build's -- could refresh the one sign-in file while a locked build
        was mid-call. Measured 2026-12-01: 9 rows died on "Failed to refresh
        OAuth token: another Claude Code process is refreshing it", and that
        night's two died 8 s and 9 s after build:writing -- the start of the
        call, where a colliding refresh lands, not the 9-11 minutes a healthy
        write takes.
        PROVEN TO CATCH: drop the `with one_at_a_time(...)` from probe() and
        `held` reads ['free', 'free'] -- both probe calls ran with the box-wide
        lock free, which is the defect."""
        import fcntl
        d = tempfile.mkdtemp()
        held = []

        def run(argv, **kw):
            fh = open(os.path.join(d, "cli-local.lock"), "a+")
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                held.append("free")
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
            except OSError:
                held.append("held")
            fh.close()

            class R:
                returncode = 0
                stdout = b'{"loggedIn": true}'
                stderr = b""
            return R()
        w = lw.CliLocal({"bin": "/bin/true", "lock_dir": d}, env={}, run=run, which=lambda x: "/bin/true")
        ok, why = w.probe()
        self.assertTrue(ok, why)
        # --version and auth status: BOTH inside the lock the build also takes.
        self.assertEqual(held, ["held", "held"], "the probe ran outside the box-wide lock")
        with lw.one_at_a_time(os.path.join(d, "cli-local.lock")):
            pass  # released afterwards, so the next build is not wedged

    def test_a_stale_config_lock_is_the_clones_own_and_is_healed_not_blamed(self):
        """DR-1252, measured 2026-10-27 on the twelve waiting rows: three died
        with "could not lock config file .git/config: File exists" -- a stale
        .git/config.lock left by a killed run. STUCK_REF does not match that
        sentence and heal_refs() only walks refs/remotes/origin, so the lock
        was outside both the pattern and the cure, and the TEACHING was handed
        back tagged build:failed for a lock file belonging to the machine."""
        d = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, d, True)
        gitdir = os.path.join(d, "repo", ".git")
        os.makedirs(gitdir)
        lock = os.path.join(gitdir, "config.lock")
        open(lock, "w").close()
        os.utime(lock, (time.time() - 3600, time.time() - 3600))  # an hour old: leftover

        calls = []
        stuck = [True]
        def fake_run(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            calls.append(argv[3:])
            if argv[3] == "config" and stuck:
                stuck.pop()
                raise RuntimeError("git -C repo exit 255: error: could not lock config file "
                                   ".git/config: File exists")
            return ""
        git = lb.Git(data_dir=d)
        with unittest.mock.patch.object(lb, "_run", fake_run):
            git.ensure()

        self.assertFalse(os.path.exists(lock), "the stale config lock is gone")
        names = [c[1] for c in calls if c and c[0] == "config"]
        # user.name fails, the lock is cleared, then BOTH identity writes run.
        self.assertEqual(names, ["user.name", "user.name", "user.email"])

        # PROVEN TO CATCH: without the config arm, the same failure escapes and
        # the row is blamed for it.
        calls.clear()
        stuck2 = [True]
        def fake_run2(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            calls.append(argv[3:])
            if argv[3] == "config" and stuck2:
                stuck2.pop()
                raise RuntimeError("git -C repo exit 255: error: could not lock config file "
                                   ".git/config: File exists")
            return ""
        with unittest.mock.patch.object(lb, "STUCK_CONFIG", re.compile(r"\bmatches nothing\b")):
            with unittest.mock.patch.object(lb, "_run", fake_run2):
                with self.assertRaises(RuntimeError) as caught:
                    git.ensure()
        self.assertIn("could not lock config file", str(caught.exception))

        # A failure that is NOT a config lock is raised at once, untouched.
        def other_fail(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            if argv[3] == "config":
                raise RuntimeError("git -C repo exit 128: fatal: not a git repository")
            return ""
        with unittest.mock.patch.object(lb, "_run", other_fail):
            with self.assertRaises(RuntimeError):
                git.ensure()

        # And a lock that stays after the heal is still a failure, said once more.
        def always_locked(argv, cwd=None, env=None, timeout=600, input_bytes=None):
            if argv[3] == "config":
                raise RuntimeError("git -C repo exit 255: error: could not lock config file .git/config: File exists")
            return ""
        with unittest.mock.patch.object(lb, "_run", always_locked):
            with self.assertRaises(RuntimeError):
                git.ensure()

    def test_heal_locks_never_races_a_git_that_is_still_running(self):
        """A lock younger than STALE_LOCK_SECONDS may be held by a live git, so
        it is left alone. This is the one way the cure could do harm, and the
        floor is what removes it."""
        d = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, d, True)
        gitdir = os.path.join(d, "repo", ".git")
        os.makedirs(gitdir)
        fresh = os.path.join(gitdir, "index.lock")
        stale = os.path.join(gitdir, "config.lock")
        for p in (fresh, stale):
            open(p, "w").close()
        now = time.time()
        os.utime(fresh, (now - 1, now - 1))
        os.utime(stale, (now - lb.STALE_LOCK_SECONDS - 1, now - lb.STALE_LOCK_SECONDS - 1))

        removed = lb.Git(data_dir=d).heal_locks(now=now)
        self.assertEqual(removed, ["config.lock"])
        self.assertTrue(os.path.exists(fresh), "a lock a live git may hold is left alone")
        self.assertFalse(os.path.exists(stale))

        # It reports what it removed, and a clone with no locks is not an error.
        self.assertEqual(lb.Git(data_dir=d).heal_locks(now=now), [])
        # Every entry is a TOP-LEVEL file in .git, never a path into refs/ --
        # the individual ref locks under refs/remotes/origin stay heal_refs()'s
        # business, so the two cures cannot collide. (packed-refs.lock is a
        # top-level file despite its name, which is why this checks for a path
        # separator rather than for the word "refs".)
        for name in lb.CLONE_LOCKS:
            self.assertNotIn(os.sep, name, name)
            self.assertTrue(name.endswith(".lock"), name)

    def test_a_sign_in_refresh_race_is_a_passing_moment_and_the_cli_runs_one_at_a_time(self):
        """DR-1232, measured 2026-10-27 01:55Z: six builds started at once; each
        writer died in ~7 s with the CLI's own sentence below. The row is waited
        out like a rate limit, and the CLI is called under one lock per box."""
        out = ('{"type":"result","subtype":"success","subagent_stats":{"total":0,"failed":0,"killed":{"parent":0,"user":0,'
               '"system":0},"refused":{"depth_limit":0,"concurrency_limit":0,"budget":0},"by_type":{}},"is_error":true,'
               '"num_turns":1,"session_id":"0f6d1c2e-aaaa-bbbb-cccc-1234567890ab","permission_denials":[],"api_error_status":null,'
               '"result":"Failed to refresh OAuth token: another Claude Code process is refreshing it or exited mid-refresh. Try again.",'
               '"duration_ms":7157,"uuid":"1a2b3c4d-aaaa-bbbb-cccc-1234567890ab","queued_turn_count":0,"result_index":0}').encode("utf-8")
        said = lw.cli_failure_tail(out, b"")
        self.assertTrue(said.startswith("cli error (success): Failed to refresh OAuth token"), said)
        tag = lb.reason_tag("no version passed every gate (1 written): cli-local cli-local exit 1: " + said)
        self.assertTrue(tag.startswith("build-reason:transient: no version passed"), tag)
        self.assertTrue(lb.rate_limited(["lesson", tag]))
        # PROVEN TO CATCH: the shape that shipped blamed the teaching
        old_tail = (b"" + out)[-400:].decode("utf-8")
        self.assertGreater(old_tail.index("Failed to refresh"), 127, "the fixture reproduces the cut: the sentence sits past it")
        old_tag = "build-reason:" + ("no version passed every gate (1 written): cli-local cli-local exit 1: " + old_tail)[:200]
        self.assertFalse(lb.rate_limited(["lesson", old_tag]), "the old tag ends before the sentence and reads as a plain failure")
        # the lock: two writers on one box take turns; a crashed holder never wedges the next
        d = tempfile.mkdtemp()
        held = []
        def run(argv, **kw):
            import fcntl
            fh = open(os.path.join(d, "cli-local.lock"), "a+")
            try:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                held.append("free")   # the lock was NOT held during the call
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
            except OSError:
                held.append("held")
            fh.close()
            class R: returncode, stdout, stderr = 0, b'{"type":"result","subtype":"success","is_error":false,"result":"ok","usage":{}}', b""
            return R()
        w = lw.CliLocal({"bin": "/bin/true", "lock_dir": d}, env={}, run=run, which=lambda x: "/bin/true")
        w.transmit("hello", 10)
        self.assertEqual(held, ["held"], "the call ran under the box-wide lock")
        self.assertFalse(os.path.exists(os.path.join(d, "cli-local.lock.locked")))
        with lw.one_at_a_time(os.path.join(d, "cli-local.lock")):
            pass  # a second take after release does not block

    def test_PROVEN_TO_CATCH_a_real_failure_still_stops_at_the_budget(self):
        """The budget is 5 since DR-1676 (DR-1641's 4, DR-0697's 2 before that).
        The literal is kept on purpose: a case that read MAX_ATTEMPTS could not
        catch it being raised to a loop. Raising it is a DECISION each time, with
        a measured reason -- never a default, and never unbounded."""
        reason = ("build-reason:no version passed every gate (1 written): "
                  "verse gate: Numbers 35:11 not verbatim")
        five = ["lesson"] + [f"build:failed@2026-10-22T0{h}:00:00Z"
                             for h in (1, 2, 3, 4, 5)] + [reason, lb.code_tag()]
        self.assertFalse(lb.rate_limited(five))
        self.assertEqual(lb.eligibility(row("r", TEACHING, five, OWNER), now=10 ** 10),
                         (False, "refused 5 times by the gates: offered again when the builder's code changes"))
        self.assertEqual(lb.MAX_ATTEMPTS, 5)
        # and the attempt before the last one is still offered
        four = ["lesson"] + [f"build:failed@2026-10-22T0{h}:00:00Z"
                             for h in (1, 2, 3, 4)] + [reason, lb.code_tag()]
        self.assertTrue(lb.eligibility(row("r", TEACHING, four, OWNER), now=10 ** 10)[0])
        # THE POINT OF THIS RAISE, pinned: the 33 rows stalled at "failed after
        # 4" are offered to the changed gate exactly once more (DR-1670/1672),
        # and then stop. One attempt, not a loop.
        self.assertTrue(lb.eligibility(row("r", TEACHING, four, OWNER), now=10 ** 10)[0])
        self.assertFalse(lb.eligibility(row("r", TEACHING, five, OWNER), now=10 ** 10)[0])

    def test_a_withdrawn_row_is_nobody_s_to_build_and_never_waits(self):
        """DR-1142: its person took it back from the lesson door. The reason is
        named, the bell does not count it as waiting, and the database reads
        that select it (pending, waiting_tags) carry the same exclusion."""
        import inspect
        self.assertEqual(lb.eligibility(row("r", TEACHING, ["lesson", "withdrawn"], OWNER)), (False, "withdrawn by its person"))
        self.assertTrue(lb.bell_waits(["lesson"]))
        self.assertFalse(lb.bell_waits(["lesson", "withdrawn"]))
        self.assertIn('withdrawn', inspect.getsource(lb.Db.pending))
        self.assertIn("tags ? 'withdrawn'", inspect.getsource(lb.Db.waiting_tags))

    def test_one_teaching_groups_the_transcript_and_the_typed_copy(self):
        t = row("t", "Lesson. A spoken lesson, transcribed by Whisper. " + TEACHING, ["lesson", "voice-transcript", "of:orig"])
        typed = row("x", TEACHING, at="2026-09-29T05:01:00")
        other = row("o", "Joseph kept the grain for seven years and the famine came as the dream foretold it.")
        g = lb.group_teaching(t, [t, typed, other])
        self.assertEqual([r["id"] for r in g], ["t", "x"])
        self.assertEqual(lb.companion_ids(g), ["orig"])

    def test_already_built(self):
        fps = lb.fingerprints(TEACHING)
        self.assertTrue(lb.already_built(fps, lb.normalize_for_search("xx " + TEACHING + " yy")))
        self.assertFalse(lb.already_built(fps, "nothing like it"))

    def test_numbers_are_atomic_across_parallel_builds(self):
        state = os.path.join(tempfile.mkdtemp(), "numbers.json")
        got = []
        ts = [threading.Thread(target=lambda i=i: got.append(lb.reserve_numbers(state, 195, 669, "b%d" % i))) for i in range(12)]
        for t in ts:
            t.start()
        for t in ts:
            t.join()
        self.assertEqual(len({g[0] for g in got}), 12)
        self.assertEqual(len({g[1] for g in got}), 12)
        self.assertEqual(min(g[0] for g in got), 196)
        lb.release_numbers(state, "b0")
        with open(state) as f:
            self.assertNotIn("b0", json.load(f)["inflight"])

    def test_the_real_files_take_a_lesson(self):
        with open(os.path.join(REPO, lb.LIVING), encoding="utf-8") as f:
            src = f.read()
        m = lb.lesson_module(make_lesson(), 196)
        out = lb.insert_module(src, lb.module_js(m))
        out2, weeks = lb.bump_weeks(out, 196, m["title"], "2026-09-29")
        self.assertIn("id: 'll196-the-keeper", out2)
        self.assertEqual(out2.count("export const LIVING_LESSONS_MODULES"), 1)
        with open(os.path.join(REPO, lb.CROSSLIST), encoding="utf-8") as f:
            cross = f.read()
        cl, n = lb.bump_crosslist(cross, 196, m["title"], 670, "2026-09-29")
        if lb.counts_derived(src):
            # DR-0677: the real files derive their counts; the bumps edit nothing.
            self.assertEqual((out2, weeks), (out, None))
            self.assertEqual((cl, n), (cross, None))
        else:
            self.assertIn("toBe({})".format(n), cl)
            for path, key in lb.BASELINES:
                with open(os.path.join(REPO, path), encoding="utf-8") as f:
                    before = json.load(f)[key]
                    f.seek(0)
                    after = json.loads(lb.bump_json_count(f.read(), key))[key]
                self.assertEqual(after, before + 1, path)
        with open(os.path.join(REPO, lb.INDEX), encoding="utf-8") as f:
            idx = lb.update_index(f.read(), lb.index_row(670, "DR-0670-x.md", 196, m["title"], "s"), 670, "x", "2026-09-29")
        self.assertIn("[DR-0670](DR-0670-x.md)", idx)

    def test_derived_counts_are_detected_and_pinned_counts_still_bump(self):
        derived = "export const LIVING_LESSONS_META = {\n  get weeks() { return LIVING_LESSONS_MODULES.length; },\n};"
        pinned = "export const LIVING_LESSONS_META = {\n  weeks: 195, // L195 x (2026-09-28) · \n};"
        self.assertTrue(lb.counts_derived(derived))
        self.assertFalse(lb.counts_derived(pinned))
        self.assertEqual(lb.bump_weeks(derived, 196, "T", "2026-09-29"), (derived, None))
        # PROVEN TO CATCH: the pinned regime still bumps, so detection is not a blanket skip.
        out, n = lb.bump_weeks(pinned, 196, "T", "2026-09-29")
        self.assertEqual(n, 196)
        self.assertIn("weeks: 196, // L196 T", out)
        self.assertEqual(lb.bump_crosslist("expect(mounted).toBeGreaterThanOrEqual(SCHOOL_FLOOR.lessons);", 196, "T", 670, "d")[1], None)
        with self.assertRaises(ValueError):
            lb.bump_weeks("no count at all", 196, "T", "d")
        self.assertEqual(lb.bump_json_count('{"note": 1}', "measuredLessons"), '{"note": 1}')

    @unittest.skipIf(shutil.which("node") is None, "node not on this machine")
    def test_the_written_module_is_valid_javascript_and_round_trips(self):
        m = lb.lesson_module(make_lesson(), 196)
        m["lesson"] += " It’s the Keeper's watch \\ and a 'quote'."
        js = "const x = " + lb.js_value(m, 0) + "; process.stdout.write(JSON.stringify(x));"
        back = json.loads(subprocess.run(["node", "-e", js], capture_output=True, check=True).stdout)
        self.assertEqual(back, m)

    def test_the_stage_vocabulary_is_documented(self):
        with open(os.path.join(HERE, "lesson_builder.py"), encoding="utf-8") as f:
            doc = f.read().split('"""')[1]
        for s in lb.STAGES + lb.OTHER_STAGES:
            self.assertIn(s, doc, s)
        self.assertEqual(lb.stage_times([lb.stage_tag("pushed", "2026-09-29T05:00:01Z")]), {"pushed": "2026-09-29T05:00:01Z"})


# =============================================================================
# the road, end to end with fakes
# =============================================================================

class TheBuilderRefusesWhatItsOwnTestWould(unittest.TestCase):
    """DR-1929. L408 (pull request 3171) passed every builder gate and failed two
    tests: its own generated voice test, and the app's count of tests with an
    unexplained question."""

    def test_PROVEN_TO_CATCH_a_question_with_no_explanation_fails_the_depth_gate(self):
        obj = make_lesson()
        module = lb.lesson_module(obj, 196)
        self.assertEqual(gates.quiz_unexplained(module), [])
        module["quiz"]["questions"][1]["explain"] = " "
        self.assertEqual(gates.quiz_unexplained(module), ["quiz question 2 has no explanation"])
        self.assertIn("quiz question 2 has no explanation", gates.depth_problems(module, 99))

    def test_the_generated_voice_test_lets_stand_the_names_the_voice_gate_lets_stand(self):
        js = lb.verse_test_js(lb.lesson_module(make_lesson(), 196), 196, 670, "2026-12-15", [{"id": "r1"}], {"writer": "tower-left", "family": "ollama"})
        self.assertIn(".replace(/Church\\s+of\\s+the\\s+Living\\s+God\\b/g, ' ')", js)
        self.assertIn(".replace(/\\bGod\\s+of\\s+[A-Z]/g, ' ');", js)
        for name in ("The Church of the Living God in Champaign", "the God of Abraham"):
            self.assertEqual(gates.god_shapes(name), [], name)


class ALessonNumberLeavesNoHole(unittest.TestCase):
    """DR-1926: the app refuses a lesson whose number leaves an unreserved hole
    below it. Pull requests 3165 and 3166 were numbered past a branch that never
    landed and failed on that alone."""

    def test_PROVEN_TO_CATCH_the_number_is_the_lowest_free_above_main_and_is_reserved(self):
        with tempfile.TemporaryDirectory() as d:
            state, won = os.path.join(d, "n.json"), []

            def claim(kind, n):
                won.append((kind, n))
                return (kind, n) != ("ll", 198)

            # main holds 195; 196 is reserved on origin; a build here holds 197; 198 is lost in the race.
            self.assertEqual(lb.reserve_numbers(state, 195, 669, "a"), (196, 670))
            lb.release_numbers(state, "a")
            lb.reserve_numbers(state, 196, 669, "b")  # holds 197
            ll, dr = lb.reserve_numbers(state, 195, 700, "c", held_ll={196}, held_dr={705}, claim=claim)
            self.assertEqual((ll, dr), (199, 706))
            self.assertEqual(won, [("ll", 198), ("ll", 199), ("dr", 706)])

    def test_a_shipped_lesson_keeps_its_reservations_and_a_refused_one_gives_them_back(self):
        git = FakeGit()
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, git, [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        self.assertEqual(rep["outcome"], "published", rep)
        self.assertEqual((git.on_origin["ll"], git.on_origin["dr"]), ({196}, {670}))
        self.assertEqual(git.given_back, [])
        git = FakeGit(push_fails=True)
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, git, [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        self.assertEqual(rep["outcome"], "failed")
        self.assertEqual(sorted(git.given_back), [("dr", 670), ("ll", 196)])
        self.assertEqual(git.on_origin, {"ll": set(), "dr": set()})


class TheBuilderPublishesWhatTheAppRequires(unittest.TestCase):
    """DR-1922. Measured 2026-12-15 on pull request 3158 (L406, written by
    tower-left, every builder gate passed): the app's CI refused it for a lesson
    with no stories, a lesson appended to the one shared file, and headings the
    presenter could not find. Each is held here, where the build can still fail."""

    def publish(self, lesson=None):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        b, rep = build(db, git, [ScriptedWriter("claude", lesson or make_lesson(), primary=True)], mode="primary")
        return git, b, rep

    def test_PROVEN_TO_CATCH_the_lesson_is_its_own_file_and_the_shared_files_are_not_touched(self):
        git, b, rep = self.publish()
        self.assertEqual(rep["outcome"], "published", rep)
        wt, lid = os.path.join(git.tmp, os.listdir(git.tmp)[0]), rep["lesson_id"]
        src = git.read(wt, lb.PER_FILE + lid + ".js")
        n = int(re.match(r"ll(\d+)-", lid).group(1))
        self.assertIn("export const ORDER = {};".format(n), src)
        self.assertIn("export const ADDED = '2026-09-29';", src)
        self.assertIn("export default {\n  id: '" + lid + "',", src)
        self.assertIn("  stories: [\n    {\n      kind: 'parable',\n      tone: 'light',", src)
        for shared in (lb.LIVING, lb.DATES):
            with open(os.path.join(REPO, shared), encoding="utf-8") as f:
                self.assertEqual(git.read(wt, shared), f.read(), shared + " is not edited by a new lesson")

    def test_PROVEN_TO_CATCH_a_lesson_short_of_its_stories_is_refused_on_the_nas(self):
        two = make_lesson()["stories"]
        self.assertEqual(gates.stories_problems({"stories": two}), [])
        for stories, word in (
            ([], "0 stories; the standard is 2"),
            (two[:1], "1 stories; the standard is 2"),
            ([two[0], dict(two[1], body="Too short to be a scene.")], "story 2 is 6 words"),
            ([two[0], dict(two[1], kind="note")], "story 2 is not a parable or a true story"),
            ([two[0], dict(two[1], title=" ")], "story 2 has no title"),
            ([two[0], dict(two[1], body=two[1]["body"] + ' He said "go" to them.')], "double quotation mark"),
            ([two[0], dict(two[1], body=two[1]["body"] + " Darrell came by.")], "real name of this house"),
            ([two[0], dict(two[1], kind="testimony")], "true story with no source"),
        ):
            got = gates.stories_problems({"stories": stories})
            self.assertTrue(any(word in g for g in got), (word, got))
        lesson = make_lesson()
        lesson["stories"] = two[:1]
        self.assertIn("stories must be at least two {kind, title, body} objects", lw.schema_problems(lesson))
        git, _, rep = self.publish(lesson)
        self.assertNotEqual(rep["outcome"], "published", "the build fails here, not in the app's CI")
        self.assertEqual(git.pushed, [])

    def test_PROVEN_TO_CATCH_a_movement_heading_is_one_the_presenter_can_find(self):
        body = dict(make_lesson(), movements=[
            {"title": "The Keeper.", "text": "The Keeper\n\nYahweh keeps His people."},
            {"title": "What is the scale?", "text": "One weight for all."}])
        text = lb.compose_lesson(body)
        self.assertIn("\n\n1. THE KEEPER. Yahweh keeps His people.", text, "capitals, and its own heading not said twice")
        self.assertIn("\n\n2. WHAT IS THE SCALE. One weight for all.", text)

    def test_PROVEN_TO_CATCH_the_files_are_laid_out_the_way_the_formatter_lays_them(self):
        long = "x" * 170
        self.assertEqual(lb.js_value(["a", "b"], 2, 10), "['a', 'b']", "a list that fits is one line")
        self.assertIn("\n", lb.js_value([long, "b"], 2, 10), "a list that does not fit is one value to a line")
        self.assertEqual(lb.js_pair("theme", long, 4, ": "), "theme:\n      '" + long + "'", "a long quoted string goes under its key")
        self.assertEqual(lb.js_pair("body", long, 4, ": "), "body: '" + long + "'", "but not under a key of four letters")
        self.assertEqual(lb.js_pair("lesson", long + "'s", 4, ": "), "lesson: `" + long + "'s`", "and never a template literal")
        self.assertEqual(lb.js_pair("const A", long, 0, " = "), "const A =\n  '" + long + "'")
        prettier = os.path.join(REPO, "app", "node_modules", "prettier", "bin", "prettier.cjs")
        if not (shutil.which("node") and os.path.isfile(prettier)):
            self.skipTest("node or app/node_modules is not here: the layout is checked against prettier where they are")
        module = lb.lesson_module(make_lesson(), 9001)
        module["anchor"]["theme"] = "The Keeper watches and the scale is honest. " * 6
        version, rows = {"writer": "tower-left", "family": "ollama"}, [{"id": "r1"}]
        files = {"ll9001.js": lb.lesson_file_js(module, 9001, 9001, "2026-12-15", rows, version),
                 "l9001.test.js": lb.verse_test_js(module, 9001, 9001, "2026-12-15", rows, version)}
        tmp = tempfile.mkdtemp(dir=os.path.join(REPO, "app", "src"))
        try:
            for name, text in files.items():
                with open(os.path.join(tmp, name), "w", encoding="utf-8", newline="\n") as f:
                    f.write(text)
            r = subprocess.run(["node", prettier, "--check"] + [os.path.join(tmp, n) for n in files],
                               cwd=os.path.join(REPO, "app"), capture_output=True, text=True, timeout=120)
            self.assertEqual(r.returncode, 0, (r.stdout + r.stderr)[-600:])
            with open(os.path.join(tmp, "ll9001.js"), "a", encoding="utf-8") as f:
                f.write("const  x = 1\n")
            r = subprocess.run(["node", prettier, "--check", os.path.join(tmp, "ll9001.js")],
                               cwd=os.path.join(REPO, "app"), capture_output=True, text=True, timeout=120)
            self.assertNotEqual(r.returncode, 0, "the check itself refuses a badly laid out file")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_a_string_with_an_apostrophe_is_written_the_way_the_formatter_keeps_it(self):
        self.assertEqual(lb.js_str("plain"), "'plain'")
        self.assertEqual(lb.js_str("Yahweh's Word"), "`Yahweh's Word`")
        self.assertEqual(lb.js_str("a `tick` and ${x} and Jesus' Name"), "`a \\`tick\\` and \\${x} and Jesus' Name`")


class Road(unittest.TestCase):
    def test_one_writer_builds_pushes_then_marks_the_row(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        b, rep = build(db, git, [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        tags = db.rows["r1"]["tags"]
        self.assertEqual(rep["outcome"], "published", rep)
        self.assertEqual(len(git.pushed), 1)
        for t in ("lesson-captured", "lesson-published", "lesson-id:" + rep["lesson_id"]):
            self.assertIn(t, tags)
        self.assertNotIn("lesson-building", tags)
        times = lb.stage_times(tags)
        for s in ("grouped", "writing", "gated", "numbered", "committed", "pushed", "published"):
            self.assertIn(s, times)
        self.assertTrue(times["pushed"] <= times["published"])
        self.assertEqual([x["published"] for x in db.versions_rows], [True])
        wt = os.path.join(git.tmp, b.build_id)
        with open(os.path.join(wt, "app/src/__tests__/living-lessons-l196-verses.test.js"), encoding="utf-8") as f:
            test = f.read()
        self.assertIn("PROVEN-TO-CATCH", test)
        self.assertIn(v("Psalms", 121, 4), test)

    def test_a_build_that_later_ships_does_not_stay_marked_failed(self):
        """DR-1187. A row whose first attempt failed keeps build-failed while a
        second attempt ships it, and afterwards reads "shipped ...
        [build-failed]" to every operator who looks. That happened to the real
        row a6f86a58 on 2026-10-21: made 03:07, a stage failed 03:39, the
        stale alarm rang 07:14, and it shipped as ll257 at 08:08 -- and the
        line still said build-failed, which cost six lookups to a reader
        deciding whether a teaching Darrell spoke had been lost. It had not.

        build-failed is a LIVE status flag, grouped with lesson-building in
        this file's own tag list, so the push clears it -- the sibling of the
        brake's promise that a killed build is "never left looking busy". The
        HISTORY stays: build:failed@<time> and build-reason:<why> are not
        touched, so the earlier attempt is still auditable.
        """
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building", "build-failed",
                                          lb.stage_tag("failed", "2026-10-21T03:39:34Z"),
                                          "build-reason:the first attempt stopped"])])
        b, rep = build(db, FakeGit(), [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        tags = db.rows["r1"]["tags"]
        self.assertEqual(rep["outcome"], "published", rep)
        # It shipped, so it does not read as failed any more.
        self.assertNotIn("build-failed", tags)
        self.assertIn("lesson-published", tags)
        self.assertIn("lesson-id:" + rep["lesson_id"], tags)
        # And nothing was erased: the failed attempt is still on the record,
        # with its reason, which is the whole difference between clearing a
        # stale flag and hiding a failure.
        times = lb.stage_times(tags)
        self.assertEqual(times["failed"], "2026-10-21T03:39:34Z")
        self.assertIn("build-reason:the first attempt stopped", tags)
        # The milestone both sides compute now agrees with the tags.
        self.assertEqual(lb.bell_milestone(tags), "shipped")
        del b

    def preview_build(self, previewer):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        b, rep = build(db, git, [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary", previewer=previewer)
        return db, git, rep

    def test_a_pushed_lesson_is_written_as_a_preview_through_the_publish_gate(self):
        calls = []

        def previewer(wt, course, lid, branch):
            calls.append((course, lid, branch, os.path.isdir(wt)))
            return {"passed": True, "rows": {"lessons": [{"lesson_id": lid, "status": "preview", "pr_url": "https://x/pr/1"}]}}
        db, git, rep = self.preview_build(previewer)
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(calls, [("living-lessons", rep["lesson_id"], rep["branch"], True)])
        self.assertEqual(len(db.previews), 1)
        times = lb.stage_times(db.rows["r1"]["tags"])
        self.assertTrue(times["pushed"] <= times["previewed"] <= times["published"])
        self.assertTrue(rep["preview"]["written"])

    def test_PROVEN_TO_CATCH_a_refused_preview_writes_nothing_and_never_blocks_the_lesson(self):
        db, git, rep = self.preview_build(lambda *a: {"passed": False, "fresh": ["verse :: ll196 :: drift"]})
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(len(git.pushed), 1)
        self.assertFalse(getattr(db, "previews", []))
        self.assertNotIn("previewed", lb.stage_times(db.rows["r1"]["tags"]))
        self.assertTrue(any("preview refused by the curriculum gate" in t for t in db.rows["r1"]["tags"]))
        for res in ({"skipped": "no node_modules"}, RuntimeError("boom")):
            def pv(*a, res=res):
                if isinstance(res, Exception):
                    raise res
                return res
            db, _, rep = self.preview_build(pv)
            self.assertEqual(rep["outcome"], "published")
            self.assertIn("skipped", rep["preview"])
            self.assertFalse(getattr(db, "previews", []))

    def test_the_node_previewer_says_so_without_node_modules(self):
        self.assertIn("no node_modules", lb.node_preview(tempfile.mkdtemp(), "living-lessons", "ll1-x", "b")["skipped"])

    def test_PROVEN_TO_CATCH_a_failed_push_never_marks_the_row_captured(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(push_fails=True), [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        tags = db.rows["r1"]["tags"]
        self.assertEqual(rep["outcome"], "failed")
        self.assertNotIn("lesson-captured", tags)
        self.assertIn("build-failed", tags)
        self.assertTrue(any(t.startswith("build-reason:") and "push refused" in t for t in tags))

    def test_PROVEN_TO_CATCH_a_verse_drift_fails_the_build_and_nothing_is_pushed(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        _, rep = build(db, git, [ScriptedWriter("claude", make_lesson(drift="unfixable"), primary=True)], mode="primary")
        self.assertEqual(rep["outcome"], "failed")
        self.assertEqual(git.pushed, [])
        self.assertNotIn("lesson-captured", db.rows["r1"]["tags"])
        self.assertTrue(any("Psalms 121:4" in t for t in db.rows["r1"]["tags"] if t.startswith("build-reason:")))

    def test_PROVEN_TO_CATCH_more_than_one_version_waits_for_Darrell_and_never_auto_ships(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit(forbid=True)
        ws = [ScriptedWriter("claude", make_lesson(), primary=True), ScriptedWriter("gemini", make_lesson(), family="gemini")]
        _, rep = build(db, git, ws, mode="all-at-once")
        self.assertEqual(rep["outcome"], "awaiting-review")
        self.assertIn("awaiting-review", db.rows["r1"]["tags"])
        self.assertNotIn("lesson-captured", db.rows["r1"]["tags"])
        self.assertEqual(len(db.versions_rows), 2)
        self.assertFalse(any(x["published"] for x in db.versions_rows))
        self.assertEqual(len({x["prompt_sha256"] for x in db.versions_rows}), 1)
        # the same two writers in PRIMARY mode ship on their own
        db2 = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep2 = build(db2, FakeGit(), ws, mode="primary")
        self.assertEqual(rep2["outcome"], "published")

    def test_a_recorder_test_builds_nothing(self):
        d = {"verdict": "test-only"}
        db = FakeDb([row("r1", "just a test to see if I can get a lesson", ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(forbid=True), [ScriptedWriter("claude", d, primary=True)])
        self.assertEqual(rep["outcome"], "skipped-test")
        self.assertIn("lesson-captured", db.rows["r1"]["tags"])

    def test_a_teaching_already_built_is_compared_not_rebuilt(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit(forbid=True)
        git.catalog = ["lesson: '" + TEACHING + "'"]
        _, rep = build(db, git, [ScriptedWriter("claude", make_lesson(), primary=True)])
        self.assertEqual(rep["outcome"], "duplicate")
        self.assertIn("parallel-compared", db.rows["r1"]["tags"])

    def test_no_writer_fails_with_every_reason_named(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(forbid=True), [ScriptedWriter("claude", {}, primary=True, reachable=False)])
        self.assertEqual(rep["outcome"], "failed")
        self.assertIn("claude", rep["why"])


# =============================================================================
# the brakes
# =============================================================================

class Retry(unittest.TestCase):
    def _two_attempts(self):
        """A failing first attempt, then a second, sharing one versions store."""
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        data = tempfile.mkdtemp()
        w1 = ScriptedWriter("claude", make_lesson(drift="unfixable"), primary=True)
        b1 = lb.Build(list(db.rows.values()), db, FakeGit(), [w1], CORPUS, data_dir=data, today="2026-09-29", mode="primary")
        self.assertEqual(b1.run()["outcome"], "failed")
        db.rows["r1"]["tags"].append("lesson-building")
        w2 = ScriptedWriter("claude", make_lesson(), primary=True)
        b2 = lb.Build(list(db.rows.values()), db, FakeGit(), [w2], CORPUS, data_dir=data, today="2026-09-29", mode="primary")
        rep2 = b2.run()
        return w1, w2, rep2, data, db

    def test_a_second_attempt_is_told_exactly_what_the_first_got_wrong(self):
        w1, w2, rep2, _, _ = self._two_attempts()
        self.assertEqual(rep2["outcome"], "published")
        self.assertIn("(Psalms 121:4) was quoted as", w2.received[0])
        # The FIRST attempt has nothing to repair and nothing to avoid.
        self.assertNotIn("A PREVIOUS DRAFT", w1.received[0])
        self.assertNotIn("THIS IS A REPAIR", w1.received[0])

    def test_the_second_attempt_REPAIRS_the_draft_it_does_not_rewrite_it(self):
        """DR-1696, measured: five independent attempts per teaching produced the
        same fault classes every time, because the prompt carried the fault list
        and NOT the draft -- so each attempt wrote a fresh lesson with 100+
        quotations and re-rolled every one of them. The retry now repairs."""
        _, w2, rep2, _, _ = self._two_attempts()
        prompt = w2.received[0]
        self.assertIn("THIS IS A REPAIR, NOT A NEW LESSON", prompt)
        self.assertIn("THE DRAFT TO REPAIR (JSON):", prompt)
        # The draft itself is in the prompt, not merely described.
        self.assertIn("The Keeper Never Sleeps", prompt)
        self.assertIn('"verdict": "lesson"', prompt)
        # And the instruction that makes it converge: change nothing else.
        self.assertIn("Keep every other", prompt)
        self.assertTrue(rep2.get("repairing"))

    def test_PROVEN_TO_CATCH_a_first_attempt_must_never_be_a_repair(self):
        """There is nothing to repair on attempt one, and a prompt that claimed
        otherwise would hand the writer a draft that does not exist."""
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        data = tempfile.mkdtemp()
        w = ScriptedWriter("claude", make_lesson(), primary=True)
        b = lb.Build(list(db.rows.values()), db, FakeGit(), [w], CORPUS, data_dir=data, today="2026-09-29", mode="primary")
        rep = b.run()
        self.assertEqual(rep["outcome"], "published")
        self.assertNotIn("THIS IS A REPAIR", w.received[0])
        self.assertNotIn("THE DRAFT TO REPAIR", w.received[0])
        self.assertFalse(rep.get("repairing"))
        self.assertIsNone(lb.best_previous_draft(list(db.rows.values()), data, "any-build"))

    def test_best_previous_draft_picks_the_CLOSEST_failing_draft(self):
        """Fewest problems first -- repairing the nearest draft is the shortest
        path to a clean one. A PASSED draft was published and is not a candidate;
        anything that is not a lesson object cannot be repaired."""
        d = tempfile.mkdtemp()
        os.makedirs(os.path.join(d, "versions"), exist_ok=True)
        far = {"verdict": "lesson", "title": "Far"}
        near = {"verdict": "lesson", "title": "Near"}
        def rec(body, problems):
            return {"body": body,
                    "gate_results": {"passed": False,
                                     "voice": {"problems": [f"p{i}" for i in range(problems)]}}}
            # voice problems are what failure_lines() counts for this gate
        with open(os.path.join(d, "versions", "b1.json"), "w", encoding="utf-8") as f:
            json.dump([rec(far, 5), rec(near, 1)], f)
        rows = [{"id": "r1", "tags": ["lesson", "build-group:b1"]}]
        self.assertEqual(lb.best_previous_draft(rows, d, "b2"), near)
        # a draft that PASSED is not offered for repair
        with open(os.path.join(d, "versions", "b1.json"), "w", encoding="utf-8") as f:
            json.dump([{"body": far, "gate_results": {"passed": True}}], f)
        self.assertIsNone(lb.best_previous_draft(rows, d, "b2"))
        # neither is a reply that never became a lesson object
        with open(os.path.join(d, "versions", "b1.json"), "w", encoding="utf-8") as f:
            json.dump([{"body": None, "gate_results": {"passed": False}},
                       {"body": {"verdict": "not-a-lesson"}, "gate_results": {"passed": False}}], f)
        self.assertIsNone(lb.best_previous_draft(rows, d, "b2"))
        # an unreadable store is not a crash
        self.assertIsNone(lb.best_previous_draft(rows, "/nonexistent-dir", "b2"))


class Brakes(unittest.TestCase):
    def test_PROVEN_TO_CATCH_the_row_lock_refuses_a_second_holder(self):
        d = tempfile.mkdtemp()
        self.assertTrue(lb.acquire_row_lock(d, "row-1"))
        self.assertFalse(lb.acquire_row_lock(d, "row-1"))
        lb.release_row_lock(d, "row-1")
        self.assertTrue(lb.acquire_row_lock(d, "row-1"))

    def test_a_lock_left_by_a_dead_process_is_broken_once(self):
        d = tempfile.mkdtemp()
        os.makedirs(os.path.join(d, "locks"))
        with open(os.path.join(d, "locks", "row-2.lock"), "w") as f:
            f.write("999999 {}".format(int(time.time())))
        self.assertTrue(lb.acquire_row_lock(d, "row-2"))

    def test_the_database_claim_is_the_second_lock(self):
        db = FakeDb([row("r1", TEACHING)])
        self.assertTrue(db.claim("r1", "t"))
        self.assertFalse(db.claim("r1", "t"))

    def test_PROVEN_TO_CATCH_the_budget_ends_a_hung_build(self):
        t0 = time.time()
        res = lb.run_with_budget([sys.executable, "-c", "import time; time.sleep(30)"], 1)
        self.assertTrue(res["timed_out"])
        self.assertLess(time.time() - t0, 10)

    def test_PROVEN_TO_CATCH_a_helper_that_escapes_the_group_cannot_hang_the_slot(self):
        """A writer that starts a helper in its OWN session (outside the build's process group)
        and leaves it holding stdout: killpg ends the build, the helper lives on, and a bare
        communicate() then waits for an EOF that never comes. The slot never frees, every later
        claim waits in `active`, and release_stale skips them all (DR-1777)."""
        pidfile = os.path.join(tempfile.mkdtemp(), "helper.pid")
        script = (
            "import pathlib, subprocess, sys, time\n"
            "h = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)'], start_new_session=True)\n"
            f"pathlib.Path({pidfile!r}).write_text(str(h.pid))\n"
            "time.sleep(60)\n"
        )
        t0 = time.time()
        try:
            res = lb.run_with_budget([sys.executable, "-c", script], 1)
            self.assertTrue(res["timed_out"])
            self.assertLess(time.time() - t0, 20, "the slot must free even when a helper outlives the group")
        finally:
            try:
                with open(pidfile) as f:
                    os.kill(int(f.read()), signal.SIGKILL)
            except (OSError, ValueError):
                pass

    def test_a_hung_build_marks_its_rows_failed_with_the_reason(self):
        db = FakeDb([row("r1", TEACHING)])
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {"state": "ready"}),
                         kill=lambda: (False, "armed"), spawn=lambda spec: {"timed_out": True, "code": None}, log=lambda *_: None)
        svc.consider("r1")
        for t in svc.threads:
            t.join(5)
        tags = db.rows["r1"]["tags"]
        self.assertIn("build-failed", tags)
        self.assertNotIn("lesson-building", tags)
        self.assertTrue(any(t.startswith("build-reason:budget") for t in tags))

    # --- DR-1819: one probe, not a stampede, while the vendor's limit holds ---
    LIMIT = "build-reason:rate-limited: no version passed every gate (1 written): cli-local exit 1: HTTP 429"

    def limit_rows(self, failed_ago, n=3, now=1_800_000_000):
        at = datetime.datetime.fromtimestamp(now - failed_ago, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        bodies = ["A teaching about the seed and the sower and the four soils of the heart.",
                  "A teaching about the widow, the cruse of oil and the debt that was paid.",
                  "A teaching about the wall, the trowel, the sword and the people with a mind to work."]
        rows = [row(f"fresh-{i}", bodies[i]) for i in range(n)]
        rows.append(row("hit", "A teaching about the harvest and the laborers who are few.",
                        ["lesson", "build-failed", "build:failed@" + at, self.LIMIT]))
        return rows, now

    def started_under(self, rows, now, writers):
        db = FakeDb(rows)
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {"state": "ready", "writers": writers}),
                         kill=lambda: (False, ""), spawn=lambda spec: {"timed_out": False, "code": 0},
                         log=lambda *_: None, clock=lambda: now)
        svc.woke_at = now - 10 * lb.VENDOR_LIMIT_MEMORY_SECONDS  # no wake since the limit was hit (DR-1829)
        started = svc.consider(None)
        for t in svc.threads:
            t.join(5)
        return [x for x in started if isinstance(x, list)], svc.status.get("vendor_limit")

    VENDOR_ONLY = [{"kind": "cli-local", "ok": True}, {"kind": "ollama", "ok": False}]

    def test_a_fresh_limit_with_no_house_writer_offers_nothing(self):
        rows, now = self.limit_rows(failed_ago=600)
        builds, word = self.started_under(rows, now, self.VENDOR_ONLY)
        self.assertEqual(builds, [])
        self.assertEqual(word, "hold")

    def test_after_the_hold_one_build_probes_the_limit(self):
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_HOLD_SECONDS + 60)
        builds, word = self.started_under(rows, now, self.VENDOR_ONLY)
        self.assertEqual(len(builds), 1)
        self.assertEqual(word, "probe")

    def test_a_house_writer_answering_ends_the_hold_at_once(self):
        rows, now = self.limit_rows(failed_ago=600)
        builds, word = self.started_under(rows, now, [{"kind": "cli-local", "ok": True}, {"kind": "ollama", "ok": True}])
        self.assertEqual(len(builds), 3)
        self.assertEqual(word, "")

    def test_a_wake_ends_the_hold_and_the_house_pause_says_hold(self):
        """DR-1829 reconciled: the wake is the trigger. A limit hit BEFORE the
        newest wake holds nothing; the house pause writes the census word."""
        rows, now = self.limit_rows(failed_ago=600)
        self.assertEqual(lb.vendor_limit_hold(rows, {"writers": self.VENDOR_ONLY}, now, woke_at=now - 60), (None, ""))
        self.assertEqual(lb.vendor_limit_hold(rows, {"writers": self.VENDOR_ONLY}, now, woke_at=now - 900), (0, "hold"))
        data = tempfile.mkdtemp()
        svc = lb.Service(FakeDb(rows), data_dir=data, ready=lambda: (True, {"state": "ready", "writers": self.VENDOR_ONLY}),
                         kill=lambda: (False, ""), spawn=lambda spec: {"timed_out": False, "code": 0},
                         log=lambda *_: None, clock=lambda: now)
        lb.write_model_pause(data, "rate-limited: HTTP 429", now)
        self.assertEqual([x for x in svc.consider(None) if isinstance(x, list)], [])
        self.assertEqual(svc.status.get("vendor_limit"), "hold")

    def test_PROVEN_TO_CATCH_the_vendor_pause_never_stops_a_house_writer_that_answers(self):
        """2026-12-15: the vendor's limit paused every build for a day while
        tower-left answered and was never asked. The pause is the vendor's: a
        house writer that answers writes through it, house first; with no
        house writer the same pause still starts nothing."""
        def under(writers):
            rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_MEMORY_SECONDS + 60)
            data, specs = tempfile.mkdtemp(), []
            svc = lb.Service(FakeDb(rows), data_dir=data, ready=lambda: (True, {"state": "ready", "writers": writers}),
                             kill=lambda: (False, ""), spawn=lambda spec: specs.append(spec) or {"timed_out": False, "code": 0},
                             log=lambda *_: None, clock=lambda: now)
            lb.write_model_pause(data, "rate-limited: HTTP 429", now)
            started = [x for x in svc.consider(None) if isinstance(x, list)]
            for t in svc.threads:
                t.join(5)
            return started, specs, svc.status
        started, specs, status = under(self.VENDOR_ONLY)
        self.assertEqual((started, specs, status.get("vendor_limit")), ([], [], "hold"))
        started, specs, status = under([{"kind": "cli-local", "ok": True}, {"kind": "ollama", "ok": True}])
        self.assertGreaterEqual(len(started), 1, "a house writer answers: the road is open")
        self.assertTrue(specs and all(s.get("writer_mode") == lw.HOUSE_FIRST for s in specs), "and the house writes first")
        self.assertEqual(status.get("vendor_limit"), "", "no hold is told, in a word the census already takes")
        self.assertTrue(status.get("model_limited_until"), "the vendor's pause is still told, not hidden")

    TOWER = {"writer": "tower-left", "kind": "ollama", "seat": "tower-left", "ok": True, "cause": "answering"}
    RIGHT = {"writer": "tower-right", "kind": "ollama", "seat": "tower-right", "ok": True, "cause": "answering"}
    VENDOR = {"writer": "gemini", "kind": "gemini-api", "ok": True, "cause": "answering"}

    def seated(self, writers, locked=(), paused=False, house_first=None, hold=None):
        """(svc, specs): three waiting rows, these writers, these seats held."""
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_MEMORY_SECONDS + 60)
        data, specs = tempfile.mkdtemp(), []

        def spawn(spec):
            specs.append(spec)
            if hold is not None:
                hold.wait(10)
            return {"timed_out": False, "code": 0}
        svc = lb.Service(FakeDb(rows), data_dir=data, ready=lambda: (True, {"state": "ready", "writers": writers}),
                         kill=lambda: (False, ""), spawn=spawn, log=lambda *_: None, clock=lambda: now,
                         seat_locked=lambda _d, name: name in locked, house_first=house_first)
        if paused:
            lb.write_model_pause(data, "rate-limited: HTTP 429", now)
        return svc, specs

    def test_PROVEN_TO_CATCH_one_free_tower_and_three_waiting_rows_start_one_build_and_no_row_is_marked(self):
        """2026-12-15, measured: three builds started for one tower; two waited
        1,200 s, lost and called the vendor. One seat starts one build."""
        import threading
        for paused in (False, True):
            hold = threading.Event()
            svc, specs = self.seated([self.VENDOR, self.TOWER], paused=paused, hold=hold)
            started = [x for x in svc.consider(None) if isinstance(x, list)]
            self.assertEqual(len(started), 1, "one seat, one build (vendor paused: {})".format(paused))
            again = [x for x in svc.consider(None) if isinstance(x, list)]
            self.assertEqual(again, [], "the build in flight holds the only seat, lock taken or not yet")
            hold.set()
            for t in svc.threads:
                t.join(5)
            self.assertEqual([s.get("writer_mode") for s in specs], [lw.HOUSE_FIRST])
            waiting = [r for r in svc.db.rows.values() if r["id"] not in started[0]]
            self.assertEqual(len(waiting), 3)
            for r in waiting:
                self.assertNotIn("lesson-building", r["tags"], "a row with no seat is not claimed")
                self.assertEqual([t for t in r["tags"] if t.startswith("build-stage:failed")][1:], [],
                                 "and gets no new failure mark")
            self.assertTrue(svc.seat_freed, "the build's end is the trigger for the next row")
            nxt = [x for x in svc.consider(None) if isinstance(x, list)]
            self.assertEqual(len(nxt), 1, "the freed seat takes the next row")
            for t in svc.threads:
                t.join(5)

    def test_seats_are_counted_per_writer_and_a_held_seat_starts_nothing(self):
        svc, _ = self.seated([self.VENDOR, self.TOWER, self.RIGHT])
        self.assertEqual(len([x for x in svc.consider(None) if isinstance(x, list)]), 2, "two free towers start two")
        busy = dict(self.TOWER, ok=False, cause="busy")
        svc, specs = self.seated([self.VENDOR, busy], locked=("tower-left",))
        self.assertEqual([x for x in svc.consider(None) if isinstance(x, list)], [],
                         "the tower is writing (a build or a trial holds it): the rows wait for it")
        self.assertEqual(specs, [], "and no vendor is called in its place")
        self.assertEqual(lb.house_seats({"writers": [self.VENDOR, busy, dict(self.RIGHT, ok=False, cause="timed-out")]}),
                         ["tower-left"], "a tower that does not answer is no seat")

    def test_with_no_tower_here_or_the_switch_off_the_governors_mode_runs_as_before(self):
        gone = dict(self.TOWER, ok=False, cause="timed-out")
        # (writers, switch, builds): no tower = the vendor alone, under the one-probe ceiling
        # (DR-2070); a tower that answers is a house writer and is under no vendor ceiling
        for writers, flag, want in (([self.VENDOR, gone], None, lb.VENDOR_AFTER_LIMIT_CAP), ([self.VENDOR, self.TOWER], False, 4)):
            svc, specs = self.seated(writers, house_first=flag)
            started = [x for x in svc.consider(None) if isinstance(x, list)]
            for t in svc.threads:
                t.join(5)
            self.assertEqual(len(started), want)
            self.assertTrue(all("writer_mode" not in s for s in specs))

    def test_a_limit_older_than_a_week_or_a_passing_moment_is_no_hold(self):
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_WEEK_SECONDS + 60)
        self.assertEqual(len(self.started_under(rows, now, self.VENDOR_ONLY)[0]), 3)
        rows, now = self.limit_rows(failed_ago=600)
        rows[-1]["tags"][-1] = "build-reason:transient: Failed to refresh OAuth token"
        self.assertEqual(len(self.started_under(rows, now, self.VENDOR_ONLY)[0]), 3)

    def test_PROVEN_TO_CATCH_the_first_look_after_a_wake_is_one_probe_not_a_herd(self):
        """DR-2070. 65 rows failed on one weekly limit in one hour, four times,
        because a wake erased the only memory the probe rule read. A limit seen
        in the last week now caps the vendor writer at ONE build in flight, even
        when a wake says nothing has failed since."""
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_MEMORY_SECONDS + 60, n=3)
        builds, _ = self.started_under(rows, now, self.VENDOR_ONLY)
        self.assertEqual(len(builds), lb.VENDOR_AFTER_LIMIT_CAP)
        rows65 = [row("r%d" % i, "A teaching number %d about the vine and the branches that abide." % i) for i in range(65)]
        rows65.append(rows[-1])
        builds, _ = self.started_under(rows65, now, self.VENDOR_ONLY)
        self.assertEqual(len(builds), 1, "65 waiting rows must start ONE probe, not 65")

    def test_no_second_build_starts_while_the_probe_is_in_flight(self):
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_MEMORY_SECONDS + 60)
        st = {"writers": self.VENDOR_ONLY}
        self.assertEqual(lb.vendor_start_cap(rows, st, now, 0, None), 1)
        self.assertEqual(lb.vendor_start_cap(rows, st, now, 1, None), 0)
        self.assertEqual(lb.vendor_start_cap(rows, st, now, 1, 0), 0)

    def test_with_no_limit_in_a_week_there_is_no_ceiling_and_a_house_writer_has_none(self):
        rows, now = self.limit_rows(failed_ago=lb.VENDOR_LIMIT_WEEK_SECONDS + 60)
        st = {"writers": self.VENDOR_ONLY}
        self.assertIsNone(lb.vendor_start_cap(rows, st, now, 0, None))
        self.assertIsNone(lb.vendor_start_cap(rows, st, now, 50, None))
        house = {"writers": [{"kind": "ollama", "ok": True}]}
        rows2, now2 = self.limit_rows(failed_ago=600)
        self.assertIsNone(lb.vendor_start_cap(rows2, house, now2, 99, None))

    def test_a_requeued_row_no_longer_holds_the_queue(self):
        rows, now = self.limit_rows(failed_ago=600)
        at = datetime.datetime.fromtimestamp(now - 60, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        rows[-1]["tags"].append("build:requeued@" + at)
        self.assertEqual(lb.vendor_limit_hold(rows, {"writers": self.VENDOR_ONLY}, now), (None, ""))

    def test_the_same_row_is_never_built_twice_concurrently(self):
        db = FakeDb([row("r1", TEACHING)])
        gate = threading.Event()
        calls = []

        def spawn(spec):
            calls.append(spec)
            gate.wait(5)
            return {"timed_out": False, "code": 0}
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {}), kill=lambda: (False, ""), spawn=spawn,
                         log=lambda *_: None)
        svc.consider("r1")
        db.rows["r1"]["tags"].remove("lesson-building")  # even if the tag were lost, the file lock holds
        svc.consider("r1")
        svc.consider(None)
        gate.set()
        for t in svc.threads:
            t.join(5)
        self.assertEqual(len(calls), 1)

    def test_a_claim_whose_build_is_gone_is_released_on_the_sweep_and_a_live_one_is_not(self):
        db = FakeDb([row("gone", TEACHING, ["lesson", "lesson-building"]),
                     row("live", "An entirely different teaching about the harvest and the seed and the field.", ["lesson", "lesson-building"])])
        data = tempfile.mkdtemp()
        self.assertTrue(lb.acquire_row_lock(data, "live"))  # a live build holds this one
        svc = lb.Service(db, data_dir=data, ready=lambda: (False, {"state": "waiting on a writer"}), kill=lambda: (False, ""),
                         log=lambda *_: None)
        self.assertEqual(svc.release_stale(db.pending()), ["gone"])
        self.assertNotIn("lesson-building", db.rows["gone"]["tags"])
        self.assertIn("lesson-building", db.rows["live"]["tags"])

    def test_no_count_cap_every_waiting_teaching_starts(self):
        import random
        rnd = random.Random(7)
        vocab = ("grace faith hope love watch light bread water vine shepherd door way truth life rock seed field "
                 "harvest lamp oil wine fig tree river mountain city gate wall stone crown robe ring feast").split()
        rows = [row("r%d" % i, " ".join(rnd.choice(vocab) for _ in range(40))) for i in range(25)]
        db = FakeDb(rows)
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {}), kill=lambda: (False, ""),
                         spawn=lambda spec: {"timed_out": False, "code": 0}, log=lambda *_: None)
        started = svc.consider(None)
        for t in svc.threads:
            t.join(5)
        self.assertEqual(len(started), 25)

    def kill_mirror(self, armed=True, entry=True, enabled=True):
        d = tempfile.mkdtemp()
        os.makedirs(os.path.join(d, "infra", "nas-loops"))
        if armed:
            open(os.path.join(d, "infra", "nas-loops", "ARMED-BY-RECORD"), "w").close()
        svcs = [{"name": "lesson-builder", "enabled": enabled}] if entry else []
        with open(os.path.join(d, "infra", "nas-loops", "services.json"), "w") as f:
            json.dump({"services": svcs}, f)
        return d

    def test_PROVEN_TO_CATCH_each_stop_path(self):
        self.assertFalse(lb.kill_state(self.kill_mirror())[0])
        self.assertTrue(lb.kill_state(self.kill_mirror(armed=False))[0])
        self.assertTrue(lb.kill_state(self.kill_mirror(enabled=False))[0])
        self.assertTrue(lb.kill_state(self.kill_mirror(entry=False))[0])

    def test_PROVEN_TO_CATCH_a_stopped_service_claims_nothing(self):
        db = FakeDb([row("r1", TEACHING)])
        mirror = self.kill_mirror(enabled=False)
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {}), kill=lambda: lb.kill_state(mirror),
                         spawn=lambda s: self.fail("a stopped service must not build"), log=lambda *_: None)
        self.assertEqual(svc.consider("r1"), [])
        self.assertNotIn("lesson-building", db.rows["r1"]["tags"])
        self.assertEqual(svc.status["state"], "stopped")

    def test_the_real_manifest_carries_the_builder_and_arms_it(self):
        self.assertFalse(lb.kill_state(REPO)[0], lb.kill_state(REPO)[1])

    def test_dormant_until_a_writer_claims_nothing_and_names_why(self):
        db = FakeDb([row("r1", TEACHING)])
        tok = tempfile.mkstemp()[1]
        ready = lambda: lb.readiness(env={}, writers=[ScriptedWriter("claude", {}, primary=True, reachable=False)], token_file=tok)  # noqa: E731
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=ready, kill=lambda: (False, ""),
                         spawn=lambda s: self.fail("no writer: nothing may start"), log=lambda *_: None)
        self.assertEqual(svc.consider(None), [])
        self.assertEqual(svc.status["state"], "waiting on a writer")
        self.assertEqual(svc.status["writers"][0]["writer"], "claude")
        self.assertNotIn("lesson-building", db.rows["r1"]["tags"])


# =============================================================================
# Darrell's decision
# =============================================================================

class Decisions(unittest.TestCase):
    def setUp(self):
        self.db = FakeDb([row("r1", TEACHING, ["lesson", "awaiting-review", "build-group:B1"])])
        a, b = make_lesson(), make_lesson()
        b["movements"][1] = {"title": "The honest scale", "text": "Weigh it once: " + q("Proverbs", 20, 10)}
        for name, body in (("claude", a), ("gemini", b)):
            self.db.versions_rows.append({"id": name, "build_id": "B1", "writer": name, "family": name, "body": body,
                                          "prompt_sha256": "s", "prompt_text": "P", "gate_results": {}, "backfill": False})
        self.versions = {x["id"]: dict(x) for x in self.db.versions_rows}

    def test_assemble_merges_part_by_part_and_numbers_the_movements(self):
        body, src = lb.assemble({"version_id": "claude", "merge_map": {"movements.1": "gemini", "title": "claude"}}, self.versions)
        self.assertEqual(body["movements"][1]["title"], "The honest scale")
        self.assertEqual(src["movements.1"], "gemini")
        self.assertIn("\n\n2. THE HONEST SCALE. ", lb.compose_lesson(body))

    def test_PROVEN_TO_CATCH_an_edit_may_not_touch_quoted_Scripture(self):
        old = self.versions["claude"]["body"]["lesson_intro"]
        ok, _ = lb.assemble({"version_id": "claude", "edits": {"lesson_intro": old + " A warmer word."}}, self.versions)
        self.assertTrue(ok["lesson_intro"].endswith("A warmer word."))
        text = self.versions["claude"]["body"]["movements"][0]["text"]
        with self.assertRaises(lb.DecisionError) as e:
            lb.assemble({"version_id": "claude", "edits": {"movements.0.text": text.replace("slumber", "doze")}}, self.versions)
        self.assertEqual(e.exception.part, "movements.0.text")

    def test_PROVEN_TO_CATCH_a_merged_part_with_a_one_word_drift_fails_on_that_part(self):
        self.versions["gemini"]["body"]["movements"][1]["text"] = "Weigh: " + q("Proverbs", 20, 10).replace("abomination", "offence")
        body, _ = lb.assemble({"version_id": "claude", "merge_map": {"movements.1": "gemini"}}, self.versions)
        g, failures = lb.gate_composite(body, CORPUS)
        self.assertFalse(g["verse_passed"])
        self.assertTrue(any(f["check"] == "verse:not-the-verse" and f["part"] == "movements.1" for f in failures), failures)

    def test_a_passing_decision_ships_and_records_the_lesson(self):
        self.db.decisions["D1"] = {"id": "D1", "build_id": "B1", "version_id": "claude",
                                   "merge_map": {"movements.1": "gemini"}, "edits": {}, "status": "decided"}
        git = FakeGit()
        out = lb.Decide("D1", self.db, git, CORPUS, data_dir=tempfile.mkdtemp(), pr_finder=lambda b: "https://example/pr/1").run()
        d = self.db.decisions["D1"]
        self.assertEqual((out["outcome"], d["status"]), ("shipped", "shipped"))
        self.assertTrue(d["lesson_id"].startswith("ll196-"))
        self.assertEqual(d["pr_url"], "https://example/pr/1")
        self.assertEqual(len(git.pushed), 1)
        tags = self.db.rows["r1"]["tags"]
        self.assertIn("lesson-published", tags)
        self.assertNotIn("awaiting-review", tags)
        published = [x for x in self.db.versions_rows if x.get("published")]
        self.assertEqual(len(published), 1)

    def test_PROVEN_TO_CATCH_a_failing_composite_ships_nothing_and_names_the_check(self):
        self.versions_bad = self.db.versions_rows[1]["body"]["movements"][1]
        self.versions_bad["text"] = "Weigh: " + q("Proverbs", 20, 10).replace("abomination", "offence")
        self.db.decisions["D2"] = {"id": "D2", "build_id": "B1", "version_id": "claude",
                                   "merge_map": {"movements.1": "gemini"}, "edits": {}, "status": "decided"}
        git = FakeGit(forbid=True)
        out = lb.Decide("D2", self.db, git, CORPUS, data_dir=tempfile.mkdtemp(), pr_finder=None).run()
        d = self.db.decisions["D2"]
        self.assertEqual(d["status"], "gate-failed")
        self.assertEqual(out["outcome"], "gate-failed")
        self.assertEqual(d["gate_result"]["failures"][0]["part"], "movements.1")
        self.assertNotIn("lesson-captured", self.db.rows["r1"]["tags"])

    def test_a_decision_is_read_once(self):
        self.db.decisions["D3"] = {"id": "D3", "build_id": "B1", "version_id": "claude", "status": "shipped"}
        self.assertEqual(lb.Decide("D3", self.db, FakeGit(forbid=True), CORPUS).run()["outcome"], "not-decided-or-taken")


# =============================================================================
# backfill: compare, never replace
# =============================================================================

class BackfillTests(unittest.TestCase):
    DR = "# DR-0643\n\n## The report\n\n" + " ".join(["word"] * 50) + " ll195-x\n\n## The decision\n\nx\n"

    def test_the_source_is_the_record_or_nothing(self):
        src, ref = lb.recorded_source("ll195-x", {"DR-0643-a.md": self.DR})
        self.assertTrue(src.startswith("word"))
        self.assertEqual(ref, "docs/decisions/DR-0643-a.md#The report")
        self.assertEqual(lb.recorded_source("ll1-nope", {"DR-0643-a.md": self.DR})[0], None)
        thin = "# DR\n\n## Context\n\nshort ll7-y\n"
        src, why = lb.recorded_source("ll7-y", {"DR-9.md": thin})
        self.assertIsNone(src)
        self.assertIn("no source section", why)

    def test_the_plan_skips_what_cannot_be_recovered_and_says_why(self):
        living = "  {\n    id: 'll195-x',\n    title: 'Keeps',\n  },\n  {\n    id: 'll7-y',\n    title: 'Other',\n  },\n"
        svc = lb.Service(None, data_dir=tempfile.mkdtemp())
        todo, skipped = svc.backfill_plan(living, {"DR-0643-a.md": self.DR})
        self.assertEqual([t[0] for t in todo], ["ll195-x"])
        self.assertEqual(skipped[0]["lesson_id"], "ll7-y")

    def test_PROVEN_TO_CATCH_a_backfill_version_can_never_be_published(self):
        self.assertFalse(lb.backfill_record({"published": True})["published"])
        with self.assertRaises(ValueError):
            lb.refuse_published_backfill({"backfill": True, "published": True})
        with self.assertRaises(ValueError):
            FakeDb().insert_version({"backfill": True, "published": True})

    def test_a_backfill_run_stores_every_version_for_comparison_only(self):
        db = FakeDb()
        ws = [ScriptedWriter("claude", make_lesson(), primary=True), ScriptedWriter("gemini", make_lesson(drift=True), family="gemini")]
        out = lb.Backfill("ll195-x", "Keeps", TEACHING, "docs/decisions/DR-0643-a.md#The report", db, ws, CORPUS,
                          mode="all-at-once").run()
        self.assertEqual(out["stored"], 2)
        self.assertTrue(all(x["backfill"] and not x["published"] for x in db.versions_rows))
        self.assertEqual({x["lesson_id"] for x in db.versions_rows}, {"ll195-x"})
        self.assertEqual([x["gate_results"]["verse_passed"] for x in db.versions_rows], [True, False])
        self.assertFalse(hasattr(lb.Backfill, "ship"))


class BellTests(unittest.TestCase):
    """DR-0725: a waiting lesson row rings the bell ONCE (deduped by key), a
    burst is one dispatch plus a trailing one, a per-day cap holds, and the
    dispatch names row ids only -- never a word."""

    A = "11111111-1111-4111-8111-111111111111"
    B = "22222222-2222-4222-8222-222222222222"

    def bell(self, sent, spacing=0, cap=24, enabled=True, state_path=None, ok=True):
        t = {"now": 1000.0}

        def post(ids):
            sent.append(list(ids))
            return (ok, 204 if ok else 401)
        b = lb.Bell(post=post, clock=lambda: t["now"], spacing=spacing, max_per_day=cap, enabled=enabled,
                    state_path=state_path, log=lambda *_: None)
        return t, b

    def test_PROVEN_TO_CATCH_one_dispatch_per_new_row_deduped(self):
        sent = []
        _, bell = self.bell(sent)
        self.assertEqual(bell.ring(self.A, ["lesson"]), "sent")
        self.assertEqual(bell.ring(self.A, ["lesson", "mirrored"]), "seen")   # a re-notify, same key
        self.assertEqual(bell.ring(self.A, ["lesson", "build:abc1234"]), "seen")  # the app's build stamp is not a stage
        self.assertEqual(bell.ring(self.B, ["lesson"]), "sent")
        self.assertEqual(sent, [[self.A], [self.B]])
        # handed back by the builder: a new stage tag is a new key, rung once more
        back = ["lesson", "build:claimed@2026-10-01T10:00:00Z", "build:failed@2026-10-01T10:05:00Z"]
        self.assertEqual(bell.ring(self.A, back), "sent")
        self.assertEqual(bell.ring(self.A, back), "seen")
        self.assertEqual(len(sent), 3)

    def test_only_a_lesson_row_rings_and_each_milestone_rings_once(self):
        sent = []
        _, bell = self.bell(sent)
        self.assertEqual(bell.ring(self.A, ["thought"]), "not a lesson")
        self.assertEqual(bell.ring("not-a-uuid", ["lesson"]), "not a lesson")
        self.assertEqual(sent, [])
        c = "build:claimed@2026-10-01T01:00:10Z"
        g = "build:gated@2026-10-01T01:20:00Z"
        for tags in (["lesson"], ["lesson", "lesson-building", c], ["lesson", "lesson-building", c, g],
                     ["lesson", "awaiting-review", c, g], ["lesson", "lesson-captured", "lesson-published", c, g,
                                                          "build:published@2026-10-01T02:00:00Z"]):
            self.assertEqual(bell.ring(self.A, tags), "sent")
            self.assertEqual(bell.ring(self.A, tags + ["mirrored"]), "seen")
        self.assertEqual(len(sent), 5)

    def test_PROVEN_TO_CATCH_the_milestone_reads_the_tags(self):
        c, g = "build:claimed@2026-10-01T01:00:10Z", "build:gated@2026-10-01T01:20:00Z"
        old_g = "build:gated@2026-09-30T01:20:00Z"
        m = lb.bell_milestone
        self.assertIsNone(m(["thought"]))
        self.assertEqual(m(["lesson"]), "waiting")
        self.assertEqual(m(["lesson", "lesson-building", c]), "building")
        self.assertEqual(m(["lesson", "lesson-building", old_g, c]), "building")   # an earlier attempt's gate is not this one
        self.assertEqual(m(["lesson", "lesson-building", c, g]), "gated")
        self.assertEqual(m(["lesson", "awaiting-review", c, g]), "awaiting-review")
        self.assertEqual(m(["lesson", "lesson-captured", "build:duplicate@2026-10-01T01:01:00Z"]), "captured")
        self.assertEqual(m(["lesson", "lesson-captured", "lesson-published"]), "shipped")
        self.assertEqual(m(["lesson", c, "build:failed@2026-10-01T01:30:00Z", "build-failed"]), "waiting#b2")
        # DR-0771: an alarmed row is new news; a handed-back AND alarmed row carries both.
        self.assertEqual(m(["lesson", "stale-alarm@2026-10-07T04:00:00Z"]), "waiting#s1")
        self.assertEqual(m(["lesson", "stale-alarm@2026-10-07T04:00:00Z", "stale-alarm@2026-10-08T04:00:00Z"]), "waiting#s2")
        self.assertEqual(m(["lesson", c, "build:failed@2026-10-01T01:30:00Z", "stale-alarm@2026-10-07T04:00:00Z"]), "waiting#b2#s1")
        self.assertNotEqual(lb.bell_key(self.A, ["lesson"]), lb.bell_key(self.A, ["lesson", "stale-alarm@2026-10-07T04:00:00Z"]))
        self.assertEqual(lb.job_of("stage:" + self.A), ("stage", self.A))

    def test_the_stale_sweep_alarms_through_0252_rings_the_bell_and_keeps_its_spacing(self):
        offered, calls = [], []

        class B:
            def ring(self, rid, tags):
                offered.append((rid, list(tags)))

        class Db(FakeDb):
            def row_tags(self, rid):
                return list(self.rows[rid]["tags"]) if rid in self.rows else None

            def stale_sweep(self, first, repeat):
                calls.append((first, repeat))
                out = []
                for r in self.rows.values():
                    if lb.bell_waits(r["tags"]) and not any(t.startswith("stale-alarm@") for t in r["tags"]):
                        r["tags"].append("stale-alarm@2026-10-07T04:00:00Z")
                        out.append({"id": r["id"], "created_by": "c", "waited_hours": 5, "alarm_no": 1})
                return out
        A = self.A
        clock = {"t": 1000.0}
        db = Db([row(A, TEACHING)])
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (False, {"state": "waiting on a writer"}),
                         kill=lambda: (False, ""), log=lambda *_: None, bell=B(), clock=lambda: clock["t"],
                         stale_first_hours=4, stale_repeat_hours=24, stale_sweep_seconds=900)
        self.assertEqual([a["id"] for a in svc.sweep_stale()], [A])       # the first wake sweeps
        self.assertEqual(calls, [(4, 24)])                                 # the configured windows reach 0252
        self.assertEqual(offered, [(A, ["lesson", "stale-alarm@2026-10-07T04:00:00Z"])])  # the bell hears the NEW milestone
        self.assertEqual(lb.bell_milestone(offered[0][1]), "waiting#s1")
        clock["t"] += 100
        self.assertEqual(svc.sweep_stale(), [])                            # inside the spacing: no call at all
        self.assertEqual(len(calls), 1)
        clock["t"] += 900
        svc.sweep_stale()
        self.assertEqual(len(calls), 2)                                    # past the spacing: asked again (0252 dedupes)
        self.assertEqual(svc.sweep_stale(force=True), [])                  # nothing new to alarm

    def test_PROVEN_TO_CATCH_every_wake_releases_dead_claims_through_0349(self):
        """DR-1745: 0349 landed without its caller, so claims that died were never freed.
        Remove the call and `asked` stays empty."""
        asked, offered = [], []

        class B:
            def ring(self, rid, tags):
                offered.append(rid)

        class Db(FakeDb):
            def row_tags(self, rid):
                return list(self.rows[rid]["tags"]) if rid in self.rows else None

            def release_dead_claims(self, after_minutes, max_releases):
                asked.append((after_minutes, max_releases))
                return [{"id": self.A, "held_minutes": 600, "release_no": 1, "outcome": "released"}] if len(asked) == 1 else []
        A = self.A
        Db.A = A
        clock = {"t": 1000.0}
        svc = lb.Service(Db([row(A, TEACHING)]), data_dir=tempfile.mkdtemp(), ready=lambda: (False, {"state": "waiting"}),
                         kill=lambda: (False, ""), log=lambda *_: None, bell=B(), clock=lambda: clock["t"],
                         stale_sweep_seconds=900)
        svc.sweep_stale()
        self.assertEqual(asked, [(90, 3)])              # 90 minutes, at most 3 releases (DR-1745)
        self.assertEqual(offered, [A])                  # the freed row rings the bell
        clock["t"] += 100
        svc.sweep_stale()
        self.assertEqual(len(asked), 1)                 # the alarm's spacing holds for the release too
        clock["t"] += 900
        svc.sweep_stale()
        self.assertEqual(len(asked), 2)                 # the next spaced wake asks again

    def test_the_release_never_stops_the_service_when_0349_is_not_applied(self):
        said = []

        class Db(FakeDb):
            def release_dead_claims(self, after_minutes, max_releases):
                raise RuntimeError("function lesson_inbox_release_dead_claims does not exist")
        svc = lb.Service(Db([row(self.A, TEACHING)]), data_dir=tempfile.mkdtemp(), kill=lambda: (False, ""),
                         log=lambda *a: said.append(" ".join(str(x) for x in a)), bell=None, clock=lambda: 5000.0)
        self.assertEqual(svc.release_dead(), [])
        self.assertEqual(svc.release_dead(), [])
        self.assertEqual(len([x for x in said if "lesson-release" in x]), 1)   # said once, not every wake
        plain = lb.Service(FakeDb([]), data_dir=tempfile.mkdtemp(), kill=lambda: (False, ""), log=lambda *_: None)
        self.assertEqual(plain.release_dead(), [])                             # a db without the method: nothing, quietly

    def test_the_stale_sweep_never_stops_the_service_when_0252_is_not_applied(self):
        said = []

        class Db(FakeDb):
            def stale_sweep(self, first, repeat):
                raise RuntimeError("function lesson_inbox_stale_sweep does not exist")
        svc = lb.Service(Db([row(self.A, TEACHING)]), data_dir=tempfile.mkdtemp(), kill=lambda: (False, ""),
                         log=lambda *a: said.append(" ".join(str(x) for x in a)), bell=None, clock=lambda: 5000.0)
        self.assertEqual(svc.sweep_stale(force=True), [])
        self.assertEqual(svc.sweep_stale(force=True), [])
        self.assertEqual(len([x for x in said if "lesson-stale" in x]), 1)   # said once, not every wake
        plain = lb.Service(FakeDb([]), data_dir=tempfile.mkdtemp(), kill=lambda: (False, ""), log=lambda *_: None)
        self.assertEqual(plain.sweep_stale(force=True), [])                  # a db without the method: nothing, quietly

    def test_a_build_milestone_notifies_the_id_only(self):
        notes = []

        class Db(FakeDb):
            def notify_stage(self, rid):
                notes.append(rid)
        db = Db([row(self.A, TEACHING)])
        b = lb.Build([db.rows[self.A]], db, None, [], CORPUS, data_dir=tempfile.mkdtemp(), today="2026-10-01")
        b.stage("verses-fetched")
        self.assertEqual(notes, [])
        b.stage("gated")
        self.assertEqual(notes, [self.A])
        b.finish([lb.stage_tag("awaiting-review", "2026-10-01T01:30:00Z"), "awaiting-review"])
        self.assertEqual(notes, [self.A, self.A])
        import inspect
        self.assertIn('"SELECT pg_notify(:c, :p)", c=CHANNEL, p=BELL_STAGE_PREFIX + rid',
                      inspect.getsource(lb.Db.notify_stage).replace("lb.", ""))

    def test_the_dedupe_survives_a_restart(self):
        path = os.path.join(tempfile.mkdtemp(), "bell.json")
        sent = []
        _, bell = self.bell(sent, state_path=path)
        bell.ring(self.A, ["lesson"])
        _, again = self.bell(sent, state_path=path)
        self.assertEqual(again.ring(self.A, ["lesson"]), "seen")
        self.assertEqual(len(sent), 1)

    def test_a_burst_is_one_dispatch_plus_a_trailing_dispatch(self):
        sent = []
        t, bell = self.bell(sent, spacing=20)
        self.assertEqual(bell.ring(self.A, ["lesson"]), "sent")
        t["now"] += 1
        self.assertEqual(bell.ring(self.B, ["lesson"]), "wait")   # held, not dropped
        self.assertGreater(bell.wait_seconds(), 0)
        t["now"] += 20
        self.assertEqual(bell.flush(), "sent")
        self.assertEqual(sent, [[self.A], [self.B]])
        self.assertEqual(bell.flush(), "idle")
        self.assertIsNone(bell.wait_seconds())

    def test_PROVEN_TO_CATCH_the_per_day_cap_holds_and_a_failure_retries(self):
        sent = []
        t, bell = self.bell(sent, cap=1)
        bell.ring(self.A, ["lesson"])
        self.assertEqual(bell.ring(self.B, ["lesson"]), "cap")
        self.assertEqual(len(sent), 1)
        t["now"] += 86401
        self.assertEqual(bell.flush(), "sent")   # the held ring goes once the day frees
        self.assertEqual(len(sent), 2)
        fail = []
        _, bad = self.bell(fail, ok=False)
        self.assertEqual(bad.ring(self.A, ["lesson"]), "failed")
        self.assertIn(bell_key_of(self.A), bad.pending)     # kept for the retry, not marked rung
        self.assertNotIn(self.A, bad.rung)
        off_sent = []
        _, off = self.bell(off_sent, enabled=False)
        self.assertEqual(off.ring(self.A, ["lesson"]), "off")
        self.assertEqual(off_sent, [])

    def test_PROVEN_TO_CATCH_the_dispatch_names_ids_only_never_a_word(self):
        tok = os.path.join(tempfile.mkdtemp(), "t")
        with open(tok, "w") as f:
            f.write("secret-token\n")
        seen = []

        def opener(req, timeout=None):
            seen.append(req)

            class R:
                status = 204

                def __enter__(self):
                    return self

                def __exit__(self, *a):
                    return False
            return R()
        ok, code = lb.bell_dispatch([self.B, self.A, TEACHING], token_file=tok, repo="o/r", opener=opener)
        self.assertTrue(ok)
        self.assertEqual(code, 204)
        body = json.loads(seen[0].data.decode("utf-8"))
        self.assertEqual(body, {"event_type": "lesson-waiting",
                                "client_payload": {"source": "nas-lesson-builder", "ids": [self.A, self.B]}})
        self.assertNotIn("Yahweh", seen[0].data.decode("utf-8"))
        self.assertTrue(seen[0].full_url.endswith("/repos/o/r/dispatches"))
        self.assertFalse(lb.bell_dispatch([self.A], token_file=tok + "-missing")[0])

    def test_the_listen_loop_flushes_the_trailing_ring_and_wakes_for_it(self):
        import inspect
        src = inspect.getsource(lb.Service.listen_forever)
        self.assertIn("self.bell.flush()", src)
        self.assertIn("self.bell.wait_seconds()", src)
        self.assertIn("self.sweep_stale()", src)   # DR-0771: the stale alarm rides every wake of the loop
        self.assertIn("Service(None, bell=bell)", inspect.getsource(lb.main))

    def test_the_service_rings_a_waiting_row_and_the_sweep_reoffers_never_when_stopped(self):
        offered = []

        class B:
            def ring(self, rid, tags):
                offered.append((rid, list(tags)))

        class Db(FakeDb):
            def row_tags(self, rid):
                return list(self.rows[rid]["tags"]) if rid in self.rows else None

            def waiting_tags(self):
                return [{"id": r["id"], "tags": list(r["tags"])} for r in self.rows.values() if lb.bell_waits(r["tags"])]
        A = self.A
        db = Db([row(A, TEACHING)])
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (False, {"state": "waiting on a writer"}),
                         kill=lambda: (False, ""), log=lambda *_: None, bell=B())
        svc.consider(A)
        self.assertEqual(offered, [(A, ["lesson"])])     # rings even with no writer ready
        svc.consider(None)                                # the sweep re-offers (the bell dedupes)
        self.assertEqual(len(offered), 2)
        svc.consider("decision:x")
        self.assertEqual(len(offered), 2)
        stopped = lb.Service(db, data_dir=tempfile.mkdtemp(), kill=lambda: (True, "enabled:false"),
                             log=lambda *_: None, bell=B())
        stopped.consider(A)
        self.assertEqual(len(offered), 2)
        svc.consider("stage:" + A)                        # a build milestone rings the bell only
        self.assertEqual(len(offered), 3)
        ready = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (True, {"state": "ready"}),
                           kill=lambda: (False, ""), log=lambda *_: None, bell=B(), spawn=lambda spec: {"code": 0})
        ready.consider(A)
        for t in ready.threads:
            t.join(5)
        self.assertEqual([t for _, t in offered[3:]][-1][:2], ["lesson", "lesson-building"])  # the claim rang "building"


def bell_key_of(rid, tags=("lesson",)):
    return lb.bell_key(rid, list(tags))


class Migration(unittest.TestCase):
    def test_the_migration_carries_the_shape_the_builder_writes(self):
        mig = [f for f in os.listdir(os.path.join(REPO, "infra/supabase/migrations-auto"))
               if f.startswith("0243-the-lesson-builder")]
        self.assertEqual(len(mig), 1)
        with open(os.path.join(REPO, "infra/supabase/migrations-auto", mig[0]), encoding="utf-8") as f:
            sql = f.read()
        for col in ("build_id", "teaching_row_id", "lesson_id", "writer", "family", "model_label", "prompt_sha256",
                    "prompt_text", "body", "gate_results", "elapsed_ms", "usage", "error", "published", "backfill", "source_ref"):
            self.assertIn("  " + col + " ", sql, col)
            if col != "writer":
                # ensured even when the parity loop's 0240 (applied first) created a narrower table
                self.assertRegex(sql, r"ADD COLUMN IF NOT EXISTS " + col + r"\s", col)
        self.assertIn("CHECK (NOT (backfill AND published))", sql)
        self.assertIn("pg_notify('lesson_inbox'", sql)
        self.assertIn("'decision:' || NEW.id::text", sql)
        for m in lw.MODES:
            self.assertIn("'{}'".format(m), sql)




# =============================================================================
# a newsletter is read under the light, and one email may hold several lessons
# =============================================================================

class NewsletterUnderTheLight(unittest.TestCase):
    """DR-1361 (Darrell 2026-11-06): an emailed newsletter is read with rigor --
    every item listed, the discussion and even the advertising named, each
    held up to the Word, which exposes the other lights because it is brighter
    -- and the reading is SHOWN in the lesson, never assumed. One email may
    hold several lessons: the rest are filed as their own rows."""
    OWNER = "f13843f2-742b-4f8a-82af-7ecfbdc536ec"
    MAIL = "mail:0123456789abcdef"

    def rules(self, tags):
        return lw.row_rules([{"created_by": self.OWNER, "tags": tags}], {self.OWNER})

    def test_an_emailed_row_is_told_to_read_under_the_light_and_a_plain_row_is_not(self):
        self.assertIn("ARRIVED BY EMAIL", self.rules(["lesson", self.MAIL]))
        self.assertIn("THE READING UNDER THE LIGHT", self.rules(["lesson", self.MAIL]))
        self.assertIn("NEWSLETTER ITEM", self.rules(["lesson", "newsletter-item", "split-from:x"]))
        self.assertNotIn("EMAIL", self.rules(["lesson"]))
        self.assertIn("THE READING UNDER THE LIGHT", lw.STANDARD)
        self.assertIn("further_lessons", lw.STANDARD)
        self.assertIn("NAME the public voices", lw.STANDARD)

    def test_PROVEN_TO_CATCH_an_emailed_lesson_that_hides_its_reading_is_refused_and_a_plain_one_is_not(self):
        obj = make_lesson()
        emailed = [{"id": "r1", "tags": ["lesson", self.MAIL]}]
        p = lw.reading_problems(obj, emailed)
        self.assertEqual(len(p), 2)
        self.assertTrue(all("DR-1361" in x for x in p))
        # the same object is sound for a teaching that did not arrive by email
        self.assertEqual(lw.reading_problems(obj, [{"id": "r1", "tags": ["lesson"]}]), [])
        obj["lesson_intro"] += (" THE READING UNDER THE LIGHT. Three items; one advertisement for a sleep aid aimed at "
                                "the fear of ageing. \"To the law and to the testimony\" (Isaiah 8:20). "
                                "\"Prove all things; hold fast that which is good.\" (1 Thessalonians 5:21).")
        self.assertEqual(lw.reading_problems(obj, emailed), [])
        # a split item never splits again
        obj["further_lessons"] = [{"title": "T", "item": "i", "why": "w"}]
        self.assertEqual(len(lw.reading_problems(obj, [{"id": "r2", "tags": ["lesson", "newsletter-item"]}])), 1)
        self.assertEqual(lw.reading_problems(obj, emailed), [])

    def test_further_lessons_keep_their_shape_and_their_ceiling(self):
        obj = make_lesson()
        obj["further_lessons"] = [{"title": "T", "item": "i", "why": "w"}] * 3
        self.assertEqual(lw.schema_problems(obj), [])
        obj["further_lessons"] = [{"title": "T", "item": "i", "why": "w"}] * (lw.MAX_FURTHER + 1)
        self.assertEqual(len(lw.schema_problems(obj)), 1)
        obj["further_lessons"] = [{"title": "T", "item": "i"}]
        self.assertEqual(len(lw.schema_problems(obj)), 1)
        del obj["further_lessons"]
        self.assertEqual(lw.schema_problems(obj), [])

    class Db(FakeDb):
        def __init__(self, rows=(), fail=False):
            super().__init__(rows)
            self.filed, self.fail = [], fail

        def insert_lesson_row(self, instance_id, created_by, body, tags, source):
            if self.fail:
                raise RuntimeError("connection closed")
            self.filed.append({"instance_id": instance_id, "created_by": created_by, "body": body, "tags": tags, "source": source})

    def group(self, tags):
        return [{"id": "p1", "instance_id": "inst", "created_by": self.OWNER, "tags": ["lesson"] + tags,
                 "body": "Dear reader, three things this week..."}]

    def test_the_other_items_of_an_emailed_newsletter_become_their_own_rows_once(self):
        db = self.Db(rows=self.group([self.MAIL]))
        body = {"further_lessons": [{"title": "Sleep and the Sabbath", "item": "an item on sleep", "why": "rest is His"},
                                    {"title": "Debt", "item": "an item on debt", "why": "Proverbs 22:7"}]}
        out = lb.file_further(db, self.group([self.MAIL]), body, "ll300-first")
        self.assertEqual(out, {"filed": 2, "skipped": None, "error": None})
        self.assertEqual(len(db.filed), 2)
        row = db.filed[1]
        self.assertEqual(row["source"], "email-split")
        self.assertEqual(row["instance_id"], "inst")
        self.assertEqual(row["created_by"], self.OWNER)
        for t in ("lesson", "newsletter-item", "split-from:p1", "newsletter-title:Debt", self.MAIL):
            self.assertIn(t, row["tags"])
        self.assertIn("NEWSLETTER ITEM 2 of 2", row["body"])
        self.assertIn("Dear reader, three things this week", row["body"])
        self.assertIn("newsletter-split", db.rows["p1"]["tags"])
        # a second pass over the same parent files nothing
        again = lb.file_further(db, [dict(self.group([self.MAIL])[0], tags=["lesson", self.MAIL, "newsletter-split"])], body, "ll300-first")
        self.assertEqual(again["filed"], 0)
        self.assertIn("already split", again["skipped"])

    def test_PROVEN_TO_CATCH_a_plain_row_an_item_row_and_an_empty_list_file_nothing(self):
        body = {"further_lessons": [{"title": "T", "item": "i", "why": "w"}]}
        db = self.Db()
        self.assertEqual(lb.file_further(db, self.group([]), body, "x")["filed"], 0)
        self.assertEqual(lb.file_further(db, self.group([self.MAIL, "newsletter-item"]), body, "x")["filed"], 0)
        self.assertEqual(lb.file_further(db, self.group([self.MAIL]), {}, "x")["skipped"], "no further lessons named")
        self.assertEqual(db.filed, [])

    def test_the_ceiling_holds_and_a_filing_fault_is_reported_never_raised(self):
        body = {"further_lessons": [{"title": f"T{i}", "item": "i", "why": "w"} for i in range(20)]}
        db = self.Db()
        self.assertEqual(lb.file_further(db, self.group([self.MAIL]), body, "x")["filed"], lw.MAX_FURTHER)
        broken = self.Db(fail=True)
        out = lb.file_further(broken, self.group([self.MAIL]), body, "x")
        self.assertEqual(out["filed"], 0)
        self.assertIn("RuntimeError", out["error"])


class BishopGwinMessageTest(unittest.TestCase):
    """DR-1433: a lesson from Bishop Gwin's own message names HIM, gathers the
    church's history he tells, and a Wednesday one is listed in the registry."""

    BG_ROW = {"id": "r1", "created_by": "owner-1", "tags": ["lesson", "bg-message", "bg-message:7aCAdw5W-Nc", "voice:BG",
                                                             "church-session-public", "service-date:2026-11-04", "service-type:wednesday"]}

    def test_PROVEN_TO_CATCH_his_message_is_never_called_darrells_own(self):
        rules = lw.row_rules([self.BG_ROW], {"owner-1"})
        self.assertIn("BISHOP GWIN'S OWN MESSAGE", rules)
        self.assertIn("HISTORY OF THE CHURCH HERE IN CHAMPAIGN", rules)
        self.assertNotIn("This teaching is Darrell's own", rules)
        # Without the tag, the same owner's row IS Darrell's: the branch is what decides.
        plain = dict(self.BG_ROW, tags=["lesson"])
        self.assertIn("This teaching is Darrell's own", lw.row_rules([plain], {"owner-1"}))

    # ---- DR-2010: what Darrell sends in for study is not his teaching ----
    RESEARCH_ROW = {"id": "r9", "created_by": "owner-1", "tags": ["lesson", "from-research", "research-source:x"]}

    def test_PROVEN_TO_CATCH_a_research_row_is_never_called_darrells_own(self):
        rules = lw.row_rules([self.RESEARCH_ROW], {"owner-1"})
        self.assertNotIn("This teaching is Darrell's own", rules)
        self.assertIn("NOT his teaching", rules)
        self.assertIn("Credit the people who actually spoke", rules)
        self.assertIn("let the Word stand", rules)
        self.assertIn("let the Word stand", rules)
        # the tag is what decides: without it the same row IS his own
        self.assertIn("This teaching is Darrell's own", lw.row_rules([dict(self.RESEARCH_ROW, tags=["lesson"])], {"owner-1"}))

    def test_PROVEN_TO_CATCH_a_research_lesson_that_credits_darrell_fails(self):
        for bad in ("This lesson comes from Darrell's teaching on ancient African civilizations.",
                    "This lesson comes from a teaching by Darrell.",
                    "This lesson comes from Darrell\u2019s teaching on the return of Christ.",
                    "Darrell taught that Nubia shaped early Egypt."):
            obj = {"verdict": "lesson", "lesson_intro": bad}
            self.assertEqual(len(lw.credit_problems(obj, [self.RESEARCH_ROW])), 1, bad)
            # his own spoken teaching may say so: the gate fires only on a research row
            self.assertEqual(lw.credit_problems(obj, [{"tags": ["lesson"]}]), [], bad)
        good = {"verdict": "lesson", "lesson_intro": "Darrell sent in this discussion for study; the speaker, Dr. Ama Reed, said Nubia shaped early Egypt."}
        self.assertEqual(lw.credit_problems(good, [self.RESEARCH_ROW]), [])

    def test_PROVEN_TO_CATCH_a_verse_quoted_over_and_over_fails(self):
        once = " ".join('"x" ({})'.format(r) for r in ("John 3:16", "Acts 4:12", "1 John 3:17", "Song of Solomon 2:4"))
        self.assertTrue(gates.repeat_gate({"lesson": once + ' "x" (John 3:16) "x" (John 3:16)'})["passed"], "three is allowed")
        r = gates.repeat_gate({"lesson": once + ' "x" (John 3:16)' * 3})
        self.assertFalse(r["passed"])
        self.assertIn("John 3:16 is quoted 4 times", r["problems"][0])
        # a band is not the adult lesson: the gate reads the lesson field only
        self.assertTrue(gates.repeat_gate({"lesson": once, "youth": '(John 3:16) ' * 9})["passed"])

    def test_PROVEN_TO_CATCH_a_lesson_from_his_message_without_the_history_part_fails(self):
        obj = {"verdict": "lesson", "lesson_intro": "Bishop Gwin taught..."}
        self.assertEqual(len(lw.history_problems(obj, [self.BG_ROW])), 1)
        obj["lesson_intro"] += "\n" + lw.HISTORY_HEADING + "\nHe told how the house began."
        self.assertEqual(lw.history_problems(obj, [self.BG_ROW]), [])
        self.assertEqual(lw.history_problems({"verdict": "lesson", "lesson_intro": "x"}, [{"tags": ["lesson"]}]), [])

    def test_PROVEN_TO_CATCH_a_sent_in_lesson_never_names_him_as_the_speaker(self):
        # DR-2035: the sentences L464 printed, which DR-2010's pattern let through.
        for bad in ("In this movement, Darrell talks about St. Maurice.",
                    "Darrell highlights the presence of African rulers.",
                    "These verses and Darrell\u2019s insights remind us to seek truth.",
                    "This lesson came from Darrell."):
            obj = {"verdict": "lesson", "levels": {"adult": [{"body": bad}]}}
            self.assertEqual(len(lw.credit_problems(obj, [self.RESEARCH_ROW])), 1, bad)
            # his own typed or spoken teaching keeps his name
            self.assertEqual(lw.credit_problems(obj, [{"tags": ["lesson"]}]), [], bad)
        ok = {"verdict": "lesson", "lesson_intro": "This discussion was sent in by Darrell for study. Darrell sent it in to be weighed by the Word."}
        self.assertEqual(lw.credit_problems(ok, [self.RESEARCH_ROW]), [])

    def test_the_mend_gives_each_place_back_to_the_source(self):
        obj = {"lesson_intro": "Darrell sent in this talk for study. Darrell talks about St. Maurice.",
               "levels": {"adult": [{"body": "Next, Darrell\u2019s insights on Granada. Darrell Poe says so."}]}}
        out, n = lw.credit_mend(obj, "")
        self.assertEqual(n, 3)
        self.assertEqual(out["lesson_intro"], "Darrell sent in this talk for study. The speaker talks about St. Maurice.")
        self.assertEqual(out["levels"]["adult"][0]["body"], "Next, the speaker\u2019s insights on Granada. The speaker says so.")
        self.assertEqual(lw.credit_problems(dict(out, verdict="lesson"), [self.RESEARCH_ROW]), [])
        named, _ = lw.credit_mend(obj, "Dr. Ama Reed - historian")
        self.assertIn("Dr. Ama Reed talks about St. Maurice.", named["lesson_intro"])
        self.assertEqual(lw.credit_mend({"a": "no name here"}, ""), ({"a": "no name here"}, 0))

    LINKED = {"id": "r8", "created_by": "owner-1", "tags": ["lesson", "from-research", "research-source:x"],
              "body": "Lesson. From research.\n\nWhat was sent: https://youtu.be/SvPDarPFk68?is=abc\n\nTHE RESEARCH (unverified):\n# Transcript"}
    TYPED = {"id": "r7", "created_by": "owner-1", "tags": ["lesson", "from-research", "research-source:y"],
             "body": "Lesson. From research.\n\nWhat was sent: Black Americans pay higher taxes than others.\n\nTHE RESEARCH (unverified):\nsee https://example.org/a"}

    def test_words_he_typed_are_his_and_a_link_is_someone_elses(self):
        # DR-2035: "I do have directly text and spoken lessons too."
        self.assertEqual(lw.sent_link(self.LINKED), "https://youtu.be/SvPDarPFk68?is=abc")
        self.assertEqual(lw.sent_link(self.TYPED), "")
        self.assertIn("research door", lw.row_rules([self.LINKED], {"owner-1"}))
        typed = lw.row_rules([self.TYPED], {"owner-1"})
        self.assertIn("Those words are his own", typed)
        self.assertNotIn("It is NOT his teaching", typed)
        obj = {"verdict": "lesson", "lesson_intro": "Darrell says the tax burden falls unevenly."}
        self.assertEqual(len(lw.credit_problems(obj, [self.LINKED])), 1)
        self.assertEqual(lw.credit_problems(obj, [self.TYPED]), [])

    def test_the_source_is_cited_by_its_makers_own_name(self):
        class Card:
            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def read(self):
                return b'{"title": "Ancient Black Europe: The \\"Complete\\" Documentary", "author_name": "African History Fountain"}'

        got = lw.source_credit([self.LINKED, self.TYPED], opener=lambda req, timeout=0: Card())
        self.assertEqual(got, [('Ancient Black Europe: The "Complete" Documentary', "African History Fountain", "https://youtu.be/SvPDarPFk68?is=abc")])
        self.assertIn("Name African History Fountain as the one who made it", lw.source_rule(got))
        note = lw.source_note(got)
        self.assertEqual(note, "Source sent in for study: Ancient Black Europe: The Complete Documentary, by African History Fountain, https://youtu.be/SvPDarPFk68?is=abc.")
        self.assertNotIn('"', note)

        def down(req, timeout=0):
            raise OSError("no road")

        self.assertEqual(lw.source_credit([self.LINKED], opener=down), [("", "", "https://youtu.be/SvPDarPFk68?is=abc")])
        self.assertEqual(lw.source_note(lw.source_credit([self.LINKED], opener=down)), "Source sent in for study: https://youtu.be/SvPDarPFk68?is=abc.")
        self.assertEqual(lw.source_note([]), "")

    def test_PROVEN_TO_CATCH_repaying_a_wrong_is_never_hedged(self):
        # DR-2036: the sentences L464 printed.
        for bad in ("This complexity challenges simplified narratives about reparations and justice, underscoring the need for a nuanced understanding.",
                    "This helps us see that simple ideas about reparations or justice don\u2019t work."):
            self.assertTrue(lw.restitution_problems({"verdict": "lesson", "lesson_intro": bad}), bad)
        named_no_verse = {"verdict": "lesson", "lesson_intro": "Some call for reparations today."}
        self.assertEqual(len(lw.restitution_problems(named_no_verse)), 1)
        good = {"verdict": "lesson", "lesson_intro": "Restitution is written: \"he shall even restore it in the principal\" (Leviticus 6:5). Reparations is that word applied."}
        self.assertEqual(lw.restitution_problems(good), [])
        self.assertEqual(lw.restitution_problems({"verdict": "lesson", "lesson_intro": "A lesson on prayer."}), [])
        self.assertIn("Restitution is written", lw.row_rules([{"tags": ["lesson"], "created_by": "owner-1"}], {"owner-1"}))

    def test_every_message_of_his_is_listed_for_his_portrait_and_name(self):
        # DR-2032: any service, not Wednesday alone; a lesson that is not his is never listed.
        self.assertEqual(lb.bg_message([self.BG_ROW]), ("2026-11-04", "wednesday", "7aCAdw5W-Nc"))
        sunday = dict(self.BG_ROW, tags=[t.replace("wednesday", "sunday") for t in self.BG_ROW["tags"]])
        self.assertEqual(lb.bg_message([sunday]), ("2026-11-04", "sunday", "7aCAdw5W-Nc"))
        self.assertIsNone(lb.bg_message([{"tags": ["lesson", "service-date:2026-11-04"]}]))
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "app", "src", "lib", "bishop-gwin-message-lessons.js")
        with open(path, encoding="utf-8") as fh:
            src = fh.read()
        out = lb.register_bg_message(src, "ll999-test", "2026-11-04", "sunday", "7aCAdw5W-Nc")
        self.assertIn("{ id: 'll999-test', date: '2026-11-04', service: 'sunday', video: '7aCAdw5W-Nc' }", out)
        self.assertEqual(lb.register_bg_message(out, "ll999-test", "2026-11-04", "sunday", "7aCAdw5W-Nc"), out)
        self.assertTrue(out.rstrip().endswith("]);"))
        with self.assertRaises(lb.BuildFailed):
            lb.register_bg_message("no list here", "ll999-test", "2026-11-04", "sunday", "x")

    def test_a_wednesday_lesson_is_registered_once_and_a_sunday_one_is_not(self):
        self.assertEqual(lb.bg_wednesday([self.BG_ROW]), ("2026-11-04", "7aCAdw5W-Nc"))
        sunday = dict(self.BG_ROW, tags=[t.replace("wednesday", "sunday") for t in self.BG_ROW["tags"]])
        self.assertIsNone(lb.bg_wednesday([sunday]))
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "app", "src", "lib", "bible-study-session.js")
        with open(path, encoding="utf-8") as fh:
            src = fh.read()
        out = lb.register_bg_session(src, "ll999-test", "2026-11-04", "7aCAdw5W-Nc", "DR-0001")
        self.assertIn("id: 'll999-test'", out)
        self.assertIn("teacher: 'BG'", out[out.find("ll999-test"):])
        self.assertEqual(lb.register_bg_session(out, "ll999-test", "2026-11-04", "7aCAdw5W-Nc", "DR-0001"), out)
        self.assertEqual(out.count("export const BIBLE_STUDY_SESSION_IDS"), 1)
        with self.assertRaises(lb.BuildFailed):
            lb.register_bg_session("no list here", "ll999-test", "2026-11-04", "x", "DR-0001")




class TheQuotationGateNamesTheSpan(unittest.TestCase):
    """DR-1552. MEASURED live 2026-11-18 16:08 (run 44344...): this gate refused
    FOUR of the seven teachings that had waited six days, every one of them on
    `span-without-reference` and no other branch -- and all it told the writer
    was "7 quoted spans, 4 with a reference". A count is not actionable:
    previous_failures() feeds these lines into the next attempt, which could not
    know WHICH span to fix. The verse gate has always quoted the offending text
    back; this is the same courtesy, in the same shape."""

    def bands(self, text):
        return {"levels": {b: text for b in gates.FULL_BANDS}}

    def test_the_span_with_no_reference_is_NAMED_not_only_counted(self):
        r = gates.quotation_gate(self.bands(
            'He said "In the beginning was the Word" (John 1:1), then a '
            '"settled thing", then "we build it anyway".'))
        self.assertFalse(r["passed"])
        first = r["problems"][0]
        self.assertIn("3 quoted spans, 1 with a reference", first)
        self.assertIn('no reference after: "settled thing"; "we build it anyway"', first)

    def test_a_REFERENCED_span_is_never_named_as_the_offender(self):
        r = gates.quotation_gate(self.bands(
            'Only "In the beginning was the Word" (John 1:1) and a bare "aside".'))
        self.assertNotIn("In the beginning", r["problems"][0])
        self.assertIn('no reference after: "aside"', r["problems"][0])

    def test_PROVEN_TO_CATCH_the_findall_tuple_bug(self):
        # SPAN_WITH_REFERENCE has four groups, so findall yields TUPLES. Building
        # the referenced set from findall instead of finditer+group(1) makes
        # every span look unreferenced -- so a clean draft would be told its
        # own Scripture has no reference. Pinned against that exact mistake.
        import re as _re
        t = 'Only "In the beginning was the Word" (John 1:1) here.'
        wrong = set(gates.SPAN_WITH_REFERENCE.findall(t))
        right = {m.group(1) for m in gates.SPAN_WITH_REFERENCE.finditer(t)}
        self.assertNotIn("In the beginning was the Word", wrong)
        self.assertIn("In the beginning was the Word", right)
        self.assertTrue(_re.search(r"\(John 1:1\)", t))
        # And the gate itself must pass this draft.
        self.assertTrue(gates.quotation_gate(self.bands(t))["passed"])

    def test_a_clean_draft_still_passes_and_says_nothing(self):
        r = gates.quotation_gate(self.bands(
            'Only "In the beginning was the Word" (John 1:1).'))
        self.assertTrue(r["passed"])
        self.assertEqual(r["problems"], [])

    def test_the_named_spans_are_capped_and_cut_so_a_draft_cannot_be_recited(self):
        long_span = "x" * 200
        r = gates.quotation_gate(self.bands(
            " ".join('a "{}{}" there.'.format(long_span, i) for i in range(9))))
        p = r["problems"][0]
        self.assertLessEqual(p.count('"'), 12, "at most five spans are named")
        self.assertNotIn("x" * 70, p, "each named span is cut")

    def test_the_OPENING_is_unchanged_so_the_census_still_classifies_it(self):
        # lesson-queue-census.py's PROBLEM_KINDS matches `quoted spans,`; if this
        # message is re-worded at the front, the public receipt silently stops
        # naming this kind and reads `other` again.
        r = gates.quotation_gate(self.bands('a "bare" one and nothing else.'))
        self.assertIn("quoted spans,", r["problems"][0])


# =============================================================================
# DR-1710: the builder finishes researched lessons -- an editor before the gates,
# the shared clone locked, the machine's failures waited out, the requeue door
# =============================================================================

def _gates(text):
    mod = {"lesson": text}
    return (gates.verse_gate(mod, CORPUS)["faults"], gates.quotation_gate(mod)["problems"],
            gates.voice_gate(mod)["problems"])


class TheEditorFinishesTheDraft(unittest.TestCase):
    """Each fix is proven against the gate it answers: the gate refuses the raw
    draft, and passes the edited one. The gates themselves are untouched."""

    def edit(self, text, cited=()):
        out, notes = gates.edit_draft({"lesson": text}, CORPUS, cited=cited)
        return out["lesson"], notes

    def test_PROVEN_TO_CATCH_a_Scripture_span_without_a_reference_gets_its_reference(self):
        raw = 'Jesus wept as "For God so loved the world" rang true.'
        self.assertTrue(_gates(raw)[1], "the quotation gate refuses the raw draft")
        out, notes = self.edit(raw, cited=["John 3:16"])
        self.assertIn('"For God so loved the world" (John 3:16)', out)
        self.assertEqual(_gates(out), ([], [], []))
        self.assertEqual(notes[0]["kind"], "referenced")

    def test_a_misquoted_unreferenced_verse_becomes_the_verse_and_its_reference(self):
        raw = 'We read "the LORD is my shepherd and I shall not want" today.'
        out, _ = self.edit(raw)
        self.assertIn('"' + v("Psalms", 23, 1) + '" (Psalms 23:1)', out)
        self.assertEqual(_gates(out), ([], [], []))

    def test_PROVEN_TO_CATCH_an_ambiguous_span_is_never_given_a_reference(self):
        # in many verses, and the teaching cites none of them: no guess.
        raw = 'And "the LORD spake unto Moses, saying" again.'
        out, notes = self.edit(raw)
        self.assertEqual(out, raw)
        self.assertEqual(notes, [])
        # and a span that is no verse at all is left for DR-1641's mend
        raw2 = 'She said "we will build this together" and meant it.'
        self.assertEqual(self.edit(raw2)[0], raw2)

    def test_PROVEN_TO_CATCH_not_the_verse_is_replaced_by_the_verse_verbatim(self):
        raw = 'Read "In the beginning God created heaven and the earth" (Genesis 1:1).'
        self.assertEqual(_gates(raw)[0][0]["kind"], "not-the-verse")
        out, notes = self.edit(raw)
        self.assertIn('"' + v("Genesis", 1, 1) + '" (Genesis 1:1)', out)
        self.assertEqual(_gates(out)[0], [])
        self.assertEqual(notes, [{"kind": "restored", "ref": "Genesis 1:1"}])

    def test_PROVEN_TO_CATCH_words_that_are_not_the_cited_verse_are_never_overwritten(self):
        raw = '"The watchman on the wall never closes his eyes at night" (Psalms 121:4)'
        out, _ = self.edit(raw)
        self.assertEqual(out, raw)
        self.assertEqual(_gates(out)[0][0]["kind"], "not-the-verse", "the gate still refuses it")

    def test_a_long_range_is_narrowed_to_the_verse_being_quoted(self):
        raw = '"Thy word is a lamp to my feet and a light to my path" (Psalms 119:1-176).'
        self.assertTrue(_gates(raw)[0])
        out, _ = self.edit(raw)
        # verse 105 is the one being quoted; the 176-verse range is not pasted.
        self.assertEqual(out, '"' + v("Psalms", 119, 105) + '" (Psalms 119:105).')
        self.assertEqual(_gates(out)[0], [])

    def test_PROVEN_TO_CATCH_our_voice_says_Yahweh_and_a_quote_is_never_touched(self):
        verse = q("John", 3, 16)
        raw = "Our God keeps His word. God's mercy holds. God the Father sends. " + verse
        self.assertTrue(_gates(raw)[2], "the voice gate refuses the raw draft")
        out, _ = self.edit(raw)
        self.assertTrue(out.startswith("Yahweh keeps His word. Yahweh's mercy holds. The Father sends. "))
        self.assertTrue(out.endswith(verse), "the KJV's own 'God' is byte-for-byte untouched (DR-0210)")
        self.assertEqual(_gates(out), ([], [], []))

    def test_PROVEN_TO_CATCH_what_the_rule_allows_or_only_a_writer_can_reword_is_left(self):
        # The editor leaves both byte for byte -- unchanged. What CHANGED is the
        # gate's verdict on the second one (DR-1782). It used to be named to the
        # writer for re-wording; measured 2026-12-01, that never worked: 8 of the
        # 9 waiting rows still carried generic-God-not-Yahweh after five FRESH
        # informed attempts each (0347/0348 requeued them in the very merge that
        # landed the editor). DR-1676 had already measured that more attempts are
        # not the fix, and DR-1672 set the precedent that an unconvertible,
        # identifying construct SATISFIES the rule rather than failing it --
        # "the living Yahweh" is the mechanical corruption CLAUDE.md forbids.
        # Refusing what no repair can clear makes a draft unfixable, which is a
        # stalled teaching, not a kept standard.
        raw = "the God of Abraham keeps; the living God speaks"
        out, _ = self.edit(raw)
        self.assertEqual(out, raw, "the editor leaves both byte for byte")
        self.assertEqual(_gates(out)[2], [], "and the gate allows what nothing can repair")

    def test_PROVEN_TO_CATCH_allowing_the_qualified_phrase_did_not_go_slack(self):
        # Every shape the editor CAN repair is still refused when it has not run,
        # so the relaxation above bought exactly one construct and nothing else.
        for raw in ("God is love.", "God's mercy holds.", "God the Father sends."):
            self.assertTrue(_gates(raw)[2], raw)
        # and a qualifier never smuggles a possessive past the gate behind it
        self.assertTrue(_gates("the God's own word")[2],
                        "the possessive still fires behind a qualifier")

    def test_the_adversary_is_never_capitalised_in_our_voice(self):
        out, _ = self.edit("Satan lies and the Devil accuses.")
        self.assertEqual(out, "satan lies and the devil accuses.")
        self.assertEqual(_gates(out)[2], [])

    def test_PROVEN_TO_CATCH_a_one_word_drift_now_ships_and_says_it_was_edited(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        _, rep = build(db, git, [ScriptedWriter("claude", make_lesson(drift=True), primary=True)], mode="primary")
        self.assertEqual(rep["outcome"], "published")
        self.assertTrue(git.pushed)
        # and without the editor the same draft fails -- the editor is the fix
        real = gates.edit_draft
        try:
            gates.edit_draft = lambda obj, corpus, cited=(): (obj, [])
            db2 = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
            _, rep2 = build(db2, FakeGit(), [ScriptedWriter("claude", make_lesson(drift=True), primary=True)], mode="primary")
        finally:
            gates.edit_draft = real
        self.assertEqual(rep2["outcome"], "failed")


class TheMachineIsNotTheTeaching(unittest.TestCase):
    REAL_GIT = ("build-reason:RuntimeError: git -C /volume1/PoeTech/lesson-builder/repo exit 1: [new branch] "
                "probe/bank9-sources -> origin/probe/bank9-sources * [new branch] probe/fed-scf-witness -> "
                "origin/probe/fed-scf-witness * ")
    REAL_AUTH = ("build-reason:no version passed every gate (1 written): cli-local cli-local exit 1: cli error "
                 "(success): Failed to authenticate: OAuth session expired and could not be refreshed")

    def test_PROVEN_TO_CATCH_the_real_crash_and_sign_in_tags_are_the_machines(self):
        for tag in (self.REAL_GIT, self.REAL_AUTH):
            self.assertTrue(lb.rate_limited(["lesson", "build:failed@2026-11-12T12:17:35Z", tag]), tag)
            self.assertTrue(lb.reason_tag(tag[len("build-reason:"):]).startswith("build-reason:transient: "))
        gate = "build-reason:no version passed every gate (1 written): claude verse failed (not-the-verse Psalms 1:1)"
        self.assertFalse(lb.rate_limited(["lesson", gate]), "a gate refusal is still the teaching's")

    def test_git_says_its_own_error_line_not_the_fetch_list(self):
        out = ("From github.com:x/y\n * [new branch] probe/a -> origin/probe/a\n * [new branch] probe/b -> origin/probe/b\n"
               "error: cannot lock ref 'refs/remotes/origin/probe/a': is at 1 but expected 2\n")
        self.assertEqual(lb.said_of(out), "error: cannot lock ref 'refs/remotes/origin/probe/a': is at 1 but expected 2")
        self.assertEqual(lb.said_of("just a tail"), "just a tail")

    def test_PROVEN_TO_CATCH_the_shared_clone_has_one_holder_at_a_time(self):
        d = tempfile.mkdtemp()
        with lb.clone_lock(d):
            t = [0.0]
            second = lb.clone_lock(d, seconds=3, sleep=lambda s: t.__setitem__(0, t[0] + s), clock=lambda: t[0])
            with self.assertRaises(RuntimeError) as cm:
                second.__enter__()
            self.assertIn("the builder's clone is busy", str(cm.exception))
            self.assertTrue(lb.rate_limited(["lesson", lb.reason_tag(cm.exception)]), "and it is the machine's")
        with lb.clone_lock(d, seconds=0):
            pass  # released: the next holder gets it at once

    def test_PROVEN_TO_CATCH_every_shared_clone_operation_takes_the_lock(self):
        import inspect
        for name in ("fetch", "worktree_add", "worktree_remove", "push"):
            self.assertIn("clone_lock(self.data_dir)", inspect.getsource(getattr(lb.Git, name)), name)

    def test_a_weekly_limit_is_outlived_with_backoff_not_spent_in_an_afternoon(self):
        self.assertEqual([lb.cooldown_seconds(n) // 60 for n in (1, 2, 3, 4)], [30, 60, 120, 240])
        self.assertEqual(lb.cooldown_seconds(12), 86400, "capped at a day")
        span = sum(lb.cooldown_seconds(n) for n in range(1, lb.MAX_ATTEMPTS + lb.RATE_LIMIT_RETRIES))
        self.assertGreater(span, 7 * 86400 - 12 * 3600, "the budget spans about a week")
        self.assertLess(span, 9 * 86400, "and is still a bound")


class TheRequeueDoor(unittest.TestCase):
    SEVEN = ["lesson"] + ["build:failed@2026-11-12T12:{:02d}:00Z".format(m) for m in range(7)] + [
        "build-reason:no version passed every gate (1 written): claude verse failed (not-the-verse Psalms 1:1)",
        lb.code_tag()]  # refused under the RUNNING code: only a door or a new code re-offers it (DR-1829)
    DOOR = ["build:requeued@2026-11-30T23:00:00Z", "build-requeue:DR-1710"]

    def test_PROVEN_TO_CATCH_an_exhausted_row_is_offered_again_only_through_the_door(self):
        self.assertFalse(lb.eligibility(row("r", TEACHING, self.SEVEN, OWNER), now=10 ** 10)[0])
        tags = self.SEVEN + self.DOOR
        self.assertEqual(lb.failed_attempts(tags), 0)
        limited = ["lesson", "build:failed@2026-11-19T21:02:49Z", "build-reason:rate-limited: HTTP 429"] + self.DOOR
        self.assertTrue(lb.rate_limited(limited[:3]))
        self.assertFalse(lb.rate_limited(limited), "the reasons before the door do not follow the row through it")
        self.assertEqual(lb.eligibility(row("r", TEACHING, tags, OWNER), now=10 ** 10), (True, "eligible"))

    def test_PROVEN_TO_CATCH_the_door_buys_the_budget_once_not_a_loop(self):
        after = self.SEVEN + self.DOOR + ["build:failed@2026-12-01T0{}:00:00Z".format(h) for h in range(5)] + [lb.code_tag()]
        self.assertEqual(lb.failed_attempts(after), 5)
        self.assertEqual(lb.eligibility(row("r", TEACHING, after, OWNER), now=10 ** 10),
                         (False, "refused 5 times by the gates: offered again when the builder's code changes"))

    def test_requeued_is_a_stage_the_vocabulary_knows(self):
        self.assertEqual(lb.stage_tag("requeued", "2026-11-30T23:00:00Z"), self.DOOR[0])

    def test_the_migration_offers_the_forty_waiting_rows_and_never_a_captured_or_held_row(self):
        path = os.path.join(REPO, "infra/supabase/migrations-auto/0347-every-waiting-teaching-is-offered-again.sql")
        with open(path, encoding="utf-8") as f:
            sql = f.read()
        ids = re.findall(r"'([0-9a-f-]{36})'::uuid", sql)
        # The forty the census counted waiting on 2026-11-30 (run 46527083561),
        # the eight the research lane filed first among them; 15 marked research.
        self.assertEqual(len(ids), 40)
        self.assertEqual(len(set(ids)), 40, "no row twice")
        self.assertEqual([i[:8] for i in ids[:8]], ["65241324", "29d2c703", "7a79db92", "825019ca",
                                                    "2e7ef925", "f60ed2a5", "c671009b", "84f74456"])
        self.assertEqual(len(re.findall(r"::uuid,? -- research", sql)), 15)
        self.assertIn('"build:requeued@2026-11-30T23:00:00Z"', sql)
        self.assertIn("""NOT tags @> '["lesson-captured"]'::jsonb""", sql)
        self.assertIn("""NOT tags @> '["lesson-building"]'::jsonb""", sql)
        self.assertIn("""NOT tags @> '["build:requeued@2026-11-30T23:00:00Z"]'::jsonb""", sql, "idempotent")
        self.assertNotRegex(sql, r"(?i)\bDELETE\b|tags\s*-\s", "history is never removed")

    def test_the_five_filed_since_are_offered_through_the_same_door(self):
        def ids_of(name):
            with open(os.path.join(REPO, "infra/supabase/migrations-auto", name), encoding="utf-8") as f:
                text = f.read()
            return text, re.findall(r"'([0-9a-f-]{36})'::uuid", text)
        _, first = ids_of("0347-every-waiting-teaching-is-offered-again.sql")
        sql, ids = ids_of("0348-the-five-filed-since-are-offered-too.sql")
        # The five research rows census run 46631098059 counted beyond 0347's forty.
        self.assertEqual([i[:8] for i in ids], ["0a154fb3", "62aaeeab", "7a3fe289", "e1aff195", "becabb87"])
        self.assertFalse(set(ids) & set(first), "no row is offered by both")
        self.assertEqual(len(re.findall(r"::uuid,? -- research", sql)), 5)
        self.assertIn('"build:requeued@2026-12-01T11:30:00Z"', sql)
        self.assertIn("""NOT tags @> '["lesson-captured"]'::jsonb""", sql)
        self.assertIn("""NOT tags @> '["lesson-building"]'::jsonb""", sql)
        self.assertIn("""NOT tags @> '["build:requeued@2026-12-01T11:30:00Z"]'::jsonb""", sql, "idempotent")
        self.assertNotRegex(sql, r"(?i)\bDELETE\b|tags\s*-\s", "history is never removed")


class LapsedWriter(ScriptedWriter):
    """A vendor writer whose sign-in lapsed: reachable, but every send fails
    with the sentence measured on row 7a79db92."""

    def transmit(self, wire, timeout):
        self.received.append(wire)
        raise RuntimeError("cli error (success): Failed to authenticate: OAuth session expired and could not be refreshed")


def sovereign(reply):
    w = ScriptedWriter("sovereign-ollama", reply, family="ollama")
    w.fallback = True
    return w


class SovereignWays(unittest.TestCase):
    """DR-1710, Darrell 2026-11-30: "Sovereign ways!!!!!!" A lapsed vendor
    sign-in never stalls the house's lessons; the house's own model writes, and
    every gate judges its draft exactly as any other."""

    def test_PROVEN_TO_CATCH_a_lapsed_vendor_falls_through_to_the_house_writer(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        house = sovereign(make_lesson())
        _, rep = build(db, git, [LapsedWriter("cli-local", make_lesson(), primary=True), house], mode="primary")
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(rep["writer"], "sovereign-ollama", "which writer built it is recorded")
        self.assertIn("build-writer:sovereign-ollama", db.rows["r1"]["tags"])
        self.assertEqual(rep["fell_through_to"], ["sovereign-ollama"])
        self.assertEqual(len(house.received), 1)

    def test_PROVEN_TO_CATCH_the_house_writer_waits_while_the_vendor_writes(self):
        # never a second version, so a normal build never becomes a review
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        house = sovereign(make_lesson())
        _, rep = build(db, FakeGit(), [ScriptedWriter("cli-local", make_lesson(), primary=True), house],
                       mode="all-at-once")
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(house.received, [])
        self.assertNotIn("fell_through_to", rep)

    def test_PROVEN_TO_CATCH_the_house_draft_meets_every_gate_like_any_other(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        git = FakeGit()
        _, rep = build(db, git, [LapsedWriter("cli-local", make_lesson(), primary=True),
                                 sovereign(make_lesson(drift="unfixable"))], mode="primary")
        self.assertEqual(rep["outcome"], "failed")
        self.assertEqual(git.pushed, [])

    def test_the_house_writer_is_configured_from_the_house_not_from_this_code(self):
        none = {"LESSON_WRITERS_FILE": "/nonexistent"}
        last = lw.load_writer_configs(env=none)[-1]
        self.assertEqual((last["name"], last["kind"], last["fallback"]), ("sovereign-ollama", "ollama", True))
        self.assertEqual(last["model"], lw.house_llm_default(), "the house LLM door's own default")
        self.assertTrue(last["model"])
        self.assertEqual(lw.load_writer_configs(env=dict(none, LESSON_SOVEREIGN_MODEL="m1"))[-1]["model"], "m1")
        off = lw.load_writer_configs(env=dict(none, LESSON_SOVEREIGN_FALLBACK="0"))
        self.assertFalse(any(c.get("fallback") and not c.get("urls") for c in off))
        ws, _ = lw.writers_from_configs(lw.load_writer_configs(env=none), env=none)
        self.assertFalse([w for w in ws if w.fallback and w.primary], "a fallback is never the primary")


class HouseFirst(unittest.TestCase):
    """DR-1795, Darrell 2026-12-07: "keep claude as the first... or let's see
    what it is like without and then maybe have claude fix them afterwards".
    Claude stays first by default; a teaching tagged writer-mode:house-first is
    written by the house's own model, and Claude is called only to mend."""

    def run_tagged(self, writers, tags=("lesson", "lesson-building", "writer-mode:house-first")):
        db = FakeDb([row("r1", TEACHING, list(tags))])
        git = FakeGit()
        _, rep = build(db, git, writers)
        return db, git, rep

    def test_PROVEN_TO_CATCH_claude_is_still_first_when_no_one_asks(self):
        claude, house = ScriptedWriter("cli-local", make_lesson(), primary=True), sovereign(make_lesson())
        _, _, rep = self.run_tagged([claude, house], tags=("lesson", "lesson-building"))
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "cli-local"))
        self.assertEqual(house.received, [])
        self.assertNotIn("house_first", rep)

    def test_PROVEN_TO_CATCH_a_house_draft_that_passes_ships_and_claude_is_never_called(self):
        claude, house = ScriptedWriter("cli-local", make_lesson(), primary=True), sovereign(make_lesson())
        db, _, rep = self.run_tagged([claude, house])
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "sovereign-ollama"))
        self.assertEqual(claude.received, [], "no Claude tokens are spent on a draft the gates accept")
        self.assertEqual(rep["house_first"]["passed"], ["sovereign-ollama"])
        self.assertIn("build-mode:house-first", db.rows["r1"]["tags"])

    def test_PROVEN_TO_CATCH_a_refused_house_draft_is_mended_by_claude_as_a_repair(self):
        claude = ScriptedWriter("cli-local", make_lesson(), primary=True)
        house = sovereign(make_lesson(drift="unfixable"))
        _, _, rep = self.run_tagged([claude, house])
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "cli-local"),
                         "one mended lesson ships; it is not parked as two versions to review")
        self.assertEqual(len(claude.received), 1)
        self.assertIn("THIS IS A REPAIR, NOT A NEW LESSON", claude.received[0])
        self.assertIn("The watchman on the wall never closes his eyes", claude.received[0],
                      "Claude is handed the house draft itself, not a blank page")
        hf = rep["house_first"]
        self.assertEqual((hf["mended_from"], hf["mended_by"], hf["mend_passed"]),
                         ("sovereign-ollama", ["cli-local"], ["cli-local"]))
        self.assertGreater(hf["faults"], 0)

    def test_PROVEN_TO_CATCH_a_mend_that_still_fails_ships_nothing(self):
        claude = ScriptedWriter("cli-local", make_lesson(drift="unfixable"), primary=True)
        _, git, rep = self.run_tagged([claude, sovereign(make_lesson(drift="unfixable"))])
        self.assertEqual(rep["outcome"], "failed")
        self.assertEqual(git.pushed, [])

    def test_the_house_model_down_does_not_stall_the_lesson(self):
        claude = ScriptedWriter("cli-local", make_lesson(), primary=True)
        house = sovereign(make_lesson())
        house.reachable = False
        _, _, rep = self.run_tagged([claude, house])
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "cli-local"))
        self.assertNotIn("THIS IS A REPAIR", claude.received[0])
        self.assertEqual(rep["house_first"]["fell_through_to"], ["cli-local"])

    def test_asked_with_no_house_writer_runs_the_default_and_says_so(self):
        _, _, rep = self.run_tagged([ScriptedWriter("cli-local", make_lesson(), primary=True)])
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(rep["house_first"], {"asked": True, "ran": False, "why": "no house writer is configured"})

    def test_PROVEN_TO_CATCH_with_claude_down_a_refused_house_draft_waits_and_keeps_its_attempts(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(), [LapsedWriter("cli-local", make_lesson(), primary=True),
                                       sovereign(make_lesson(drift="unfixable"))])
        self.assertEqual(rep["outcome"], "failed")
        self.assertTrue(rep["waits_for_mender"])
        tags = db.rows["r1"]["tags"]
        self.assertTrue(any(str(t).startswith("build-reason:transient: the house draft waits for a mender") for t in tags), tags)
        self.assertTrue(lb.rate_limited(tags), "waited out like a limit, not counted as a failed lesson")
        fives = tags + [f"build:failed@2026-09-2{i}T00:00:00Z" for i in range(5)]
        self.assertNotIn("left for the hourly Routine", lb.eligibility(dict(db.rows["r1"], tags=[
            t for t in fives if t != "lesson-building"]))[1], "five such waits do not spend the teaching")

    def test_PROVEN_TO_CATCH_when_claude_is_back_it_mends_the_draft_the_house_left(self):
        data = tempfile.mkdtemp()
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        lb.Build(list(db.rows.values()), db, FakeGit(), [LapsedWriter("cli-local", make_lesson(), primary=True),
                                                         sovereign(make_lesson(drift="unfixable"))],
                 CORPUS, data_dir=data, today="2026-09-29").run()
        db.rows["r1"]["tags"].append("lesson-building")
        claude = ScriptedWriter("cli-local", make_lesson(), primary=True)
        house = sovereign(make_lesson())
        rep = lb.Build(list(db.rows.values()), db, FakeGit(), [claude, house], CORPUS, data_dir=data, today="2026-09-29").run()
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "cli-local"))
        self.assertIn("THIS IS A REPAIR, NOT A NEW LESSON", claude.received[0])
        self.assertIn("The watchman on the wall never closes his eyes", claude.received[0])
        self.assertEqual(house.received, [])

    def test_a_refused_draft_with_no_other_writer_configured_is_the_teachings_failure(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(), [sovereign(make_lesson(drift="unfixable"))])
        self.assertEqual(rep["outcome"], "failed")
        self.assertNotIn("waits_for_mender", rep)
        self.assertFalse(lb.rate_limited(db.rows["r1"]["tags"]))

    def test_PROVEN_TO_CATCH_the_house_writer_is_sent_room_for_a_whole_lesson(self):
        none = {"LESSON_WRITERS_FILE": "/nonexistent"}
        cfg = lw.load_writer_configs(env=none)[-1]
        self.assertGreaterEqual(cfg["options"]["num_ctx"], 32768)
        self.assertGreaterEqual(cfg["options"]["num_predict"], 16384)
        self.assertGreater(cfg["options"]["num_ctx"] * 3, len(lw.STANDARD), "the window holds the standard many times over")
        opener = FakeOpener([{"message": {"content": "{}"}}])
        w = lw.writers_from_configs([cfg], env=none, opener=opener)[0][0]
        w.transmit("p", 5)
        sent = json.loads(opener.requests[-1].data.decode("utf-8"))
        self.assertEqual(sent["options"]["num_ctx"], cfg["options"]["num_ctx"], "the options reach the wire")
        small = lw.load_writer_configs(env=dict(none, LESSON_SOVEREIGN_NUM_CTX="8192"))[-1]
        self.assertEqual(small["options"]["num_ctx"], 8192, "the NAS may set its own")

    def test_the_mode_is_a_row_tag_and_not_an_app_setting(self):
        self.assertEqual(lw.mode_for_row(["writer-mode:house-first"], "primary")[0], "house-first")
        self.assertNotIn(lw.HOUSE_FIRST, lw.MODES, "MODES is what the 0243 CHECK allows the settings row to hold")
        self.assertEqual(lw.DEFAULT_MODE, "all-at-once")
        self.assertEqual(lw.DEFAULT_WRITERS.split(",")[0], "cli-local", "Claude is the first writer by default")


class TagsOpener:
    """An Ollama that answers /api/tags per address and records every chat."""

    def __init__(self, held, reply=None):
        self.held, self.reply, self.asked, self.chats = held, reply or {"message": {"content": "{}"}}, [], []

    def __call__(self, req, timeout=None):
        url = req if isinstance(req, str) else req.full_url
        base = url.split("/api/")[0]
        if url.endswith("/api/tags"):
            self.asked.append(base)
            if base not in self.held:
                raise OSError("no route to host")
            body = {"models": self.held[base]}
        else:
            self.chats.append((base, json.loads(req.data.decode("utf-8"))))
            body = self.reply

        class R:
            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def read(self):
                return json.dumps(body).encode("utf-8")
        return R()


class TheRepairPass(unittest.TestCase):
    """DR-1824. A refused draft is re-read by today's editor and today's gates,
    with no writer called and no attempt spent."""

    FAILS = tuple(f"build:failed@2026-12-0{d}T0{h}:00:00Z" for d in (1, 2, 3) for h in (1, 2, 3, 4))

    def _stored(self, body, tags=()):
        """A row at the 12-failure ceiling whose refused draft is on the NAS."""
        data = tempfile.mkdtemp()
        os.makedirs(os.path.join(data, "versions"))
        with open(os.path.join(data, "versions", "b1.json"), "w", encoding="utf-8") as f:
            json.dump([{"body": body, "gate_results": {"passed": False, "voice": {"passed": False, "problems": ["x"]}}}], f)
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building", "build-group:b1", "build-failed"]
                         + list(self.FAILS) + list(tags))])
        return db, data

    def _mendable(self):
        # Refused before the editor existed: the generic name in our own voice.
        body = make_lesson()
        body["inApp"] = "God's people rest because our God keeps watch. Read Psalm 121 this week."
        return body

    def _run(self, body, repair_only=True):
        db, data = self._stored(body)
        w = ScriptedWriter("claude", make_lesson(), primary=True)
        b = lb.Build(list(db.rows.values()), db, FakeGit(), [w], CORPUS, data_dir=data, today="2026-12-08",
                     mode="primary", repair_only=repair_only)
        return b.run(), w, db.rows["r1"]["tags"]

    def test_PROVEN_TO_CATCH_a_draft_todays_editor_clears_ships_with_no_writer(self):
        rep, w, tags = self._run(self._mendable())
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(w.received, [], "a writer was called for a draft the editor alone could clear")
        self.assertIn("build-repaired:house-editor", tags)
        self.assertIn("build-writer:house-editor", tags)
        self.assertEqual(rep["repair"]["passed"], True)
        self.assertEqual(len([t for t in tags if t.startswith("build:failed@")]), 12, "history was rewritten")

    def test_PROVEN_TO_CATCH_a_draft_it_cannot_clear_costs_nothing(self):
        rep, w, tags = self._run(make_lesson(drift="unfixable"))
        self.assertEqual(rep["outcome"], "repair-left")
        self.assertEqual(w.received, [])
        self.assertIn("repair-left:verse", tags)
        self.assertIn("repair-code:" + lb.code_sha(), tags)
        self.assertNotIn("lesson-building", tags)
        self.assertEqual(len([t for t in tags if t.startswith("build:failed@")]), 12, "a repair spent an attempt")
        self.assertEqual([t for t in tags if t.startswith(("build:grouped@", "build-reason:", "build-code:"))], [])
        self.assertEqual([t for t in tags if t.startswith("build-group:")], ["build-group:b1"])

    def test_scripture_is_never_touched_by_the_repair(self):
        body = self._mendable()
        rep, _, _ = self._run(body)
        self.assertEqual(rep["outcome"], "published")
        edited, _ = gates.edit_draft(body, CORPUS)
        self.assertIn(q("Psalms", 121, 4), edited["bigIdea"])
        self.assertTrue(edited["inApp"].startswith("Yahweh's people rest because Yahweh keeps watch."))

    def test_an_ordinary_build_reads_the_stored_draft_before_it_calls_a_writer(self):
        rep, w, tags = self._run(self._mendable(), repair_only=False)
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(w.received, [])
        self.assertIn("build-repaired:house-editor", tags)

    def test_an_ordinary_build_still_writes_when_the_editor_cannot_clear_it(self):
        rep, w, _ = self._run(make_lesson(drift="unfixable"), repair_only=False)
        self.assertEqual(rep["outcome"], "published")
        self.assertEqual(len(w.received), 1)
        self.assertIn("THIS IS A REPAIR", w.received[0])

    def test_a_row_with_no_stored_draft_is_stamped_and_left(self):
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building", "build-group:gone"])])
        b = lb.Build(list(db.rows.values()), db, FakeGit(), [], CORPUS, data_dir=tempfile.mkdtemp(),
                     today="2026-12-08", repair_only=True)
        self.assertEqual(b.run()["outcome"], "repair-left")
        self.assertIn("repair-left:no-draft", db.rows["r1"]["tags"])

    def test_the_switch_turns_it_off(self):
        with unittest.mock.patch.dict(os.environ, {"LESSON_REPAIR": "off"}):
            rep, w, _ = self._run(self._mendable(), repair_only=False)
        self.assertEqual(len(w.received), 1)
        self.assertEqual(rep["repair"], {"tried": False, "why": "off"})

    def test_which_rows_the_pass_reads(self):
        sha = "0123456789abcdef"
        base = ["lesson", "build-group:b1", "build-failed", *self.FAILS]
        stamped = [*base, "build-code:" + lb.code_sha()]
        self.assertFalse(lb.eligibility(row("r", TEACHING, stamped))[0], "the fixture must be one the gates hold")
        self.assertTrue(lb.repair_candidate(row("r", TEACHING, stamped), sha), "held by the gates, still read")
        self.assertTrue(lb.repair_candidate(row("r", TEACHING, base), sha))
        self.assertTrue(lb.repair_candidate(row("r", TEACHING, base + ["repair-code:feedfeedfeedfeed"]), sha),
                        "a new code must read the row again")
        for why, tags in (("this code already read it", base + ["repair-code:" + sha]),
                          ("never built, so nothing is stored", ["lesson"]),
                          ("withdrawn", base + ["withdrawn"]),
                          ("captured", base + ["lesson-captured"]),
                          ("a build holds it", base + ["lesson-building"]),
                          ("awaiting review", base + ["awaiting-review"])):
            self.assertFalse(lb.repair_candidate(row("r", TEACHING, tags), sha), why)
        self.assertFalse(lb.repair_candidate(row("r", TEACHING, base, who="someone-else"), sha))
        self.assertFalse(lb.repair_candidate(row("r", TEACHING, base), ""), "an unreadable code must not release rows")

    def _service(self, n=5, **kw):
        tags = ["lesson", "build-group:b1", "build-failed", *self.FAILS]
        db = FakeDb([row(f"r{i}", TEACHING + " " + str(i), tags) for i in range(n)])
        specs = []

        def spawn(spec):
            specs.append(spec)
            return {"code": 0, "stdout": "{}"}
        svc = lb.Service(db, data_dir=tempfile.mkdtemp(), ready=lambda: (False, {"state": "waiting on a writer"}),
                         kill=kw.pop("kill", lambda: (False, "")), spawn=spawn, log=lambda *_: None)
        return svc, db, specs

    def _sweep(self, svc, token=True):
        tok = os.path.join(tempfile.mkdtemp(), "token")
        if token:
            with open(tok, "w") as f:
                f.write("x")
        with unittest.mock.patch.object(lb, "TOKEN_FILE", tok):
            started = svc.consider(None)
            for t in svc.threads:
                t.join(5)
        return started

    def test_PROVEN_TO_CATCH_a_sweep_starts_two_and_needs_no_writer(self):
        svc, _, specs = self._service()
        self._sweep(svc)
        self.assertEqual([s["mode"] for s in specs], ["repair", "repair"], "the per-sweep budget did not hold")
        self.assertEqual([len(s["group"]) for s in specs], [1, 1])

    def test_no_push_credential_no_repair(self):
        svc, _, specs = self._service()
        self._sweep(svc, token=False)
        self.assertEqual(specs, [])

    def test_the_kill_state_and_the_switch_both_stop_it(self):
        svc, _, specs = self._service(kill=lambda: (True, "enabled:false"))
        self._sweep(svc)
        self.assertEqual(specs, [])
        svc, _, specs = self._service()
        with unittest.mock.patch.dict(os.environ, {"LESSON_REPAIR": "off"}):
            self._sweep(svc)
        self.assertEqual(specs, [])

    def test_a_repair_that_dies_is_stamped_never_failed(self):
        svc, db, _ = self._service(n=1)
        svc.spawn = lambda spec: {"timed_out": True, "code": None}
        self._sweep(svc)
        tags = db.rows["r0"]["tags"]
        self.assertIn("repair-left:crashed", tags)
        self.assertIn("repair-code:" + lb.code_sha(), tags)
        self.assertNotIn("lesson-building", tags)
        self.assertEqual(len([t for t in tags if t.startswith("build:failed@")]), 12)
        svc2, _, specs = self._service(n=0)
        svc2.db = db
        self._sweep(svc2)
        self.assertEqual(specs, [], "the same code read the same row twice")


class TheTowersWrite(unittest.TestCase):
    """DR-1796, Darrell 2026-12-07: "Let the builder reach the towers so they
    write the lessons." The towers are house writers, asked in order, before
    the NAS's own model."""
    NONE = types.MappingProxyType({"LESSON_WRITERS_FILE": "/nonexistent", "LESSON_STREAMING_HOLD_FILE": "/nonexistent/HOLD"})
    LAN, LEFT, LEFT2, RIGHT = ("http://192.168.1.75:11434", "http://100.69.19.13:11434",
                               "http://tlcmediadpt.tail5a2f35.ts.net:11434", "http://100.72.5.90:11434")

    def tower(self, held, env=None, which=0, **cfg):
        c = dict(lw.tower_writers(dict(self.NONE, **(env or {})))[which], **dict({"lock_dir": tempfile.mkdtemp()}, **cfg))
        op = TagsOpener(held)
        return lw.writers_from_configs([c], env=self.NONE, opener=op)[0][0], op

    def test_PROVEN_TO_CATCH_the_default_writers_end_with_both_towers_then_the_nas(self):
        cfgs = lw.load_writer_configs(env=self.NONE)
        self.assertEqual([c["name"] for c in cfgs][-3:], ["tower-left", "tower-right", "sovereign-ollama"])
        self.assertTrue(all(c["fallback"] for c in cfgs[-3:]), "Claude stays first; the house writes when it does not")
        self.assertEqual(cfgs[0]["kind"], "cli-local")
        self.assertEqual(cfgs[-3]["urls"][:2], [self.LAN, self.LEFT],
                         "the LAN first, with no third party in the path; then the road the voice and research lanes walk")
        self.assertEqual({c["kind"] for c in cfgs[-3:]}, {"ollama"}, "the kind the census and the database already publish")
        self.assertEqual(lw.load_writer_configs(env=dict(self.NONE, LESSON_TOWERS="0"))[-1]["name"], "sovereign-ollama")
        self.assertFalse([c for c in lw.load_writer_configs(env=dict(self.NONE, LESSON_TOWERS="0")) if c.get("urls")])
        ws, problems = lw.writers_from_configs(cfgs, env=self.NONE)
        self.assertEqual([w.family for w in ws][-3:], ["ollama"] * 3)
        self.assertTrue(all(lw.is_tower(w) for w in ws[-3:]))
        self.assertEqual(problems, [])

    def test_PROVEN_TO_CATCH_a_tower_is_asked_what_it_holds_and_no_model_is_assumed(self):
        held = [{"name": "nomic-embed-text:latest", "size": 9}, {"name": "big-coder:14b", "size": 99},
                {"name": "general:8b", "size": 5}, {"name": "general:14b", "size": 9}]
        w, op = self.tower({self.LEFT: held})
        ok, why = w.probe()
        self.assertTrue(ok, why)
        self.assertIn("general:14b", why, "the largest general model, never the embedding or the code model")
        w.transmit("p", 5)
        base, sent = op.chats[-1]
        self.assertEqual((base, sent["model"], sent["keep_alive"]), (self.LEFT, "general:14b", 0),
                         "the card is released when the reply ends (DR-0012)")
        self.assertGreaterEqual(sent["options"]["num_ctx"], 16384)
        w2, _ = self.tower({self.LEFT: held}, env={"LESSON_TOWER_MODELS": "general:8b"})
        self.assertIn("general:8b", w2.probe()[1], "the NAS may name its own preference")

    def test_PROVEN_TO_CATCH_the_second_address_is_tried_when_the_first_is_dark(self):
        w, op = self.tower({self.LEFT2: [{"name": "general:14b", "size": 9}]})
        ok, why = w.probe()
        self.assertTrue(ok, why)
        self.assertEqual(op.asked, [self.LAN, self.LEFT, self.LEFT2], "every road is tried, in order, on every build")
        self.assertIn(self.LEFT2, why)

    def test_PROVEN_TO_CATCH_a_dark_tower_is_skipped_with_its_reason(self):
        w, op = self.tower({})
        ok, why = w.probe()
        self.assertFalse(ok)
        self.assertIn("did not answer", why)
        op.held[self.LEFT] = [{"name": "general:14b", "size": 9}]
        self.assertTrue(w.probe()[0], "a tower that comes back is used again with no hand: every build asks afresh")
        w2, _ = self.tower({self.LEFT: [{"name": "nomic-embed-text", "size": 1}]})
        self.assertIn("holds no model that can write a lesson", w2.probe()[1])

    def test_PROVEN_TO_CATCH_the_cause_is_one_word_and_the_sentence_stays_home(self):
        """DR-1823: the census said three house writers were set up and not
        answering, and the reason could only be read on the NAS."""
        w, _ = self.tower({})
        ok, why = w.probe()
        self.assertEqual(lw.probe_cause(ok, why), "unreachable", why)
        self.assertEqual(lw.probe_cause(True, "tower-left at http://x holds m"), "answering")
        self.assertEqual(lw.probe_cause(False, lw.NOT_CONFIGURED + "no address set for this tower"), "not-set-up")
        self.assertEqual(lw.probe_cause(False, "tower-left is writing another lesson"), "busy")
        self.assertEqual(lw.probe_cause(False, "probe raised: boom"), "probe-crashed")
        self.assertEqual(lw.probe_cause(False, "ollama at http://127.0.0.1:11434 does not hold the configured model"), "no-model")
        self.assertEqual(lw.probe_cause(False, "something nobody wrote a word for"), "other")
        for text, word in (("<urlopen error [Errno 111] Connection refused>", "refused"),
                           ("<urlopen error timed out>", "timed-out"),
                           ("<urlopen error [Errno 113] No route to host>", "unreachable"),
                           ("<urlopen error [Errno -2] Name or service not known>", "name-not-found"),
                           ("HTTP Error 502: Bad Gateway", "no-answer")):
            self.assertEqual(lw.probe_cause(False, "http://192.168.1.75:11434 did not answer: " + text), word, text)
        # Several addresses: the one that came closest to answering speaks.
        mixed = ("http://192.168.1.75:11434 did not answer: timed out; "
                 "http://100.69.19.13:11434 did not answer: [Errno 111] Connection refused; "
                 "http://name:11434 did not answer: [Errno -2] Name or service not known")
        self.assertEqual(lw.probe_cause(False, mixed), "refused")
        self.assertEqual(lw.probe_cause(False, mixed + "; http://x holds no model that can write a lesson"), "no-model")
        held, _ = self.tower({}, hold_file=__file__)
        self.assertEqual(lw.probe_cause(*held.probe()), "stream-hold")
        # Every word the function can return is on the published list.
        with open(lw.__file__, encoding="utf-8") as fh:
            src = fh.read()
        body = src[src.index("def _address_cause"):src.index("def seat_of")]
        self.assertEqual(set(re.findall(r'return "([a-z-]+)"', body)) - set(lw.PROBE_CAUSES), set())
        self.assertEqual(set(lw._ADDRESS_ORDER) - set(lw.PROBE_CAUSES), set())

    def test_PROVEN_TO_CATCH_readiness_names_the_seat_and_the_cause_of_each_house_writer(self):
        ws, _ = lw.writers_from_configs(lw.load_writer_configs(env=self.NONE), env=self.NONE, opener=TagsOpener({}))
        for w in ws:
            if isinstance(w, lw.OllamaTower):
                w.cfg["lock_dir"] = tempfile.mkdtemp()
        _, status = lb.readiness(env=self.NONE, writers=ws, token_file="/nonexistent")
        house = [(e.get("seat"), e["cause"]) for e in status["writers"] if e.get("seat")]
        self.assertEqual(house, [("tower-left", "unreachable"), ("tower-right", "unreachable"), ("house-model", "unreachable")])
        self.assertTrue(all("cause" in e for e in status["writers"]))
        self.assertTrue(all(e["cause"] in lw.PROBE_CAUSES for e in status["writers"]))
        self.assertFalse([e for e in status["writers"] if e["kind"] != "ollama" and e.get("seat")],
                         "a vendor writer has no seat in the house")
        self.assertEqual(lw.SEATS, ("tower-left", "tower-right", "house-model"))

    def test_PROVEN_TO_CATCH_both_towers_write_and_both_give_way_to_a_stream(self):
        # DR-2653, over DR-2632: the livestream's tower is not thrown away. It writes, and a stream comes first.
        sys.path.insert(0, os.path.dirname(os.path.dirname(lw.STREAMING_HOLD_FILE)))
        import live_eye
        for which, url in ((0, self.LEFT), (1, self.RIGHT)):
            w, op = self.tower({url: [{"name": "general:14b", "size": 9}]}, which=which)
            self.assertTrue(w.probe()[0], "no stream: it writes")
            asked = len(op.asked)

            def streaming(req, timeout=0):
                raise live_eye.LiveSession("transient: a stream is going out to the community: our work gives way (DR-0012)")

            w.opener = streaming
            with self.assertRaises(OSError) as got:
                w.transmit("p", 5)
            self.assertIn("transient: ", str(got.exception))
            ok, why = w.probe()
            self.assertFalse(ok)
            self.assertEqual(lw.probe_cause(ok, why), "stream-hold")
            self.assertEqual(len(op.asked), asked)

    def test_PROVEN_TO_CATCH_a_tower_is_reached_only_through_the_live_eye(self):
        self.assertEqual(lw.OllamaTower({"name": "tower-right", "url": self.RIGHT}).opener.__module__, "live_eye")

    def test_PROVEN_TO_CATCH_no_road_asks_a_held_card(self):
        # DR-2633: the redo road called ask_part with nobody asking about the hold.
        import lesson_people
        hold = os.path.join(tempfile.mkdtemp(), "STREAMING_HOLD")
        w, op = self.tower({self.LEFT: [{"name": "general:14b", "size": 9}]}, hold_file=hold)
        self.assertTrue(w.probe()[0])
        open(hold, "w").close()
        before = len(op.asked)
        for road in (lambda: lesson_people.ask_with(w)("s", "p", False, 10, 5), lambda: w.transmit("p", 5)):
            with self.assertRaises(RuntimeError):
                road()
        self.assertEqual(len(op.asked), before, "the card is not asked")

    def test_PROVEN_TO_CATCH_a_calendar_nobody_looked_at_is_a_no(self):
        self.assertIn("calendar", lw.hold_says(lw.STREAMING_HOLD_FILE))

    def test_PROVEN_TO_CATCH_a_live_stream_owns_the_cards(self):
        hold = os.path.join(tempfile.mkdtemp(), "STREAMING_HOLD")
        with open(hold, "w", encoding="utf-8") as f:
            f.write("streaming")
        w, op = self.tower({self.LEFT: [{"name": "general:14b", "size": 9}]}, hold_file=hold)
        ok, why = w.probe()
        self.assertFalse(ok)
        self.assertIn("streaming hold", why)
        self.assertEqual(op.asked, [], "the tower is not even asked")
        os.remove(hold)
        self.assertTrue(w.probe()[0])

    def test_PROVEN_TO_CATCH_the_house_is_asked_one_at_a_time_and_stops_at_the_first_draft(self):
        left = ScriptedWriter("tower-left", make_lesson(), family="ollama", reachable=False)
        right = ScriptedWriter("tower-right", make_lesson(), family="ollama")
        nas = sovereign(make_lesson())
        left.fallback = right.fallback = True
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, FakeGit(), [LapsedWriter("cli-local", make_lesson(), primary=True), left, right, nas])
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "tower-right"),
                         "one house draft ships; it is not parked as several versions to review")
        self.assertEqual(rep["fell_through_to"], ["tower-left", "tower-right"])
        self.assertEqual(nas.received, [], "the NAS's slow model is asked only when no tower wrote")
        self.assertEqual(len(right.received), 1)

    def test_PROVEN_TO_CATCH_one_lesson_at_a_time_on_a_card_and_the_other_tower_takes_the_next(self):
        held = [{"name": "general:14b", "size": 9}]
        locks = tempfile.mkdtemp()
        left, _ = self.tower({self.LEFT: held}, lock_dir=locks)
        other, _ = self.tower({self.LEFT: held}, lock_dir=locks)   # another build, the same tower
        fh = other._take(0)
        self.assertTrue(fh)
        ok, why = left.probe()
        self.assertEqual((ok, left.busy), (False, True))
        self.assertIn("is writing another lesson", why)
        left.patient, left.cfg["wait_seconds"] = True, 0
        self.assertTrue(left.probe()[0], "a patient build is not turned away at the door")
        with self.assertRaisesRegex(RuntimeError, "^transient: tower-left is still writing another lesson"):
            left.transmit("p", 5)
        other._give(fh)
        left.patient = False
        self.assertTrue(left.probe()[0])
        self.assertEqual(left.transmit("p", 5)[0], "{}")

    def test_PROVEN_TO_CATCH_when_every_tower_is_busy_the_build_waits_before_it_asks_the_nas(self):
        class Busy(ScriptedWriter, lw.OllamaTower):
            """A tower that is busy until asked patiently."""

            def probe(self):
                self.busy = not self.patient
                return (True, "ok") if self.patient else (False, "tower is writing another lesson")

        left = Busy("tower-left", make_lesson(), family="ollama")
        nas = sovereign(make_lesson())
        _, tried = lw.house_ladder([left, nas], "p", 5)
        self.assertEqual([t["writer"] for t in tried], ["tower-left", "tower-left"])
        self.assertEqual(len(left.received), 1)
        self.assertEqual(nas.received, [], "the slow NAS model is not asked while a tower can still take the turn")
        self.assertFalse(left.patient)

    def test_PROVEN_TO_CATCH_house_first_asks_the_left_tower_before_anything_else(self):
        left = ScriptedWriter("tower-left", make_lesson(), family="ollama")
        right = ScriptedWriter("tower-right", make_lesson(), family="ollama")
        claude = ScriptedWriter("cli-local", make_lesson(), primary=True)
        left.fallback = right.fallback = True
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building", "writer-mode:house-first"])])
        _, rep = build(db, FakeGit(), [claude, left, right, sovereign(make_lesson())])
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "tower-left"))
        self.assertEqual((right.received, claude.received), ([], []))


class TheRowSaysWhereItCrashed(unittest.TestCase):
    def test_PROVEN_TO_CATCH_a_crash_writes_its_trace_head_into_the_row_and_never_its_words(self):
        class CrashingGit(FakeGit):
            def fetch(self):
                raise RuntimeError("git -C repo exit 1: Darrell said private words")
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        _, rep = build(db, CrashingGit(), [ScriptedWriter("claude", make_lesson(), primary=True)], mode="primary")
        self.assertEqual(rep["outcome"], "failed")
        trace = [t for t in db.rows["r1"]["tags"] if t.startswith("build-trace:")]
        self.assertEqual(len(trace), 1)
        self.assertRegex(trace[0], r"^build-trace:RuntimeError at test_lesson_builder\.py:\d+ in fetch \(attempt 1\)$")
        self.assertNotIn("private", trace[0], "the trace carries names only, never the message")


class JustTheTeaching(unittest.TestCase):
    """Darrell 2026-11-30 (DR-1710), refined the same evening: the rule is
    about OUR PIPELINE only; a short source mention or one-sentence note is
    fine; multi-paragraph process passages and timestamp clutter go; all the
    background on the speakers and people stays."""

    def test_PROVEN_TO_CATCH_one_note_passes_a_process_passage_and_clutter_do_not(self):
        note = "Darrell spoke this teaching, and Whisper wrote it on our own machines. Yahweh keeps Israel."
        self.assertTrue(gates.process_gate({"lesson": note})["passed"], "one short note is fine")
        passage = note + " The research pass then fetched the article. The link said more."
        r = gates.process_gate({"lesson": passage})
        self.assertFalse(r["passed"])
        self.assertIn("one short note is enough", r["problems"][0])
        for clutter in ("At 12:04 he turns to the Psalm.", "[14:22] the teacher pauses.",
                        "Recording id 7a79db92 holds it.", "He spoke for 01:02:33 without notes."):
            self.assertFalse(gates.process_gate({"lesson": clutter})["passed"], clutter)
        for teaching in ("The scribes transcribed the law by hand.", "Mark 2:17 is the physician's word.",
                         'He reads "' + v("John", 3, 16) + '" (John 3:16) aloud.',
                         "Bishop Gwin pastored in Detroit for forty years and was raised by a sharecropper.",
                         "On page 212 of his book he names the cost."):
            self.assertTrue(gates.process_gate({"lesson": teaching})["passed"], teaching)

    def test_PROVEN_TO_CATCH_the_editor_keeps_the_note_and_cuts_the_passage(self):
        draft = {"lesson_intro": ("Darrell spoke this, and Whisper wrote it down. Yahweh keeps Israel. "
                                  "The research pass fetched the article. He never sleeps [14:22]."),
                 "slug": "whisper-14-22", "dr_summary": "Transcribed by Whisper; the research pass fetched it."}
        out, notes = gates.edit_draft(draft, CORPUS)
        self.assertEqual(out["lesson_intro"],
                         "Darrell spoke this, and Whisper wrote it down. Yahweh keeps Israel. He never sleeps.")
        self.assertEqual(out["slug"], draft["slug"], "metadata is the record, never edited")
        self.assertEqual(out["dr_summary"], draft["dr_summary"])
        kinds = [n["kind"] for n in notes]
        self.assertIn("process-cut", kinds)
        self.assertIn("timestamp-lifted", kinds)
        self.assertTrue(gates.process_gate({"lesson": out["lesson_intro"]})["passed"])
        # a sentence holding a quotation is never cut; the gate names it instead
        keep = ('Whisper wrote this. The research pass fetched "' + v("John", 11, 35) + '" (John 11:35).')
        self.assertEqual(gates.edit_draft({"lesson": keep}, CORPUS)[0]["lesson"], keep)
        self.assertFalse(gates.process_gate({"lesson": keep})["passed"])

    def test_PROVEN_TO_CATCH_the_standard_allows_one_note_and_keeps_the_people(self):
        rows = [row("r1", TEACHING, ["lesson", "voice-transcript", "whisper:large"])]
        prompt = lw.build_prompt(TEACHING, rows, lb.OWNER_IDS, [])
        self.assertIn("ONE short sentence at most", prompt)
        self.assertIn("keep all the background on the speakers", prompt)
        self.assertIn("Never a\n  timestamp", prompt)
        self.assertNotIn("Say what was not\n  verified", prompt)
        self.assertNotIn("say so in the provenance", prompt)
        self.assertIn("never the transcription mechanics", prompt)

    @unittest.skipIf(shutil.which("node") is None, "node not on this machine")
    def test_PROVEN_TO_CATCH_the_repo_process_language_gate_runs_in_the_builder(self):
        # L205, a real published lesson that passes every repo gate, so the
        # verdict can move on processLanguage alone.
        script = ("import('{}/app/src/lib/living-lessons-class.js').then(m => process.stdout.write("
                  "JSON.stringify(m.LIVING_LESSONS_MODULES.find(x => x.id.startsWith('ll205-')))))").format(REPO)
        module = json.loads(subprocess.run(["node", "--import", "./scripts/register-json-imports.mjs", "-e", script],
                                           cwd=REPO, capture_output=True, check=True).stdout)
        clean = gates.node_band_gates(module, repo=REPO)
        self.assertTrue(clean["passed"], clean)
        self.assertTrue(clean["processLanguage"]["passed"])
        module["bigIdea"] += " The video could not be fetched from the cloud, so we did not read the full article."
        dirty = gates.node_band_gates(module, repo=REPO)
        self.assertFalse(dirty["processLanguage"]["passed"])
        self.assertFalse(dirty["passed"], "the errand alone turns the verdict")

    def test_PROVEN_TO_CATCH_a_process_word_fails_the_whole_version(self):
        clean = make_lesson()
        module = lb.lesson_module(clean, 1)
        self.assertTrue(gates.gate_version(clean, module, CORPUS, lw.schema_problems)["passed"])
        module["inApp"] += " Whisper wrote it at 12:04."
        g = gates.gate_version(clean, module, CORPUS, lw.schema_problems)
        self.assertFalse(g["process"]["passed"])
        self.assertFalse(g["passed"])

class LessonPrayer(unittest.TestCase):
    """Every lesson ends in prayer, in Jesus' Name (Darrell 2026-12-07)."""

    def test_the_writer_is_asked_for_this_lessons_prayer(self):
        with open(lw.__file__, encoding="utf-8") as f:
            src = f.read()
        self.assertIn('"prayer":', src)
        self.assertIn("In Jesus' Name, Amen.", src)

    def test_a_written_prayer_is_carried_last_in_the_module(self):
        obj = make_lesson()
        obj["prayer"] = "Father Yahweh, thank You for this lesson.\n  Help us to keep it. In Jesus' Name, Amen."
        m = lb.lesson_module(obj, 196)
        self.assertEqual(list(m)[-1], "prayer")
        self.assertEqual(m["prayer"], "Father Yahweh, thank You for this lesson. Help us to keep it. In Jesus' Name, Amen.")

    def test_a_prayer_without_its_close_is_given_it(self):
        obj = make_lesson()
        obj["prayer"] = "Father Yahweh, keep us in The Way"
        self.assertEqual(lb.lesson_prayer(obj), "Father Yahweh, keep us in The Way. " + lb.PRAYER_CLOSE)
        obj["prayer"] = "Father Yahweh, keep us. In the Name of Jesus. Amen."
        self.assertEqual(lb.lesson_prayer(obj), "Father Yahweh, keep us. In the Name of Jesus. Amen.")

    def test_proven_to_catch_a_quotation_is_never_carried_past_the_verse_gates(self):
        obj = make_lesson()
        for quoted in ('Father Yahweh, You said "ask and it shall be given." In Jesus\' Name, Amen.',
                       "Father Yahweh, You said “ask.” In Jesus’ Name, Amen."):
            obj["prayer"] = quoted
            self.assertEqual(lb.lesson_prayer(obj), "")
            self.assertNotIn("prayer", lb.lesson_module(obj, 196))

    def test_no_prayer_is_no_key_and_never_a_refusal(self):
        for missing in (None, "", "   ", 7):
            obj = make_lesson()
            if missing is not None:
                obj["prayer"] = missing
            self.assertNotIn("prayer", lb.lesson_module(obj, 196))
        self.assertEqual(lw.schema_problems(make_lesson()), lw.schema_problems(dict(make_lesson(), prayer="Father Yahweh, keep us.")))


# =============================================================================
# the code that failed it (the 2026-12-03 re-review, built)
# =============================================================================
# A row's failure tags carried no builder code, so "the gate changed, so try
# once more" could not reach a row that failed under the old code, and the
# workaround was a blanket MAX_ATTEMPTS raise -- twice (DR-1641, DR-1676), each
# measured as extending the queue without clearing it. The bound is the sha
# itself: once the row fails under the current code it carries that code, so it
# is never offered for this reason again until the code changes again.
OLD_CODE = "0123456789abcdef"


def spent(code=None, n=lb.MAX_ATTEMPTS, requeue=None):
    """A row's tags: n counted failures, optionally stamped with a code."""
    tags = ["lesson"]
    if requeue:
        tags.append("build:requeued@" + requeue)
    for i in range(n):
        tags.append(f"build:failed@2026-12-07T{i:02d}:00:00Z")
    if code:
        tags.append("build-code:" + code)
    return tags


class FinishedLessonsLeaveTheLine(unittest.TestCase):
    """DR-2343: a note whose lesson is on main is marked built, whoever wrote it."""
    A, B, C = ("{0}{0}{0}{0}{0}{0}{0}{0}-0000-4000-8000-000000000000".format(x) for x in "abc")

    def git(self):
        files = {lb.PER_FILE + "ll700-a-lesson.js": "// from app row {}\nexport const ADDED = '2026-12-20';".format(self.A),
                 "scripts/pm22-fill.mjs": "// row {}\nconst ID = 'pm22-draw-it-out';\nconst ADDED = '2026-12-08';".format(self.B)}
        g = lb.Git.__new__(lb.Git)
        g.g = lambda *a, **k: "\n".join("refs/remotes/origin/main:" + f for f, t in files.items() if any(x in t for x in a))
        g.show = lambda ref, path: files[path]
        g.fetch = lambda: None
        return g

    def test_the_lesson_names_its_note(self):
        self.assertEqual(self.git().shipped_rows([self.A, self.B, self.C, "x; rm"]),
                         {self.A: ("ll700-a-lesson", "2026-12-20"), self.B: ("pm22-draw-it-out", "2026-12-08")})

    def test_marked_once_spaced_and_one_still_waiting_is_left_alone(self):
        db, now = FakeDb([row(self.A, "x"), row(self.C, "y")]), [1000.0]
        db.lesson_is_built = lambda rid, lesson, day: db.add_tags(rid, ["lesson-captured", "lesson-id:" + lesson]) or True
        s = lb.Service(db, data_dir=tempfile.mkdtemp(), clock=lambda: now[0], log=lambda *a: None)
        self.assertEqual(s.mark_shipped(git=self.git()), [self.A])
        self.assertEqual([r["id"] for r in db.pending()], [self.C])
        self.assertEqual(s.mark_shipped(git=self.git()), [])  # spaced
        del db.lesson_is_built
        self.assertEqual(s.mark_shipped(git=self.git(), force=True), [])

    def test_a_build_that_finishes_after_it_was_marked_ships_nothing(self):
        db, git = FakeDb([row("r1", TEACHING)]), FakeGit(forbid=True)
        db.row_tags = lambda rid: ["lesson", "lesson-captured"]
        w = ScriptedWriter("claude", json.dumps(make_lesson()), primary=True)
        rep = lb.Build(db.pending(), db, git, [w], CORPUS, data_dir=tempfile.mkdtemp(), build_id="late", today="2026-12-24").run()
        self.assertEqual((rep["outcome"], git.pushed), ("duplicate", []))


class TheRootListenerWorksTheCloneAsItsOwner(unittest.TestCase):
    """DR-2579: the listener runs as root, the clone belongs to the build user, and git
    refuses a repository another user owns. Measured on the NAS 2026-12-31: "fatal:
    detected dubious ownership", so mark_shipped found nothing, ever. The listener now
    drops to the owner for git, as a build does; it never trusts the clone as root (DR-2581)."""

    def setUp(self):
        self.d = tempfile.mkdtemp()
        self.clone = os.path.join(self.d, "repo")
        run = lambda *a: subprocess.run(["git", *a], check=True, capture_output=True)
        run("init", "-q", "-b", "main", self.clone)
        run("-C", self.clone, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", "x")
        run("-C", self.clone, "update-ref", "refs/remotes/origin/main", "HEAD")
        self.wt = os.path.join(self.d, "worktrees", "b1")
        run("-C", self.clone, "worktree", "add", "-q", "-b", "b1", self.wt, "HEAD")
        # As the NAS sees it: no system or global config. A CI runner trusts every
        # folder in its own config ("safe.directory=*"), which hid the refusal.
        self.forced = {"GIT_TEST_ASSUME_DIFFERENT_OWNER": "1", "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull}
        self.prior = {k: os.environ.get(k) for k in self.forced}
        os.environ.update(self.forced)

    def tearDown(self):
        for k, v in self.prior.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v

    def test_proven_to_catch_bare_git_is_refused_as_on_the_nas(self):
        r = subprocess.run(["git", "-C", self.clone, "rev-parse", "HEAD"], capture_output=True, text=True, check=False)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("dubious ownership", r.stderr)

    def test_root_over_a_clone_someone_else_owns_works_it_as_the_owner(self):
        calls = []
        g = lb.Git(self.d)
        g.owner_name = lambda: "dpoe"
        with unittest.mock.patch.object(lb, "_run", lambda argv, **k: calls.append(argv) or ""):
            g.fetch()
            g.g("rev-parse", "HEAD", cwd=self.wt)
        self.assertTrue(calls)
        for argv in calls:
            self.assertEqual(argv[:7], ["sudo", "-n", "-u", "dpoe", "-H", "--", "/usr/bin/env"])
            self.assertIn("git", argv)
        self.assertNotIn("safe.directory", " ".join(" ".join(a) for a in calls), "never trust as root")

    def test_proven_to_catch_without_the_drop_the_listener_reads_nothing(self):
        """The NAS's own failure, with real git: worked as-is by a foreign process, the read fails."""
        g = lb.Git(self.d)
        g.owner_name = lambda: None
        with self.assertRaises(RuntimeError) as e:
            g.g("rev-parse", "refs/remotes/origin/main")
        self.assertIn("dubious ownership", str(e.exception))

    def test_who_drops_and_to_whom(self):
        g = lb.Git(self.d)
        self.assertIsNone(g.owner_name(euid=1026, owner_uid=1026), "a build already runs as the owner")
        self.assertIsNone(g.owner_name(euid=0, owner_uid=0), "root's own clone is root's")
        self.assertTrue(g.owner_name(euid=0, owner_uid=987654))  # a name, or #uid when unknown
        self.assertEqual(g.owner_name(euid=0, owner_uid=987654), "#987654")

    def test_git_values_ride_across_the_sudo_reset_and_nothing_else_changes(self):
        g = lb.Git(self.d)
        g.owner_name = lambda: "dpoe"
        argv = g.as_owner(["git", "push"], {"GIT_ASKPASS": "/x", "HOME": "/root", "GIT_TERMINAL_PROMPT": "0"})
        self.assertEqual(argv[7:], ["GIT_ASKPASS=/x", "GIT_TERMINAL_PROMPT=0", "git", "push"])
        g.owner_name = lambda: None
        self.assertEqual(g.as_owner(["git", "push"], {"GIT_ASKPASS": "/x"}), ["git", "push"])


class NewsRingsABacklogDoesNot(unittest.TestCase):
    """DR-2579 with DR-2343: a lesson live over two days is marked without a phone message."""

    def test_old_is_held_new_rings(self):
        held, logs = [], []
        db = FakeDb([])
        db.quiet_published = held.append
        day = 86400
        s = lb.Service(db, data_dir=tempfile.mkdtemp(), clock=lambda: 20 * 365 * day, log=logs.append)
        today = datetime.datetime.fromtimestamp(20 * 365 * day, tz=datetime.timezone.utc).date()
        found = {"old": ("ll1-a", (today - datetime.timedelta(days=5)).isoformat()),
                 "new": ("ll2-b", today.isoformat())}
        self.assertEqual(s.quiet_old(["old", "new"], found), ["old"])
        self.assertEqual(held, ["old"])

    def test_a_database_without_the_hold_still_marks(self):
        s = lb.Service(FakeDb([]), data_dir=tempfile.mkdtemp(), log=lambda *a: None)
        self.assertEqual(s.quiet_old(["x"], {"x": ("ll1-a", "2026-01-01")}), [])


class TheCodeThatFailedIt(unittest.TestCase):
    def test_the_sha_is_the_one_install_sh_restarts_on(self):
        """install.sh:49 hashes these nine files, in this order, first 16."""
        here = os.path.dirname(os.path.abspath(lb.__file__))
        want = subprocess.run(
            "cat lesson_builder.py lesson_writer.py lesson_gates.py lesson_staged.py lesson_staged_mend.py lesson_king.py lesson_people.py lesson_redo.py lesson_reality.py ../nas-research/research_sources.py | sha256sum | cut -c1-16",
            shell=True, cwd=here, capture_output=True, text=True, check=True).stdout.strip()
        self.assertRegex(want, r"^[0-9a-f]{16}$")
        self.assertEqual(lb.code_sha(), want)

    def test_an_unreadable_tree_stamps_nothing_rather_than_guessing(self):
        """Unknown is not a value (DR-0076 section 8): a made-up sha would claim
        the gate had changed when nothing had."""
        self.assertIsNone(lb.code_sha(src_dir=tempfile.mkdtemp()))
        self.assertIsNone(lb.code_sha(src_dir="/nonexistent"))
        self.assertIsNone(lb.code_tag(sha=""))

    def test_a_failure_carries_the_code_that_failed_it(self):
        self.assertEqual(lb.code_tag(sha=OLD_CODE), "build-code:" + OLD_CODE)
        self.assertEqual(lb.codes_failed_under(spent(OLD_CODE)), {OLD_CODE})

    def test_a_requeue_forgets_the_codes_it_retired(self):
        """Same window as failed_attempts: a requeue buys a fresh budget, so it
        must also forget which codes failed the row, or the row would be judged
        on history the house retired."""
        tags = spent(OLD_CODE) + ["build:requeued@2026-12-07T05:00:00Z"]
        self.assertEqual(lb.codes_failed_under(tags), set())

    def test_the_gate_changed_so_the_row_is_offered_once_more(self):
        tags = spent(OLD_CODE)
        self.assertTrue(lb.gate_changed_since_every_failure(tags, now_sha="ffffffffffffffff"))
        self.assertEqual(lb.eligibility(row("r", TEACHING, tags, OWNER))[0], True)

    def test_it_is_offered_once_and_not_again_under_the_same_code(self):
        """The bound needs no counter: the row now carries the current code."""
        cur = "ffffffffffffffff"
        self.assertFalse(lb.gate_changed_since_every_failure(spent(cur), now_sha=cur))

    def test_a_row_that_failed_under_both_is_not_offered(self):
        cur = "ffffffffffffffff"
        tags = spent(OLD_CODE) + ["build-code:" + cur]
        self.assertFalse(lb.gate_changed_since_every_failure(tags, now_sha=cur))

    def test_each_code_change_is_one_trigger_and_bounds_itself(self):
        """DR-1829: no ceiling. Twelve failures under an old code are offered to
        a new one; once the new code has failed it too, the row waits again."""
        tags = spent(OLD_CODE, n=12)
        self.assertTrue(lb.gate_changed_since_every_failure(tags, now_sha="ffffffffffffffff"))
        tags = tags + ["build:failed@2026-12-08T01:00:00Z", "build-code:ffffffffffffffff"]
        self.assertFalse(lb.gate_changed_since_every_failure(tags, now_sha="ffffffffffffffff"),
                         "PROVEN TO CATCH: a failure under THIS code never re-offers itself")

    def test_an_unreadable_current_code_never_releases_a_row(self):
        """Patched, not passed: now_sha=None is the "compute it" default, so the
        only honest way to test an unreadable tree is to make the read fail --
        which is what the box would actually do."""
        with unittest.mock.patch.object(lb, "code_sha", return_value=None):
            self.assertFalse(lb.gate_changed_since_every_failure(spent(OLD_CODE)))
            self.assertIsNone(lb.code_tag())
            self.assertFalse(lb.eligibility(row("r", TEACHING, spent(OLD_CODE), OWNER))[0])

    def test_the_rows_that_failed_before_stamping_are_offered_once(self):
        """DR-1829 (Darrell 2026-12-08: "Why should we need a counter that isn't
        continuously clearing the road?!"). The rows waiting since 2026-12-07
        failed before stamping existed; every failure path stamps now, so their
        code is a different one by construction. Offered once; the try stamps
        them; the next offer waits for a real change. The stampede this case
        once guarded against is the model's limit, which now pauses the house."""
        unstamped = spent(code=None)
        self.assertEqual(lb.codes_failed_under(unstamped), set())
        self.assertTrue(lb.gate_changed_since_every_failure(unstamped, now_sha="ffffffffffffffff"))
        self.assertEqual(lb.eligibility(row("r", TEACHING, unstamped, OWNER)), (True, "eligible"))
        tried = unstamped + ["build:failed@2026-12-08T02:00:00Z", lb.code_tag()]
        ok, why = lb.eligibility(row("r", TEACHING, tried, OWNER))
        self.assertFalse(ok, "PROVEN TO CATCH: once tried under this code, it waits for the next change")
        self.assertIn("builder's code changes", why)

    def test_PROVEN_TO_CATCH_the_old_behaviour_left_the_row_parked(self):
        """Before this, a spent row was parked whatever the code had done. With
        the stamp removed from the row the lane closes again -- that is the break
        this mechanism exists to fix, and it is what the row above measures."""
        changed = spent(OLD_CODE)
        self.assertTrue(lb.eligibility(row("r", TEACHING, changed, OWNER))[0])
        here = changed + [lb.code_tag()]
        self.assertFalse(lb.eligibility(row("r", TEACHING, here, OWNER))[0],
                         "failed under the running code too: it waits for the next change")



class OneLimitPausesTheHouse(unittest.TestCase):
    """A RATE LIMIT IS THE MACHINE'S, SO THE MACHINE WAITS (DR-1829, measured
    2026-12-08). The public census counted 120 waiting rows, every one
    build-failed at the retry ceiling, 64 of them on the weekly model limit.
    Each row waited out the limit ALONE, so one shared limit spent thirteen
    tries on every row it met. Now the first rate-limited build pauses the
    whole house until the limit resets: no build starts, no row spends a try,
    and the per-row bound (13, pinned above) now has to be met across thirteen
    limit episodes, not inside one."""

    REAL = "rate-limited: cli-local exit 1: You've hit your weekly limit - resets Nov 23"
    T0 = datetime.datetime(2026, 11, 19, 21, 2, 49, tzinfo=datetime.timezone.utc).timestamp()

    def test_the_reset_day_the_limit_names_is_read(self):
        at = lb.limit_resets_at(self.REAL, self.T0)
        self.assertEqual(datetime.datetime.fromtimestamp(at, datetime.timezone.utc).strftime("%Y-%m-%d %H:%M"), "2026-11-23 00:00")
        dec = datetime.datetime(2026, 12, 30, tzinfo=datetime.timezone.utc).timestamp()
        nxt = lb.limit_resets_at("weekly limit - resets Jan 2", dec)
        self.assertEqual(datetime.datetime.fromtimestamp(nxt, datetime.timezone.utc).strftime("%Y-%m-%d"), "2027-01-02",
                         "a reset in a month already past is next year's")
        self.assertIsNone(lb.limit_resets_at("rate-limited: HTTP 429", self.T0))

    def test_without_a_named_reset_the_pause_backs_off(self):
        self.assertEqual(lb.pause_until("rate-limited: HTTP 429", 1, self.T0), self.T0 + 1800)
        self.assertEqual(lb.pause_until("rate-limited: HTTP 429", 3, self.T0), self.T0 + 7200)
        self.assertEqual(lb.pause_until("rate-limited: HTTP 429", 40, self.T0), self.T0 + 86400, "capped at a day")

    def test_PROVEN_TO_CATCH_a_rate_limited_failure_pauses_the_house_and_a_gate_refusal_does_not(self):
        data = tempfile.mkdtemp()
        db = FakeDb([row("r1", TEACHING, ["lesson", "lesson-building"])])
        b = lb.Build(list(db.rows.values()), db, FakeGit(), [], CORPUS, data_dir=data, today="2026-11-19",
                     now=lambda: "2026-11-19T21:02:49Z")
        b.fail("no version passed every gate (1 written): verse gate: Numbers 35:11 not verbatim")
        self.assertIsNone(lb.read_model_pause(data), "the teaching's own failure is never the machine's pause")
        b.fail(self.REAL)
        p = lb.read_model_pause(data)
        self.assertEqual(datetime.datetime.fromtimestamp(p["until"], datetime.timezone.utc).strftime("%Y-%m-%d"), "2026-11-23")
        self.assertEqual(p["episodes"], 1)
        b.fail("rate-limited: HTTP 429")
        self.assertEqual(lb.read_model_pause(data)["episodes"], 2, "a second limit before any success is a longer wait")

    def test_PROVEN_TO_CATCH_while_the_house_waits_no_row_spends_a_try(self):
        data = tempfile.mkdtemp()
        db = FakeDb([row("r1", TEACHING)])
        calls = []
        now = [self.T0]
        svc = lb.Service(db, data_dir=data, ready=lambda: (True, {"state": "ready"}), kill=lambda: (False, ""),
                         spawn=lambda spec: calls.append(spec) or {"timed_out": False, "code": 0},
                         log=lambda *_: None, clock=lambda: now[0])
        lb.write_model_pause(data, self.REAL, self.T0)
        self.assertEqual(svc.consider("r1"), [])
        self.assertEqual(calls, [])
        self.assertNotIn("lesson-building", db.rows["r1"]["tags"], "nothing claimed while the house waits")
        self.assertEqual(svc.status.get("model_limited_until"), "2026-11-23T00:00:00Z")
        now[0] = lb.read_model_pause(data)["until"] + 1
        self.assertEqual(svc.consider("r1"), [["r1"]], "the limit has reset: the row is built")
        for t in svc.threads:
            t.join(5)
        self.assertEqual(len(calls), 1)
        self.assertIsNone(svc.status.get("model_limited_until"))

    def test_PROVEN_TO_CATCH_a_failure_never_re_offers_itself_only_a_wake_does(self):
        """The row's own failure rings the lesson channel (the 0243 trigger on a
        tag change). Without the wake rule that ring would rebuild it at once,
        forever. It waits for the house's next wake: the pause ending."""
        data = tempfile.mkdtemp()
        now = [self.T0]
        failed = datetime.datetime.fromtimestamp(self.T0 + 5, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        db = FakeDb([row("r1", TEACHING, ["lesson", "build:failed@" + failed, "build-reason:rate-limited: HTTP 429"])])
        calls = []
        svc = lb.Service(db, data_dir=data, ready=lambda: (True, {}), kill=lambda: (False, ""),
                         spawn=lambda spec: calls.append(spec) or {"timed_out": False, "code": 0},
                         log=lambda *_: None, clock=lambda: now[0])
        now[0] = self.T0 + 10  # after its failure, no pause on file: its own ring arrives
        self.assertEqual(svc.consider("r1"), [], "its own failure is not a wake")
        lb.write_model_pause(data, "rate-limited: HTTP 429", self.T0 + 10)
        self.assertFalse(svc.wake_if_the_wait_ended(), "the wait has not ended")
        now[0] = lb.read_model_pause(data)["until"] + 1
        self.assertTrue(svc.wake_if_the_wait_ended(), "the wait ended: that is the wake")
        self.assertFalse(svc.wake_if_the_wait_ended(), "once, not on every tick")
        self.assertEqual(svc.consider("r1"), [["r1"]])
        for t in svc.threads:
            t.join(5)
        self.assertEqual(len(calls), 1)

    def test_a_publish_that_clears_the_pause_is_a_wake(self):
        data = tempfile.mkdtemp()
        lb.write_model_pause(data, self.REAL, self.T0)
        svc = lb.Service(FakeDb([]), data_dir=data, ready=lambda: (True, {}), kill=lambda: (False, ""),
                         log=lambda *_: None, clock=lambda: self.T0 + 60)
        lb.clear_model_pause(data)
        self.assertTrue(svc.wake_if_the_wait_ended())
        self.assertEqual(svc.woke_at, self.T0 + 60)

    def test_the_listen_loop_wakes_at_the_pause_and_sweeps(self):
        import inspect
        src = inspect.getsource(lb.Service.listen_forever)
        self.assertIn("self.seconds_to_wake()", src)
        self.assertRegex(src, r"if self\.wake_if_the_wait_ended\(\):\s*\n\s*sweep\[\"now\"\] = True")

    def test_a_published_build_ends_the_pause(self):
        import inspect
        data = tempfile.mkdtemp()
        lb.write_model_pause(data, self.REAL, self.T0)
        lb.clear_model_pause(data)
        self.assertIsNone(lb.read_model_pause(data))
        src = inspect.getsource(lb.Build)
        pub = src[src.index('self.report["outcome"] = "published"'):]
        self.assertIn("clear_model_pause(self.data_dir)", pub[:2500], "the success path clears the pause")

    def test_a_torn_pause_file_never_stops_the_house(self):
        data = tempfile.mkdtemp()
        with open(os.path.join(data, lb.MODEL_PAUSE_FILE), "w") as f:
            f.write("{not json")
        self.assertIsNone(lb.read_model_pause(data))

class TheBuilderNumbersPastEveryLesson(unittest.TestCase):
    """DR-1908. Measured 2026-12-15: the first tower lesson to pass every gate was
    numbered L307 while the shelf stood at L401, and its record had no usage line."""

    def repo(self):
        import subprocess

        d = tempfile.mkdtemp()
        clone = os.path.join(d, "repo")
        os.makedirs(os.path.join(clone, lb.PER_FILE))
        os.makedirs(os.path.join(clone, "docs/decisions"))
        with open(os.path.join(clone, lb.LIVING), "w") as f:
            f.write("export const M = [{ id: 'll306-the-last-in-the-one-file' }];\n")
        with open(os.path.join(clone, lb.PER_FILE, "ll401-they-did-work-wilily.js"), "w") as f:
            f.write("export const ORDER = 401;\n")
        with open(os.path.join(clone, "docs/decisions/DR-1861-x.md"), "w") as f:
            f.write("x\n")
        with open(os.path.join(clone, lb.INDEX), "w") as f:
            f.write("| DR-1861 |\n")
        for argv in (
            ["init", "-q"],
            ["add", "-A"],
            ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "x"],
            ["update-ref", "refs/remotes/origin/main", "HEAD"],
        ):
            subprocess.run(["git", "-C", clone, *argv], check=True, capture_output=True)
        return d

    def test_PROVEN_TO_CATCH_the_next_number_is_past_the_lessons_kept_one_to_a_file(self):
        self.assertEqual(lb.Git(self.repo()).max_numbers(), (401, 1861))
        self.assertEqual(lb.max_per_file("app/src/lib/living-lessons/ll307-a.js\napp/src/lib/living-lessons/ll99-b.js"), 307)
        self.assertEqual(lb.max_per_file("app/src/lib/living-lessons/README.md\n"), 0)

    def test_PROVEN_TO_CATCH_the_lessons_record_has_its_usage_line_where_the_script_would_put_it(self):
        # The slots scripts/ai-usage-ledger.mjs placementIndex gives (read from it 2026-12-15).
        for entry_id, at538, at3000, at12 in (
            ("lesson-ll402-nas-ee9ef6e9", 294, 2050, 12),
            ("x-1744", 349, 2066, 12),
            ("x-1745", 493, 783, 12),
            ("a", 280, 189, 12),
        ):
            self.assertEqual(
                (lb.ledger_slot(entry_id, 538), lb.ledger_slot(entry_id, 3000), lb.ledger_slot(entry_id, 12)),
                (at538, at3000, at12),
            )
        with open(os.path.join(REPO, lb.LEDGER), encoding="utf-8", newline="") as f:
            before = f.read()
        self.assertEqual(json.dumps(json.loads(before), indent=2, ensure_ascii=False) + "\n", before)
        version = {
            "writer": "tower-left",
            "family": "ollama",
            "elapsed_ms": 1278182,
            "usage": {"staged": {"input_tokens": 114652, "output_tokens": 28098}},
        }
        rows = [{"id": "7a79db92-f370-4a7a-830b-24e77caa4ace"}]
        after = json.loads(lb.ledger_with(before, 9999, 402, "A Title", version, rows, "2026-12-15", "ee9ef6e9-1542"))
        n = len(json.loads(before)["entries"])
        (line,) = [e for e in after["entries"] if e["drs"] == ["DR-9999"]]
        self.assertEqual(len(after["entries"]), n + 1)
        self.assertLessEqual(after["entries"].index(line), n - 40)
        self.assertEqual(
            (line["model"], line["tokens"], line["wallClockHours"], line["estimateWithoutAiHours"]),
            ("local", {"in": 114652, "out": 28098}, 0.36, 8),
        )
        self.assertIn("7a79db92", line["task"])
        # A vendor's lesson says so; a build with no clock still gets a positive figure.
        vendor = json.loads(lb.ledger_with(before, 9998, 403, "T", {"writer": "gemini", "family": "gemini"}, rows, "2026-12-15", "b"))
        (line,) = [e for e in vendor["entries"] if e["drs"] == ["DR-9998"]]
        self.assertEqual((line["model"], line["tokens"], line["wallClockHours"]), ("unrecorded", None, 0.01))

    def test_PROVEN_TO_CATCH_the_lessons_index_row_fits_the_ratchet(self):
        title = "Revisiting Historical Narratives: Challenging Preconceived Notions of Medieval Europe"
        fname = lb.dr_filename(1917, "-".join(["revisiting", "historical", "narratives"] * 6))
        row = lb.index_row(1917, fname, 406, title, "A long summary of the lesson in many words. " * 20)
        self.assertLessEqual(len(row), 700)
        self.assertGreater(len(row), 640)
        self.assertTrue(row.endswith("| accepted | B | Living Lessons | WORD-FIRST, VERIFICATION-DOCTRINE |"))
        kept = row.split("(DR-0669). ")[1].split(" | accepted")[0]
        self.assertTrue(("A long summary of the lesson in many words. " * 20).startswith(kept + " "))  # whole words
        short = lb.index_row(1917, "DR-1917-x.md", 406, "A Title", "One line.")
        self.assertIn("(DR-0669). One line. | accepted", short)


if __name__ == "__main__":
    unittest.main()


# DR-1979: the run of show the builder writes, the same hour scripts/lib/run-of-show.mjs
# lays out (app/src/__tests__/a-builder-lesson-has-its-run-of-show.test.js pins the
# same expected string, so the two cannot drift apart unseen).
RUN_OF_SHOW_EXPECTED = (
    "Sixty minutes. 0-10: read Psalms 23:1 and John 10:11 aloud. 10-23: The Lord Is My Shepherd. "
    "23-37: The Good Shepherd Gives His Life. 37-50: Goodness and Mercy. 50-60: the talking points, then the quiz."
)


def test_run_of_show_lays_out_the_hour_from_the_lesson():
    obj = {"anchor": {"ref": "Psalms 23:1; John 10:11"},
           "movements": [{"title": "THE LORD IS MY SHEPHERD"}, {"title": "The Good Shepherd Gives His Life"},
                         {"title": "Goodness and Mercy."}]}
    assert lb.run_of_show(obj) == RUN_OF_SHOW_EXPECTED


def test_run_of_show_rides_in_the_committed_module_proven_to_catch():
    m = lb.lesson_module(make_lesson(), 196)
    assert m["facilitator"]["howToRun"] == (
        "Sixty minutes. 0-10: read Psalms 121:4, Proverbs 20:10 and 1 Thessalonians 5:21 aloud. "
        "10-23: The Keeper. 23-37: The Scale. 37-50: The Proof. 50-60: the talking points, then the quiz.")
    # proven-to-catch: a lesson with no movements still gets an hour, never an empty string
    assert "10-50: the lesson, read and talked through section by section." in lb.run_of_show(dict(make_lesson(), movements=[]))
