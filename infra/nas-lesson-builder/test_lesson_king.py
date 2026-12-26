#!/usr/bin/env python3
"""lesson_king: His words are His, word for word, and every lesson opens with them (DR-2414)."""

import re
import unittest

import lesson_king as king
import lesson_staged as ls
import test_lesson_staged as staged

CORPUS = staged.CORPUS


class HisWords(unittest.TestCase):
    def test_every_saying_is_the_king_james_word_for_word(self):
        self.assertGreater(len(king.SAYINGS), 130)
        for on, ref, span in king.SAYINGS:
            got = ls.canon_ref(CORPUS, ref)
            self.assertIsNotNone(got, ref)
            self.assertEqual(got[0], ref)
            self.assertIn(span, got[1], ref)

    def test_none_carries_the_words_of_the_one_telling_it(self):
        for _, ref, span in king.SAYINGS:
            self.assertNotRegex(
                span,
                r"\b(Jesus|he|they) (said|saith|answered)\b|^(And|But|Then) (he|Jesus)\b",
                ref,
            )

    def test_a_subject_and_a_verse_are_each_listed_once(self):
        self.assertEqual(len({on for on, _, _ in king.SAYINGS}), len(king.SAYINGS))
        self.assertEqual(len({ref for _, ref, _ in king.SAYINGS}), len(king.SAYINGS))


class EveryLessonOpensWithHim(unittest.TestCase):
    def texts(self, obj):
        return {"lesson": obj["lesson_intro"], **obj["levels"]}

    def test_the_issue_then_the_king_at_every_age(self):
        obj, rep, _ = staged.write()
        self.assertIsNotNone(obj, rep)
        _, ref, span = king.SAYINGS[0]
        for who, text in self.texts(obj).items():
            parts = text.split("\n\n")
            self.assertTrue(parts[1].startswith(king.ISSUE), who)
            self.assertLessEqual(len(parts[1].split()), 45, who)
            self.assertTrue(parts[2].startswith(f'{king.KING} "{span}" ({ref})'), who)
        self.assertEqual(len({t.split("\n\n")[1] for t in self.texts(obj).values()}), 5)

    def test_when_he_left_no_saying_the_lesson_says_so(self):
        none = dict(staged.GOOD["king"], saying=0)
        obj, _, _ = staged.write(model=staged.Model(good={"king": none}))
        for who, text in self.texts(obj).items():
            said = text.split("\n\n")[2]
            self.assertIn(king.NO_SAYING, said, who)
            self.assertRegex(said, r'"[^"]+" \([^)]+ \d+:\d+(-\d+)?\)$', who)

    def test_a_number_he_does_not_have_is_sent_back(self):
        for bad in (len(king.SAYINGS) + 1, -1, "3", None, True):
            got, why = king.king_of(
                dict(staged.GOOD["king"], saying=bad), ls.text_problems
            )
            self.assertIsNone(got)
            self.assertIn("saying must be a number", why[0])

    def test_the_model_never_types_his_words(self):
        typed = dict(staged.GOOD["king"])
        typed["teen"] = {
            "issue": "Fear can take a whole week.",
            "plain": 'He said "fear not" to them all.',
        }
        _, why = king.king_of(typed, ls.text_problems)
        self.assertTrue(any("teen plain" in x and "double quotation" in x for x in why))

    def test_a_lesson_is_never_joined_without_it(self):
        obj, rep, _ = staged.write(bad={"king": ["x", "x"]})
        self.assertIsNone(obj)
        self.assertIn("king", rep["missing"])

    def test_the_words_match_the_check_in_the_app(self):
        with open(
            "../../app/src/__tests__/helpers/living-lesson-gate.js", encoding="utf-8"
        ) as f:
            gate = f.read()
        for name, said in (
            ("ISSUE", king.ISSUE),
            ("KING", king.KING),
            ("NO_SAYING", king.NO_SAYING),
        ):
            self.assertEqual(
                re.search(rf"export const {name} = '([^']+)'", gate).group(1), said
            )


if __name__ == "__main__":
    unittest.main()
