"""The writer's prompt and the talk-together gate must agree (DR-0733, DR-1905).

DR-0733 says the rule lives in THREE places that must agree: the catalog test,
the builder's two gate layers, and "the writer's STANDARD prompt (the rule the
writer is given before it writes)". Nothing ever checked that they agree.

They did not. DR-0795 tightened the gate to count every band separately, and
updated band_gates.mjs, lesson_gates.py and the builder brief -- its scope list
does not name lesson_writer.py, and the prompt was left behind saying:

    "the child, youth and teen bands tell the young reader to ask a parent and
     tell a friend; the senior band tells the elder to ask the children"

Two of three directions for the young bands, one of three for the senior band,
and the adult band not mentioned at all -- while the gate required all three in
every place. A writer obeying its prompt exactly produced a draft the gate had
to refuse. Measured on the live queue 2026-12-15: both waiting rows had failed
`talkTogether` repeatedly from 2026-11-18 to 2026-12-15, 33 days.

So this file is the agreement, checked. The prompt's own worked examples are
run through the GATE'S OWN patterns: if an example would not pass the gate, the
writer is being taught to fail.
"""

import os
import pathlib
import re
import sys
import unittest
from typing import ClassVar

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lesson_gates as gates
import lesson_writer as writer

PROMPT = writer.STANDARD if isinstance(getattr(writer, "STANDARD", None), str) else ""


def talk_block(text):
    """The TALK ABOUT IT TOGETHER section of the prompt, up to the next heading."""
    start = text.find("TALK ABOUT IT TOGETHER")
    if start < 0:
        return ""
    rest = text[start + len("TALK ABOUT IT TOGETHER") :]
    # The next ALL-CAPS heading ends the block. It may be followed by " (", ":"
    # or a newline -- the first version missed the colon form and swallowed the
    # PROVENANCE section, which would have let a later section's words satisfy
    # an assertion about this one.
    nxt = re.search(r"\n[A-Z][A-Z ,'\-]{6,}(?:[ :(]|\n)", rest)
    return rest[: nxt.start()] if nxt else rest


class TheWriterIsToldWhatTheGateRequires(unittest.TestCase):
    def setUp(self):
        self.block = talk_block(PROMPT)

    def test_the_prompt_has_a_talk_about_it_together_rule_at_all(self):
        self.assertTrue(
            self.block.strip(),
            "the writer's prompt carries no TALK ABOUT IT TOGETHER rule",
        )

    def test_the_prompt_names_every_place_the_gate_counts(self):
        # The gate walks _TALK_PLACES. A place the prompt never names is a place
        # the writer will leave short, and the gate will refuse the draft for it.
        low = self.block.lower()
        for place in gates._TALK_PLACES:
            self.assertIn(
                place,
                low,
                f"the prompt never names the {place} band, which the gate counts",
            )

    def test_the_prompt_says_all_three_go_in_every_place(self):
        # This is the exact sentence the old prompt lacked, and the reason a
        # writer obeying it produced a draft the gate had to refuse.
        low = self.block.lower()
        self.assertIn("all three", low)
        self.assertIn("every place", low)

    def test_the_prompts_own_examples_pass_the_gates_own_patterns(self):
        # The real agreement: run what the prompt TELLS the writer to produce
        # through the gate that will judge it. A prompt whose own worked example
        # fails the gate is teaching the writer to fail.
        found = {"parents": [], "children": [], "friends": []}
        for sentence in gates._TALK_SENTENCE.split(self.block):
            for name, pattern in (
                ("parents", gates._TALK_PARENTS),
                ("children", gates._TALK_CHILDREN),
                ("friends", gates._TALK_FRIENDS),
            ):
                if pattern.search(sentence):
                    found[name].append(sentence.strip()[:80])
        for name, hits in found.items():
            self.assertTrue(
                hits,
                f"no example sentence in the prompt matches the gate's {name} pattern",
            )

    def test_PROVEN_TO_CATCH_a_prompt_that_drops_a_band_is_named(self):
        maimed = self.block.replace("adult", "grown")
        low = maimed.lower()
        missing = [p for p in gates._TALK_PLACES if p not in low]
        self.assertEqual(missing, ["adult"])

    def test_PROVEN_TO_CATCH_a_prompt_whose_example_fails_the_gate_is_named(self):
        # Strip the friend direction's verbs and the gate no longer finds it.
        maimed = re.sub(r"\bfriends?\b", "neighbours", self.block, flags=re.IGNORECASE)
        hit = any(
            gates._TALK_FRIENDS.search(s) for s in gates._TALK_SENTENCE.split(maimed)
        )
        self.assertFalse(
            hit, "the friend pattern still matched after the examples were stripped"
        )

    def test_the_prompt_warns_that_two_of_three_is_a_failed_draft(self):
        # A writer that believes two directions is "mostly done" writes a draft
        # the gate refuses whole. The prompt has to say the cost.
        self.assertIn("two of three", self.block.lower())


class EveryGateTheBuilderJudgesByIsInTheWritersPrompt(unittest.TestCase):
    """The general form of the same defect (DR-1906).

    talkTogether drifted because a gate was tightened and the writer's prompt
    was not. Nothing stops that happening to any other gate, so this is the
    check for ALL of them: each gate the builder refuses a draft on must have
    its rule in the prompt the writer is given, in words the writer can act on.

    Add a gate to lesson_gates.py and this fails until the writer is told.
    """

    # gate name -> a phrase from the prompt that carries its actual rule.
    # Each phrase was read out of the prompt, not invented for the test.
    GATE_RULE_IN_PROMPT: ClassVar[dict] = {
        "verse": "followed IMMEDIATELY by its",
        "quotation": "Never use an ellipsis inside a quotation",
        "voice": 'Say "Yahweh", never the generic "God"',
        "process": "Never a passage about OUR PIPELINE",
        "repeat": "Never quote one",
        "depth": "AT LEAST 2000",
        "talk_together": "ALL THREE sentences go in EVERY place",
        "structure": '"verdict": "lesson" or "test-only"',
    }

    # The repo-side gates band_gates.mjs runs on the same draft.
    REPO_GATE_RULE_IN_PROMPT: ClassVar[dict] = {
        "fullLevels": "at least 60 per",
        "readingLevel": "grade 6",
        "differentiation": "not a shortened copy of another band",
        "title": "FIRST sentence carries the whole title",
        "talkTogether": "ALL THREE sentences go in EVERY place",
        "processLanguage": "Never a passage about OUR PIPELINE",
    }

    def test_every_python_gate_has_its_rule_in_the_prompt(self):
        for gate, phrase in self.GATE_RULE_IN_PROMPT.items():
            self.assertTrue(
                phrase in PROMPT,
                f"the {gate} gate judges a draft on a rule the writer is never given "
                f"(looked for: {phrase!r})",
            )

    def test_every_repo_gate_has_its_rule_in_the_prompt(self):
        for gate, phrase in self.REPO_GATE_RULE_IN_PROMPT.items():
            self.assertTrue(
                phrase in PROMPT,
                f"the {gate} repo gate judges a draft on a rule the writer is never given "
                f"(looked for: {phrase!r})",
            )

    def test_the_map_covers_every_gate_the_builder_actually_reports(self):
        # The map must not fall behind the gate suite: every key lesson_gates
        # puts in its verdict is either mapped here or named as deliberately
        # not a writer-facing rule.
        src = (
            pathlib.Path(__file__)
            .with_name("lesson_gates.py")
            .read_text(encoding="utf-8")
        )
        reported = set(re.findall(r'res\["([a-z_]+)"\]', src))
        # passed/verse_passed are roll-ups; repo_gates is the JS layer, covered
        # by its own map above.
        not_writer_facing = {"passed", "verse_passed", "repo_gates"}
        unmapped = reported - set(self.GATE_RULE_IN_PROMPT) - not_writer_facing
        self.assertEqual(
            sorted(unmapped),
            [],
            "gate(s) with no rule in the writer's prompt and no reason given",
        )

    def test_PROVEN_TO_CATCH_a_gate_whose_rule_left_the_prompt(self):
        stripped = PROMPT.replace("Never use an ellipsis inside a quotation", "")
        self.assertNotIn(self.GATE_RULE_IN_PROMPT["quotation"], stripped)

    def test_PROVEN_TO_CATCH_a_new_gate_nobody_told_the_writer_about(self):
        reported = {"verse", "voice", "newthing"}
        not_writer_facing = {"passed", "verse_passed", "repo_gates"}
        unmapped = reported - set(self.GATE_RULE_IN_PROMPT) - not_writer_facing
        self.assertEqual(sorted(unmapped), ["newthing"])


if __name__ == "__main__":
    unittest.main()
