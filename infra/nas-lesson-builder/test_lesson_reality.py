#!/usr/bin/env python3
"""What the record shows about what they said, and what to know before walking in (DR-2346).

No network and no model. Every refusal is proven to catch.
  python3 -m unittest test_lesson_reality -v
"""

import json
import unittest

import lesson_people as lp
import lesson_reality as real
import test_lesson_people as t

RULE = {
    "title": "Broker records",
    "url": "https://www.ecfr.gov/371",
    "by": "Federal Register",
    "kind": "record",
    "when": "2024",
    "words": "Each party to a brokered transaction has the right to review the record of the transaction kept by the broker.",
}
STUDY = {
    "title": "What carriers are told",
    "url": "https://doi.org/10/x",
    "by": "Crossref, journals",
    "kind": "study",
    "when": "2022",
    "words": "Most small carriers surveyed had never seen the record of what the shipper paid for the load.",
}
KNOWN = {
    "stands": "bears it out",
    "known": "The federal rule gives each party to a brokered load the right to review the record of it, and a journal survey found most small carriers had never seen that record.",
    "from": [
        {
            "n": 1,
            "quote": "has the right to review the record of the transaction",
        },
        {"n": 2, "quote": "small carriers surveyed had never seen the record"},
    ],
}


class Model(t.Model):
    def __init__(self, looks=None, known=KNOWN, **bad):
        super().__init__(**bad)
        self.looks, self.known = (
            looks or ["freight broker rate disclosure", "", "broker credit terms"],
            known,
        )

    def __call__(self, system, prompt, as_json, predict, timeout):
        task = prompt.split("\n", 1)[0]
        out = (
            {"look": self.looks}
            if "WHAT TO LOOK UP" in task
            else self.known
            if "WHAT THE RECORD SHOWS" in task
            else None
        )
        if out is None:
            return super().__call__(system, prompt, as_json, predict, timeout)
        self.seen.append(prompt)
        return json.dumps(out), {"input_tokens": 0}


def finder(found, gave=1, asked=None):
    def find(q, named=()):
        if asked is not None:
            asked.append((q, list(named)))
        return {
            "found": [dict(f) for f in found],
            "doors": [{"name": "Federal Register", "gave": gave}],
        }

    return find


class Looked(unittest.TestCase):
    def write(self, model, find, **kw):
        real.FIND = find
        try:
            return t.keep(model, **kw)
        finally:
            real.FIND = None

    def points(self, rec):
        return [s for p in rec["people"] for s in p["said"]]

    def test_each_point_carries_what_the_record_shows_and_the_word_is_read_over_both(
        self,
    ):
        asked, m = [], Model()
        rec, rep = self.write(m, finder([RULE, STUDY], asked=asked))
        self.assertIsNotNone(rec, rep)
        first = self.points(rec)[0]["real"]
        self.assertEqual(
            (first["stands"], first["settled"], len(first["from"])),
            ("bears it out", True, 2),
        )
        self.assertEqual(len(asked), 2, "what is only their own life is not looked up")
        self.assertNotIn("real", self.points(rec)[1])
        word = next(p for p in m.seen if "THE WORD AROUND" in p)
        self.assertIn("THE RECORD (bears it out)", word)
        self.assertIn("the Word settles it", word)
        self.assertEqual((rec["written"]["rules"], rec["written"]["looked_up"]), (2, 2))
        self.assertEqual(lp.problems(rec, t.HEARD, t.CORPUS), [])

    def test_what_we_could_not_find_is_ours_and_nothing_is_said_of_the_person(self):
        rec, _ = self.write(Model(), finder([]))
        self.assertEqual(self.points(rec)[0]["real"], {"stands": real.NOT_FOUND})
        rec["people"][0]["said"][0]["real"]["known"] = "Nobody could back her up."
        self.assertIn("says more than that", lp.problems(rec, t.HEARD, t.CORPUS)[0])

    def test_the_point_said_back_is_not_a_record_and_a_shop_is_not_a_source(self):
        point = {
            "point": "She was following a value brand Jesus and not the real one.",
            "detail": "He let her keep her sinful lifestyle without changing.",
        }
        self.assertTrue(
            real.says_again(
                "She was following a value brand Jesus rather than the real one, keeping a sinful lifestyle.",
                point,
            )
        )
        self.assertFalse(real.says_again(KNOWN["known"], point))
        self.assertFalse(real.is_record({"url": "https://www.ebay.com/itm/1"}))
        self.assertFalse(real.is_record({"url": "https://m.facebook.com/x"}))
        self.assertTrue(real.is_record(RULE))

    def test_words_that_put_a_person_down_never_stand(self):
        for bad in (
            "There is no evidence for this, and the federal rule about the record of a brokered load says something else to each party there.",
            "She merely claims it, while the federal rule gives each party to a brokered load the right to review the record of the load.",
        ):
            got, why = real.read_known(
                dict(KNOWN, known=bad), [RULE, STUDY], lp.figures_not_in, lp.plain
            )
            self.assertIsNone(got)
            self.assertIn("puts the person down", why[0])

    def test_a_quote_or_a_figure_the_source_does_not_hold_is_refused(self):
        for change, says in (
            (
                {"from": [{"n": 1, "quote": "brokers must always show the money"}]},
                "no quote",
            ),
            ({"known": KNOWN["known"] + " It covers 4,700 brokers."}, "4,700"),
        ):
            got, why = real.read_known(
                dict(KNOWN, **change), [RULE, STUDY], lp.figures_not_in, lp.plain
            )
            self.assertIsNone(got)
            self.assertIn(says, " ".join(why))

    def test_one_source_is_shown_and_not_called_settled(self):
        one = dict(KNOWN, **{"from": KNOWN["from"][:1]})
        got, why = real.read_known(one, [RULE, STUDY], lp.figures_not_in, lp.plain)
        self.assertEqual((why, got["settled"]), ([], False))
        rec, _ = self.write(Model(), finder([RULE, STUDY]))
        r = self.points(rec)[0]["real"]
        r["from"] = r["from"][:1]
        self.assertIn("fewer than two", lp.problems(rec, t.HEARD, t.CORPUS)[0])

    def test_with_every_library_shut_the_lesson_ships_and_is_due_another_look(self):
        rec, _ = self.write(Model(), finder([], gave=0))
        self.assertFalse(any("real" in s for s in self.points(rec)))
        self.assertEqual(rec["written"]["rules"], lp.RULES - 1)

    def test_a_part_that_failed_its_checks_is_left_out_not_called_not_found(self):
        rec, _ = self.write(
            Model(known=dict(KNOWN, **{"from": []})), finder([RULE, STUDY])
        )
        self.assertNotIn("real", self.points(rec)[0])

    def test_a_source_they_named_is_read_and_the_place_they_spoke_is_not_one(self):
        self.assertEqual(
            real.they_named(
                "See https://www.youtube.com/watch?v=1 and https://www.ooida.com/a. Ok"
            ),
            ["https://www.ooida.com/a"],
        )

    def test_before_you_walk_in(self):
        rec, _ = t.keep()
        b = rec["before"]
        self.assertEqual((len(b["signs"]), len(b["do"])), (2, 2))
        self.assertRegex(b["word"], r'"A prudent man.*" \(Proverbs 22:3\)')
        self.assertGreater(
            lp.quality(rec), lp.quality({k: v for k, v in rec.items() if k != "before"})
        )
        got, why = real.read_before(
            dict(t.BEFORE, signs=["Only one thing to see"], choice="Short."),
            t.HEARD,
            t.CORPUS,
            lp.figures_not_in,
            lp.plain,
        )
        self.assertIsNone(got)
        self.assertEqual(len(why), 2)
        rec, _ = t.keep(t.Model(works={"subject": ""}))
        self.assertNotIn(
            "before", rec, "a story of their own life has no trade to walk into"
        )


if __name__ == "__main__":
    unittest.main()
