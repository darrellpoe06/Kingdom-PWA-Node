#!/usr/bin/env python3
"""The people a lesson came from are kept, and any group of lessons is redone from one word (DR-2341).

No network and no model. Every refusal is proven to catch.
  python3 -m unittest test_lesson_people -v
"""

import json
import os
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import lesson_builder as lb
import lesson_gates as gates
import lesson_people as lp
import lesson_reality as real
import lesson_redo as lr
import lesson_writer as lw
import test_lesson_builder as tlb

CORPUS = gates.Corpus(tlb.REPO)
real.FIND = (
    None  # nothing here goes to a library; test_lesson_reality.py proves that part
)
HEARD = (
    "My name is Rosa Delgado and I have hauled freight for 31 years. A shipper pays the broker 3,000 dollars for the load. The broker "
    "calls me and says the load pays 1,900. He never tells me what the shipper paid. The law says I can ask to see that paper, and when I "
    "ask he says sign this and wave it away. You find out who a man is when you ask to see the paper. Rosa says it again: he never tells "
    "me what the shipper paid. Now Marcus Bell, a broker for 12 years, says the margin is not theft: he carries the credit, he pays the "
    "driver in 30 days while the shipper pays him in 60, and one bad load can finish him."
)
FILED = (
    "Lesson. From research: sent for a lesson and researched first on our own machines.\n\nWORD FIRST. Open with the Word.\n\nWhat was sent:\n"
    "https://www.youtube.com/watch?v=abc\n\nTHE SOURCE (every part kept, so the subject has its context):\nTitle: How a load really pays\n"
    "Site: YouTube\nPosted by: Road Talk\nLink: https://www.youtube.com/watch?v=abc\n\nThe caption under the post:\nAsk to see the paper.\n\n"
    "What is said in it (transcribed on our own machines):\n"
    + HEARD
    + "\n\nNote: part of it was music.\n\nTHE READING\nOur machine thinks this is about trucks.\n\nResearch item: x"
)

POINTS = [
    {
        "name": "Rosa Delgado",
        "who": "a driver who has hauled freight for 31 years",
        "weight": 3,
        "words": "He never tells me what the shipper paid",
        "young": "Rosa drives a big truck. She is not told how much the store paid.",
        "point": "The driver is told only what the load pays her and never what the shipper paid the broker, so she cannot know what was kept.",
        "detail": "On one load the shipper paid 3,000 dollars and she was offered 1,900.",
    },
    {
        "name": "Rosa Delgado",
        "who": "",
        "weight": 1,
        "words": "",
        "detail": "",
        "point": "She is never told what the shipper paid the broker, only what the load pays her.",
    },
    {
        "name": "Rosa Delgado",
        "who": "",
        "weight": 2,
        "words": "I made this sentence up myself",
        "point": "The law lets a driver ask to see the paper, and brokers press her to sign that right away.",
        "detail": "",
    },
    {
        "name": "Marcus Bell",
        "who": "a broker for twelve years",
        "weight": 3,
        "words": "",
        "point": "The margin is the price of carrying the credit, because he pays the driver long before the shipper pays him.",
        "detail": "He pays in 30 days and is paid in 60, and one bad load can finish him.",
    },
]
AROUND = [
    "The Word speaks straight to a weight that is hidden from the one being paid. [[Proverbs 11:1]] A price kept secret from the worker is a scale she is not allowed to read, and Yahweh calls that what it is while still loving the man who holds it.",
    "The Word tells the one who hires to be plain before the work starts. [[Colossians 4:1]] Asking someone to sign away the right to see is the opposite of giving what is just and equal, and she is right to ask for the paper every time.",
    "The Word honors the one who carries a cost for another, and it also sets how he must carry it. [[Proverbs 16:11]] His risk is real and he may be paid for it; what he may not do is hide the measure from the one who did the hauling.",
]
WORKS = {
    "subject": "Freight brokering",
    "how": "A shipper with goods to move calls a broker. The broker names a price to the shipper, then finds a driver and names a lower price to her. The driver hauls it. The broker keeps the difference and carries the wait between paying and being paid.",
    "crooked": "Some brokers hide what the shipper paid and press the driver to sign away her right to see the paper.",
    "straight": "Show the paper, name the margin, and pay when you said you would.",
    "word": "The Word asks for one honest measure between buyer, broker and driver. [[Leviticus 19:36]] A trade can carry a fair margin in the open, and it rots when the margin is a secret.",
}

BEFORE = {
    "signs": [
        "They will not say what the shipper paid until you have already agreed.",
        "A paper asks you to give up the right to see the record.",
    ],
    "do": [
        "Ask to see the paper before you haul the load.",
        "Get the rate in writing, and walk away from a man who will not show it.",
    ],
    "choice": "You will be offered work today if you agree not to ask questions, and the bills are real. The choice is whether to take a hidden price or to ask in the open and maybe lose the load.",
    "word": "The Word settles it for the one hiring and the one hauling. [[Proverbs 22:3]] Seeing what is coming and stepping aside is wisdom, not fear, and nobody has to agree to a scale he is not allowed to read.",
    "young": "If someone hides the price, ask to see it first.",
}


class Model:
    """Answers each part by its task line; `bad` replaces the first answer of a part."""

    def __init__(self, **bad):
        self.bad, self.seen = bad, []

    def __call__(self, system, prompt, as_json, predict, timeout):
        task = prompt.split("\n", 1)[0]
        self.seen.append(prompt)
        kind = (
            "said"
            if "WHAT THE PEOPLE SAID" in task
            else "word"
            if "THE WORD AROUND" in task
            else "works"
            if "HOW IT WORKS" in task
            else "before"
            if "BEFORE YOU WALK IN" in task
            else "meets"
        )
        n = prompt.count(" said: ")
        good = {
            "said": {"points": POINTS},
            "word": {"word": AROUND[:n]},
            "works": WORKS,
            "before": BEFORE,
            "meets": {
                "meets": [
                    {
                        "n": 1,
                        "how": "goes against",
                        "why": "Rosa Delgado says the margin hides what was taken, while Ed Hall said a broker never keeps much; the paper itself would settle it.",
                    }
                ]
            },
        }[kind]
        out = self.bad.pop(kind, good) if kind in self.bad else good
        return json.dumps(out), {"input_tokens": 0}


def keep(model=None, kept=None, source=HEARD, **kw):
    return lp.write(
        model or Model(),
        "ll900-x",
        "How a load really pays",
        source,
        "- (none)",
        CORPUS,
        kept=kept,
        at="2026-12-24",
        writer="tower",
        **kw,
    )


class ThePeopleAreKept(unittest.TestCase):
    def test_both_voices_stand_with_the_word_around_each_point(self):
        rec, rep = keep()
        self.assertIsNotNone(rec, rep)
        self.assertEqual(
            [p["name"] for p in rec["people"]], ["Rosa Delgado", "Marcus Bell"]
        )
        self.assertIn("31 years", rec["people"][0]["who"])
        first = rec["people"][0]["said"][0]
        self.assertIn("3,000 dollars", first["detail"])
        self.assertEqual(first["words"], "He never tells me what the shipper paid")
        self.assertRegex(
            first["word"], r'"A false balance is abomination.*" \(Proverbs 11:1\)'
        )
        self.assertEqual(rec["works"]["subject"], "Freight brokering")
        self.assertEqual(
            (first["weight"], first["young"]),
            (3, "Rosa drives a big truck. She is not told how much the store paid."),
        )
        self.assertEqual(lp.problems(rec, HEARD, CORPUS), [])
        got, why = lp.read_said(
            {"points": [dict(POINTS[0], young="word " * 60)]}, HEARD, ()
        )
        self.assertEqual((got[0]["young"], "too long" in why[0]), ("", True))

    def test_a_thing_said_again_is_told_once(self):
        rec, _ = keep()
        self.assertEqual(sum(len(p["said"]) for p in rec["people"]), 3)
        self.assertEqual(rec["written"]["smaller_points_left_in_the_source"], 1)

    def test_words_they_did_not_say_are_not_put_in_their_mouth(self):
        rec, _ = keep()
        self.assertNotIn("words", rec["people"][0]["said"][1])

    def test_a_long_talk_keeps_the_heart_and_every_person(self):
        many = [
            {
                "name": "Rosa Delgado",
                "who": "",
                "detail": "",
                "words": "",
                "weight": 3,
                "point": "Then came {} with {} and {}".format(
                    "cdefghijklmnopqrstuv"[i] * 4,
                    "abcdefghijklmnopqrst"[i] * 5,
                    "klmnopqrstuvwxyzabcd"[i] * 6,
                ),
            }
            for i in range(18)
        ]
        one = {
            "name": "Marcus Bell",
            "who": "",
            "detail": "",
            "words": "",
            "weight": 1,
            "point": "He carries the credit while everyone else waits.",
        }
        got, left = lp.once_each(many + [one])
        self.assertEqual((len(got), left), (lp.POINTS_MAX, 7))
        self.assertIn("Marcus Bell", [p["name"] for p in got])

    def test_a_figure_or_a_name_nobody_gave_never_stands(self):
        made = [
            dict(
                POINTS[0],
                point="The broker keeps 4,500 dollars on every load and tells no one at all.",
            )
        ]
        m = Model(said={"points": made})
        rec, _ = keep(m)
        self.assertIsNotNone(rec)
        self.assertIn("4,500", m.seen[1])  # asked again, and told why
        self.assertNotIn("4,500", json.dumps(rec))
        got, _ = lp.read_said(
            {"points": [dict(POINTS[0], name="Someone Famous")]}, HEARD, ()
        )
        self.assertEqual(got[0]["name"], lp.UNNAMED)
        self.assertEqual(
            lp.figures_not_in(
                "12 years and 1,900", HEARD.replace("12 years", "twelve years")
            ),
            [],
        )

    def test_PROVEN_TO_CATCH_the_gate_refuses_what_is_not_true(self):
        rec, _ = keep()

        def broken(fn):
            r = json.loads(json.dumps(rec))
            fn(r)
            return " ".join(lp.problems(r, HEARD, CORPUS))

        said = lambda r: r["people"][0]["said"][0]
        self.assertIn(
            "not the verse",
            broken(
                lambda r: said(r).update(
                    word=said(r)["word"].replace("abomination", "a mistake")
                )
            ),
        )
        self.assertIn(
            "no verse", broken(lambda r: said(r).update(word="The Word says be nice."))
        )
        self.assertIn(
            "did not say",
            broken(lambda r: said(r).update(words="ask me about the paper")),
        )
        self.assertIn(
            "did not give",
            broken(lambda r: said(r).update(detail="It was 7,777 dollars.")),
        )
        self.assertIn(
            "does not hold", broken(lambda r: r["people"][0].update(name="Bob Stone"))
        )
        self.assertIn(
            "same point twice",
            broken(lambda r: r["people"][0]["said"].append(dict(said(r)))),
        )
        self.assertIn("no one", broken(lambda r: r.update(people=[])))

    def test_what_goes_against_an_earlier_voice_is_shown_with_both(self):
        kept = {
            "ll500-old": {
                "people": [
                    {
                        "name": "Ed Hall",
                        "said": [
                            {
                                "point": "A broker never keeps much of what the shipper paid the driver for a load.",
                                "detail": "",
                            }
                        ],
                    }
                ]
            },
            "ll501-far": {
                "people": [
                    {
                        "name": "Ann",
                        "said": [
                            {
                                "point": "Bread dough rises twice before the oven is hot.",
                                "detail": "",
                            }
                        ],
                    }
                ]
            },
        }
        rec, _ = keep(kept=kept)
        self.assertEqual(
            [(m["lesson"], m["name"], m["how"]) for m in rec["meets"]],
            [("ll500-old", "Ed Hall", "goes against")],
        )
        self.assertNotIn("meets", keep()[0])

    def test_what_he_asked_for_reaches_every_part(self):
        m = Model()
        rec, _ = keep(m, instruction="Say more about how freight pays")
        self.assertTrue(all("Say more about how freight pays" in p for p in m.seen))
        self.assertEqual(rec["written"]["asked"], "Say more about how freight pays")

    def test_nothing_heard_is_said_and_never_invented(self):
        rec, rep = keep(lambda *a: ('{"points": []}', {}))
        self.assertIsNone(rec)
        self.assertIn("nothing", rep["why"])

    def test_only_their_own_words_are_read_not_our_research(self):
        got = lr.spoken_words(FILED)
        self.assertIn("Ask to see the paper.", got)
        self.assertIn("Marcus Bell", got)
        for ours in (
            "Our machine thinks",
            "WORD FIRST",
            "part of it was music",
            "Research item",
        ):
            self.assertNotIn(ours, got)
        self.assertEqual(
            lr.spoken_words("Lesson. We need patience."), "Lesson. We need patience."
        )
        self.assertEqual(
            lr.cited([{"id": "r1", "body": FILED, "created_at": "2026-12-20T1"}]),
            [
                {
                    "title": "How a load really pays",
                    "maker": "Road Talk",
                    "link": "https://www.youtube.com/watch?v=abc",
                    "row": "r1",
                    "sent": "2026-12-20",
                }
            ],
        )

    def test_the_writer_is_told_to_hear_them(self):
        r = [
            {
                "id": "r1",
                "tags": ["lesson", "from-research"],
                "body": FILED,
                "created_by": tlb.OWNER,
            }
        ]
        rules = lw.row_rules(r, lb.OWNER_IDS)
        self.assertIn("let each of them say what they came to say", rules)
        self.assertNotIn("never the teacher", rules)


ROW = "11111111-2222-3333-4444-555555555555"
LL = "ll612-a-load"
SOV = "sov12-honest-weights"


class Repo:
    """main as a dict of files; a worktree on disk."""

    def __init__(self):
        self.main = {
            lr.LIVING_DIR
            + LL
            + ".js": f"// row {ROW}\nexport const ADDED = '2026-12-01';\nexport default {{\n  id: '{LL}',\n  title: 'The broker\\'s load',\n  lesson: 'A freight driver and a broker.',\n}};",
            lr.LIVING_DIR
            + "ll613-b.js": "export default {\n  id: 'll613-b',\n  title: \"Bread\",\n};",
            lr.SOV_DIR
            + SOV
            + ".js": "export default {\n  title: 'Weights',\n  lesson: 'trucking apps',\n};",
            "scripts/sov12-fill.mjs": "// row " + ROW.replace("1", "9"),
        }
        self.old, self.tmp, self.pushed = {}, tempfile.mkdtemp(), []

    def g(self, *a, cwd=None):
        if a[0] == "ls-tree":
            return "\n".join(
                f for f in self.main if any(f.startswith(d) for d in a[3:])
            )
        if a[0] == "grep":
            return "docs/decisions/a.md\nll613-b\n{}\n\ndocs/decisions/b.md\nll612-a-load\nll613-b\n{}\n".format(
                ROW.replace("1", "7"), ROW.replace("1", "8")
            )
        return "abc123\n" if a[0] == "rev-parse" else ""

    def show(self, ref, path):
        return (self.old if ref == "abc123" else self.main).get(path, "")

    def fetch(self):
        pass

    def worktree_add(self, branch, build):
        return os.path.join(self.tmp, build)

    def worktree_remove(self, wt):
        pass

    write = tlb.FakeGit.write

    def commit(self, wt, s, b):
        self.said = s + b

    def push(self, wt, branch):
        self.pushed.append(branch)


class RedoStore:
    def __init__(self):
        self.marks, self.opened, self.sent, self.closed = {}, [], [], 0

    def kept_rows(self, ids):
        return {x for x in ids if x == ROW}

    def redo_open(self, o, items):
        self.opened = items

    def source_rows(self, ids):
        return [
            {
                "id": ROW,
                "body": FILED,
                "tags": ["lesson", "from-research"],
                "created_by": tlb.OWNER,
                "created_at": "2026-12-20",
            }
        ]

    def redo_mark(self, i, status, **kw):
        self.marks[i] = dict(kw, status=status)

    def redo_sent(self):
        return self.sent

    def redo_close(self):
        self.closed += 1


class Tower:
    kind, family, name = "ollama", "tower", "tower-left"

    def __init__(self, model=None, up=True):
        self.ask_part, self.up, self.turns = model or Model(), up, 0

    def probe(self):
        return self.up, "ok" if self.up else "asleep"

    def in_turn(self, fn):
        self.turns += 1
        return fn()


def job(what, items, db, git, writers, **kw):
    return lr.Redo(
        {"id": "o1", "asked": "Keep them", "what": what},
        items,
        db,
        git,
        writers,
        CORPUS,
        "build1234",
        "2026-12-24",
        credit=lambda r: [],
        **kw,
    )


def item(lid=LL, tries=1, **kw):
    return dict(
        {
            "id": "i-" + lid,
            "lesson_id": lid,
            "title": "T",
            "tries": tries,
            "rows": [ROW],
            "before": None,
        },
        **kw,
    )


class LessonsRedoneFromOneWord(unittest.TestCase):
    def test_every_lesson_is_traced_or_says_it_cannot_be(self):
        db = RedoStore()
        lr.open_order(
            db,
            Repo(),
            {"id": "order-one", "scope": {"kind": "all"}},
            log=lambda *a: None,
        )
        got = {x["lesson_id"]: (x["status"], x["why"]) for x in db.opened}
        self.assertEqual(got[LL], ("waiting", None))
        self.assertEqual(got["ll613-b"], ("no-source", lr.NO_SOURCE))
        self.assertIn(SOV, got)
        self.assertEqual(db.opened[0]["lesson_id"], "ll613-b")  # newest first

    def test_a_record_about_two_lessons_lends_neither_its_rows(self):
        rows = {x["id"]: x["rows"] for x in lr.catalog(Repo())}
        self.assertEqual(rows[LL], [ROW])
        self.assertEqual(rows["ll613-b"], [ROW.replace("1", "7")])

    def test_which_lessons(self):
        cat = lr.catalog(Repo())
        ids = lambda s: {x["id"] for x in lr.chosen(cat, s)}
        self.assertEqual(ids({"kind": "about", "words": "freight broker"}), {LL})
        self.assertEqual(
            ids({"kind": "about", "words": "freight, trucking"}), {LL, SOV}
        )
        self.assertEqual(ids({"kind": "lessons", "ids": ["L612", "s12"]}), {LL, SOV})
        self.assertEqual(ids({"kind": "about", "words": ""}) | ids({}), set())

    def test_the_people_are_written_and_the_lesson_itself_is_not_touched(self):
        db, git, t = RedoStore(), Repo(), Tower()
        rep = job("people", [item()], db, git, [t]).run()
        self.assertEqual(rep["done"], [LL])
        self.assertEqual(
            db.marks["i-" + LL]["before"],
            {
                "commit": "abc123",
                "files": [lp.DIR + LL + ".json"],
                "was": {lp.DIR + LL + ".json": ""},
            },
        )
        self.assertEqual((t.turns, len(git.pushed)), (1, 1))
        rec = lp.load_kept(os.path.join(git.tmp, "build1234"))[LL]
        self.assertEqual(rec["written"]["redo"], "i-" + LL)
        self.assertEqual(rec["sources"][0]["maker"], "Road Talk")

    def test_the_next_writer_is_asked_when_the_house_is_asleep_or_wrong(self):
        db, git = RedoStore(), Repo()
        empty = Tower(lambda *a: ('{"points": []}', {}))
        rep = job("people", [item()], db, git, [Tower(up=False), empty, Tower()]).run()
        self.assertEqual(rep["done"], [LL])

    def test_three_tries_then_it_says_so_and_the_lesson_stays(self):
        for tries, status in ((1, "waiting"), (3, "not-passed")):
            db, git = RedoStore(), Repo()
            job("people", [item(tries=tries)], db, git, [Tower(up=False)]).run()
            self.assertEqual(db.marks["i-" + LL]["status"], status)
            self.assertIn("asleep", db.marks["i-" + LL]["why"])
            self.assertEqual(git.pushed, [])

    def test_out_of_time_costs_no_try(self):
        db = RedoStore()
        rep = job("people", [item()], db, Repo(), [Tower()], seconds=10).run()
        self.assertEqual(
            (rep["left"], db.marks["i-" + LL]),
            ([LL], {"status": "waiting", "untried": True}),
        )

    def test_put_back(self):
        db, git = RedoStore(), Repo()
        git.old = {lr.LIVING_DIR + LL + ".js": "the old lesson"}
        gone = lp.DIR + LL + ".json"
        wt = os.path.join(git.tmp, "build1234")
        git.write(wt, gone, "{}")
        job(
            "back",
            [
                item(
                    before={
                        "commit": "abc123",
                        "files": [lr.LIVING_DIR + LL + ".js", gone],
                    }
                )
            ],
            db,
            git,
            [],
        ).run()
        self.assertFalse(os.path.exists(os.path.join(wt, gone)))
        with open(os.path.join(wt, lr.LIVING_DIR + LL + ".js")) as f:
            self.assertEqual(f.read(), "the old lesson")

    def test_live_means_main_holds_it(self):
        db, git = RedoStore(), Repo()
        db.sent = [dict(item(), what="people", changed=1000.0)]
        self.assertEqual(lr.settle(db, git, now=2000.0), {"live": 0, "not-passed": 0})
        self.assertEqual(db.marks, {})
        lr.settle(db, git, now=1000.0 + 25 * 3600)
        self.assertEqual(db.marks["i-" + LL]["status"], "not-passed")
        git.main[lp.DIR + LL + ".json"] = '{"redo": "i-' + LL + '"}'
        lr.settle(db, git, now=1000.0 + 25 * 3600)
        self.assertEqual(db.marks["i-" + LL]["status"], "live")

    def test_a_whole_lesson_takes_its_own_build_and_a_monolith_lesson_says_why_not(
        self,
    ):
        db, asked = RedoStore(), []

        def rewrite(i, rows):
            asked.append(i["lesson_id"])
            return {
                "outcome": "published",
                "branch": "b",
                "before": {"commit": "abc123", "files": []},
            }

        job("whole", [item(), item("ll613-b")], db, Repo(), [], rewrite=rewrite).run()
        self.assertEqual(asked, [LL])
        self.assertEqual(
            (db.marks["i-" + LL]["status"], db.marks["i-ll613-b"]["status"]),
            ("sent", "waiting"),
        )
        job("whole", [item("ll9-old")], db, Repo(), [], rewrite=rewrite).run()
        self.assertIn("file of its own", db.marks["i-ll9-old"]["why"])


class EveryRoadAndEveryNewLesson(unittest.TestCase):
    def test_a_lesson_from_any_road_joins_the_line_once(self):
        db, git, queued = RedoStore(), Repo(), []
        db.queue_people = lambda *a: queued.append(a[0])
        db.redo_known = lambda: set()
        lr.catch_up(db, git, log=lambda *a: None)
        self.assertEqual(queued, [LL])  # ll613-b and sov12 have no kept words
        db.redo_known = lambda: {LL}
        self.assertEqual(lr.catch_up(db, git, log=lambda *a: None), 0)
        db.redo_known = lambda: set()
        git.main[lp.DIR + LL + ".json"] = "{}"
        self.assertEqual(lr.catch_up(db, git, log=lambda *a: None), 0)
        del git.main[lp.DIR + LL + ".json"]
        db.redo_known = lambda: None  # he stopped it
        self.assertEqual(lr.catch_up(db, git, log=lambda *a: None), 0)

    def test_a_new_lesson_is_written_on_what_we_already_heard(self):
        git = Repo()
        git.main[lp.DIR + "ll500-old.json"] = json.dumps(
            {
                "people": [
                    {
                        "name": "Ed Hall",
                        "said": [
                            {
                                "point": "A broker never keeps much of what the shipper paid the driver for a load."
                            }
                        ],
                    }
                ]
            }
        )
        kept = lr.kept_on_main(git)
        rule = lr.already_heard(HEARD, kept)
        self.assertIn("Ed Hall in lesson L500", rule)
        self.assertIn("weigh both", rule)
        self.assertEqual(
            lr.already_heard(
                "Bread rises twice in a warm kitchen before baking.", kept
            ),
            "",
        )
        r = [{"id": "r1", "tags": ["lesson"], "body": HEARD, "created_by": tlb.OWNER}]
        self.assertIn(
            "Ed Hall in lesson L500",
            lw.build_prompt(HEARD, r, lb.OWNER_IDS, [], known=rule),
        )


class LookedAtAgainByItself(unittest.TestCase):
    def rec(self, at="2026-12-01", rules=lp.RULES, meets=(), who="Ann", detail=""):
        return {
            "people": [{"name": who, "said": [{"point": "p", "detail": detail}]}],
            "meets": list(meets),
            "written": {"at": at, "rules": rules},
        }

    def test_only_with_a_reason_and_the_best_reason_first(self):
        kept = {
            "ll1-a": self.rec(),
            "ll2-b": self.rec(),
            "ll3-c": self.rec(rules=0),
            "ll4-d": self.rec(at="2026-05-01"),
            "ll5-e": self.rec(),
            "ll9-new": self.rec(
                at="2026-12-20",
                who="Rosa",
                meets=[
                    {"lesson": "ll2-b", "how": "goes against"},
                    {"lesson": "ll1-a", "how": "adds to"},
                ],
            ),
        }
        got = lr.due(kept, {}, "2026-12-24")
        self.assertEqual([x[0] for x in got], ["ll2-b", "ll1-a", "ll3-c", "ll4-d"])
        self.assertEqual(got[0][1], "Rosa in lesson L9 goes against it")
        self.assertEqual(
            [
                x[0]
                for x in lr.due(
                    kept,
                    {
                        "ll2-b": "2026-12-21",
                        "ll1-a": "2026-12-21",
                        "ll4-d": "2026-12-01",
                    },
                    "2026-12-24",
                )
            ],
            ["ll3-c"],
        )

    def test_the_better_one_stays_and_no_one_is_lost(self):
        thin, rich = self.rec(), self.rec(detail="the inside of it")
        self.assertTrue(lp.better(rich, thin))
        self.assertFalse(lp.better(thin, rich) or lp.better(thin, thin))
        self.assertFalse(
            lp.better(self.rec(who="Bob", detail="the inside of it"), thin)
        )

    def test_a_second_look_that_is_no_better_changes_nothing(self):
        db, git = RedoStore(), Repo()
        first, _ = keep()
        first["meets"] = [
            {"lesson": "ll1-a", "name": "x", "how": "adds to", "why": "y"}
        ]
        git.write(
            os.path.join(git.tmp, "build1234"), lp.DIR + LL + ".json", json.dumps(first)
        )
        job(
            "people", [item(why=lr.AGAIN + "it has been 200 days")], db, git, [Tower()]
        ).run()
        self.assertEqual((db.marks["i-" + LL]["status"], git.pushed), ("live", []))
        self.assertIn("still the better one", db.marks["i-" + LL]["why"])
        job(
            "people", [item()], db, git, [Tower()]
        ).run()  # his own word always goes through
        self.assertEqual(db.marks["i-" + LL]["status"], "sent")
        self.assertIn(lp.DIR + LL + ".json", db.marks["i-" + LL]["before"]["was"])

    def test_a_few_a_day_and_never_while_it_is_paused(self):
        git, asked = Repo(), []
        for i in range(30):
            git.main[lp.DIR + f"ll{700 + i}-x.json"] = json.dumps(self.rec(rules=0))

        class Db:
            def __init__(self):
                self.known = set()

            def redo_known(self):
                return self.known

            def redo_looked(self):
                return {}

            def redo_looked_today(self):
                return 4

            def redo_look_again(self, lid, why):
                asked.append(lid)
                return True

        db = Db()
        self.assertEqual(
            lr.look_again(db, git, "2026-12-24", log=lambda *a: None),
            lr.LOOK_AGAIN_PER_DAY - 4,
        )
        db.known = None
        self.assertEqual(lr.look_again(db, git, "2026-12-24", log=lambda *a: None), 0)


class TheRewrite(unittest.TestCase):
    def test_it_keeps_its_id_its_day_and_the_rows_as_they_are(self):
        class Git(tlb.FakeGit):
            def show(self, ref, path):
                return "// L9 (DR-1234)\nexport const ADDED = '2026-11-02';"

            def g(self, *a, cwd=None):
                return (
                    "abc\n"
                    if a[0] == "rev-parse"
                    else "app/src/__tests__/living-lessons-ll900-old.test.js\n"
                )

        git, r = Git(), tlb.row("r1", tlb.TEACHING, ["lesson", "lesson-captured"])
        old = os.path.join(
            git.tmp, "bw", "app/src/__tests__/living-lessons-ll900-old.test.js"
        )
        os.makedirs(os.path.dirname(old))
        with open(old, "w") as f:
            f.write("pins the old text")
        db = tlb.FakeDb([r])
        w = tlb.ScriptedWriter("claude", json.dumps(tlb.make_lesson()), primary=True)
        rep = lb.Rewrite(
            item("ll900-the-keeper", title="The Keeper"),
            "Say it plainer",
            [r],
            db,
            git,
            [w],
            CORPUS,
            data_dir=tempfile.mkdtemp(),
            build_id="bw",
            today="2026-12-24",
        ).run()
        self.assertEqual(rep["outcome"], "published", rep.get("why"))
        with open(
            os.path.join(git.tmp, "bw", lb.PER_FILE, "ll900-the-keeper.js"),
            encoding="utf-8",
        ) as f:
            text = f.read()
        self.assertIn("ADDED = '2026-11-02'", text)
        self.assertIn("i-ll900-the-keeper", text)
        self.assertIn("Say it plainer", w.received[0])
        self.assertFalse(os.path.exists(old))
        self.assertEqual(rep["before"]["commit"], "abc")
        self.assertIn(
            "app/src/__tests__/living-lessons-ll900-old.test.js", rep["before"]["files"]
        )
        self.assertEqual(db.rows["r1"]["tags"], ["lesson", "lesson-captured"])


class ANewLessonBringsItsPeople(unittest.TestCase):
    def build(self, who=tlb.OWNER, on=True, tags=("lesson", "from-research")):
        git, queued = tlb.FakeGit(), []
        db = tlb.FakeDb(
            [tlb.row("r1", tlb.TEACHING + " " + HEARD, list(tags), who=who)]
        )
        db.queue_people = lambda *a: queued.append(a)
        w = tlb.ScriptedWriter("claude", json.dumps(tlb.make_lesson()), primary=True)
        b = lb.Build(
            db.pending(),
            db,
            git,
            [w],
            CORPUS,
            data_dir=tempfile.mkdtemp(),
            build_id="bn",
            today="2026-12-24",
        )
        b.people_writer = lambda ws, *a, **k: (
            {"people": [{"name": "Rosa Delgado", "said": []}]},
            "",
        )
        was, lb.PEOPLE_IN_BUILD = lb.PEOPLE_IN_BUILD, on
        try:
            rep = b.run()
        finally:
            lb.PEOPLE_IN_BUILD = was
        return rep, queued, lp.load_kept(os.path.join(git.tmp, "bn"))

    def test_in_the_same_change_or_queued_and_never_a_members(self):
        rep, queued, kept = self.build()
        self.assertEqual(
            (rep["outcome"], list(kept), queued), ("published", [rep["lesson_id"]], [])
        )
        rep, queued, kept = self.build(on=False)
        self.assertEqual(
            (rep["outcome"], kept, queued[0][0]), ("published", {}, rep["lesson_id"])
        )


class TheServiceDoesOneAtATime(unittest.TestCase):
    def test_spaced_capped_and_stoppable(self):
        now, started = [1000.0], []
        fd, tok = tempfile.mkstemp()
        os.close(fd)
        was, lb.TOKEN_FILE = lb.TOKEN_FILE, tok
        try:
            killed = [False]
            s = lb.Service(
                tlb.FakeDb(),
                data_dir=tempfile.mkdtemp(),
                clock=lambda: now[0],
                kill=lambda: (killed[0], ""),
                log=lambda *a: None,
            )
            s._start = lambda fn, *a: started.append(fn)
            self.assertTrue(s.redo())
            self.assertFalse(s.redo(asked=True))  # one is running
            lb.release_row_lock(s.data_dir, "redo")
            s.active.discard("redo")
            now[0] += 60
            self.assertFalse(s.redo())  # spaced
            self.assertTrue(s.redo(asked=True))  # a word just said does not wait
            lb.release_row_lock(s.data_dir, "redo")
            s.active.discard("redo")
            now[0] += lb.REDO_SPACING
            killed[0] = True
            self.assertFalse(s.redo())
            killed[0] = False
            s.redo_starts = [now[0]] * lb.REDO_PER_DAY
            self.assertFalse(s.redo(asked=True))  # the day's cap
        finally:
            lb.TOKEN_FILE = was
        self.assertEqual(lb.job_of("redo"), ("redo", None))


if __name__ == "__main__":
    unittest.main()
