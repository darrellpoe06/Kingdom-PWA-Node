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
import re
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lesson_gates as gates  # noqa: E402
import lesson_writer as writer  # noqa: E402

PROMPT = writer.STANDARD if isinstance(getattr(writer, "STANDARD", None), str) else ""


def talk_block(text):
    """The TALK ABOUT IT TOGETHER section of the prompt, up to the next heading."""
    start = text.find("TALK ABOUT IT TOGETHER")
    if start < 0:
        return ""
    rest = text[start + len("TALK ABOUT IT TOGETHER"):]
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
        self.assertTrue(self.block.strip(), "the writer's prompt carries no TALK ABOUT IT TOGETHER rule")

    def test_the_prompt_names_every_place_the_gate_counts(self):
        # The gate walks _TALK_PLACES. A place the prompt never names is a place
        # the writer will leave short, and the gate will refuse the draft for it.
        low = self.block.lower()
        for place in gates._TALK_PLACES:
            self.assertIn(place, low, "the prompt never names the {} band, which the gate counts".format(place))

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
            for name, pattern in (("parents", gates._TALK_PARENTS),
                                  ("children", gates._TALK_CHILDREN),
                                  ("friends", gates._TALK_FRIENDS)):
                if pattern.search(sentence):
                    found[name].append(sentence.strip()[:80])
        for name, hits in found.items():
            self.assertTrue(hits, "no example sentence in the prompt matches the gate's {} pattern".format(name))

    def test_PROVEN_TO_CATCH_a_prompt_that_drops_a_band_is_named(self):
        maimed = self.block.replace("adult", "grown")
        low = maimed.lower()
        missing = [p for p in gates._TALK_PLACES if p not in low]
        self.assertEqual(missing, ["adult"])

    def test_PROVEN_TO_CATCH_a_prompt_whose_example_fails_the_gate_is_named(self):
        # Strip the friend direction's verbs and the gate no longer finds it.
        maimed = re.sub(r"\bfriends?\b", "neighbours", self.block, flags=re.I)
        hit = any(gates._TALK_FRIENDS.search(s) for s in gates._TALK_SENTENCE.split(maimed))
        self.assertFalse(hit, "the friend pattern still matched after the examples were stripped")

    def test_the_prompt_warns_that_two_of_three_is_a_failed_draft(self):
        # A writer that believes two directions is "mostly done" writes a draft
        # the gate refuses whole. The prompt has to say the cost.
        self.assertIn("two of three", self.block.lower())


if __name__ == "__main__":
    unittest.main()
