#!/usr/bin/env python3
"""
test_lesson_staged.py -- the house's model writes a lesson in parts (DR-1893).

No network and no model: a scripted model answers each part from real KJV
references, so the joined lesson meets the builder's own gates at the
STANDARD floors. Every proof below is proven-to-catch: the sound run passes,
and one bad part is caught by name.

  python3 -m unittest test_lesson_staged -v
"""

import json
import os
import re
import sys
import tempfile
import types
import unittest
from typing import ClassVar
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import lesson_gates as gates
import lesson_staged as ls
import lesson_staged_mend as mend
import lesson_writer as lw
import test_lesson_builder as tlb

lb = tlb.lb
CORPUS = tlb.CORPUS
_FLOORS = {}


def setUpModule():
    """These proofs run at the standard's own floors, not the thin fixtures'."""
    _FLOORS.update(gates.FLOORS)
    gates.FLOORS.update(tlb.STANDARD_FLOORS)


def tearDownModule():
    gates.FLOORS.update(_FLOORS)


TITLE = "The Keeper Never Sleeps — the Watch, the Scale, and the Proof"
MOVES = (
    ("The Keeper", ["Psalms 121:4", "Psalms 121:3", "Psalms 121:5"]),
    ("The Scale", ["Proverbs 20:10", "Proverbs 11:1", "Proverbs 16:11"]),
    ("The Proof", ["1 Thessalonians 5:21", "Acts 17:11", "1 John 4:1"]),
    ("The Gift", ["John 3:16", "Romans 5:8", "1 John 4:9"]),
    ("The Lamp", ["Psalms 119:105", "Psalms 119:11", "Joshua 1:8"]),
    ("The Doing", ["James 1:22", "Matthew 7:24", "Luke 11:28"]),
)
OUTLINE = {
    "verdict": "lesson",
    "placement": "living-lessons",
    "title": TITLE,
    "anchor": ["Psalm 121:4", "John 3:16"],
    "movements": [
        {
            "title": t,
            "point": "Yahweh shows this plainly in His Word. We are to walk in it.",
            "refs": r,
            "part": 1,
        }
        for t, r in MOVES
    ],
}

MOVEMENT_SENTENCE = (
    "This movement shows that Yahweh keeps every promise He has spoken to His people. "
)
BAND_SENTENCE = {
    "child": "Yahweh is good to you. ",
    "youth": "The people listened well because their teacher told them about each promise one more time. ",
    "teen": "When the pressure rises at school, a young believer can remember that Yahweh watches over every "
    "single step. ",
    "senior": "Those who have walked with Yahweh through many seasons understand that His faithfulness is "
    "established by generations of testimony, and that responsibility for teaching it rests "
    "upon every household. ",
}
# What a telling says when it is asked to carry on: in its own register, and its own words.
MORE_SENTENCE = {
    "child": "He helps you each day. ",
    "youth": "The class wrote down each promise so that they could read them again at home that night. ",
    "teen": "When a friend asks a hard question at lunch, a young believer can answer from what the Word "
    "says. ",
    "senior": "Households that rehearse the testimony of His faithfulness at their own tables discover that "
    "understanding is inherited by conversation, and that remembrance requires deliberate repetition. ",
}
BAND_TIMES = {"child": 40, "youth": 20, "teen": 13, "senior": 9}
READERS = {
    "A CHILD": "child",
    "A READER": "youth",
    "A TEEN": "teen",
    "THE SEASONED": "senior",
}


def movement(i, tags=3):
    refs = MOVES[i][1]
    return MOVEMENT_SENTENCE * 19 + " ".join(
        f"The Word says [[{r}]]." for r in refs[:tags]
    )


def band_part(band, i):
    refs = MOVES[i][1]
    return BAND_SENTENCE[band] * BAND_TIMES[band] + " ".join(
        f"He said [[{r}]]." for r in refs[:2]
    )


def talk(place):
    return (
        f"Parents, ask your children what the Keeper keeps in the {place} telling. Children, ask your mom or dad what "
        "the honest scale weighs. Tell a friend one verse from this lesson and ask what they see. We do this so "
        "we all get healthy together, until we see that Yahweh has been right."
    )


KING_TOLD = {
    "lesson": (
        "A house forgets who keeps it through the night.",
        "He asks a whole house to stop fretting and to trust the Father.",
    ),
    "child": (
        "Sometimes we feel scared at night.",
        "He says you do not need to be afraid.",
    ),
    "youth": (
        "It is easy to lie awake and worry about school.",
        "He tells His little flock that the Father is glad to give.",
    ),
    "teen": (
        "Fear about what comes next can take over a whole week.",
        "He puts the kingdom in the hands of people who feel small.",
    ),
    "senior": (
        "Long years teach many of us to carry dread as though it were wisdom.",
        "He replaces our dread with the good pleasure of the Father.",
    ),
}
GOOD = {
    "outline": OUTLINE,
    "king": {
        "saying": 1,
        **{k: {"issue": a, "plain": b} for k, (a, b) in KING_TOLD.items()},
    },
    "intro": "Darrell spoke this teaching to the family. "
    + "This lesson walks through what the Word shows about the Keeper, in order. " * 5,
    "close": "Hold fast to what the Keeper has shown, and do it this week with your whole house. "
    * 5,
    "talk": {p: talk(p) for p in ("lesson", "child", "youth", "teen", "senior")},
    "lists": {
        "benefits": ["Rest in the Keeper who never sleeps and never forgets His own."]
        * 12,
        "talkingPoints": [
            "Ask the room what it means that the Keeper of Israel neither slumbers nor sleeps this week."
        ]
        * 10,
    },
    "quiz": {
        "questions": [
            {
                "q": f"Who keeps Israel in movement {i + 1}?",
                "options": ["Yahweh", "A guard", "A king", "No one"],
                "answer": 0,
                "explain": f"The Word says [[{MOVES[i][1][0]}]].",
            }
            for i in range(6)
        ]
    },
    "short": {
        "bigIdea": "Yahweh keeps His people and never sleeps, and He calls us to weigh and to prove. "
        * 4,
        "inApp": "Read this lesson with your family this week and talk about the Keeper together. "
        * 4,
        "anchor_theme": "The Keeper watches, the scale is honest, and the proof is the Word itself. "
        * 3,
        "prayer": "Father Yahweh, thank You that You keep us and never sleep. Help us weigh every claim with one "
        "honest scale and prove all things by Your Word, as Psalms 121 shows. Teach our house to do it "
        "this week. In Jesus' Name, Amen.",
    },
    "reading": "The email explains one item and its writers treat it as the priority of the week. "
    * 7,
    "history": "He tells how the house began on a small street and grew as the people gave.",
}


def story_body(who, trade):
    """Twelve sentences, each said once: a story the join's own checks leave whole."""
    return " ".join(
        [
            f"{who} kept a small {trade} stall by the road and served every neighbour alike.",
            f"One dry season the rains failed and {who} had little left to sell.",
            f"A rich buyer offered {who} double pay to cheat the widow next door.",
            f"{who} thought about the empty shelf at home that night.",
            f"In the morning {who} sent the buyer away with nothing.",
            f"The widow heard of it and brought {who} a basket of bread.",
            f"Word went round the village that the {trade} stall could be trusted.",
            f"By the next market day people walked an hour to buy from {who}.",
            f"The rich buyer found no one willing to deal with him at all.",
            f"When the rains came back {who} had more custom than ever before.",
            f"{who} gave the first earnings of that season to the widow.",
            f"The children of the village still tell how {who} chose that day.",
        ]
    )


STORY_BODY = story_body("Maria", "rice")
OTHER_STORY_BODY = " ".join(
    [
        "Tomas mended fishing nets on a windy shore far from any town.",
        "His brother had borrowed a boat and lost it on the rocks.",
        "The owner came at dawn asking who would pay for the wreck.",
        "Tomas could have kept silent, for nobody had seen the borrowing.",
        "He stepped forward and owned the debt as his family's own.",
        "For two winters he gave every third catch toward a new hull.",
        "His hands were cracked from the cold and his table was thin.",
        "On the last payment the owner handed back half the coins.",
        "He told Tomas that an honest man was worth more than timber.",
        "The brother wept and worked beside him from that morning on.",
        "Together they built a second boat and lent it freely to the poor.",
        "Sailors on that coast still name the harbour after the two of them.",
    ]
)
for _i in range(2):
    GOOD[f"story-{_i + 1}"] = (
        f"TITLE: The Honest Scale {_i + 1}\nVERSE: [[{MOVES[_i][1][0]}]]\nSTORY: "
        + (story_body("Maria", "rice"), OTHER_STORY_BODY)[_i]
    )
for _i in range(6):
    GOOD[f"movement-{_i + 1}"] = movement(_i)
    for _b in ls.BANDS:
        GOOD[f"{_b}-{_i + 1}"] = band_part(_b, _i)


STORIES = {
    "stories": [
        mend.story_of(GOOD[f"story-{i + 1}"], lambda t: ls.canon_ref(CORPUS, t), i)[0]
        for i in range(2)
    ]
}


def part_name(prompt):
    head = prompt.split("\n", 1)[0]
    m = re.match(r"TASK: NOTES ON PART (\d+)", head)
    if m:
        return "notes-" + m.group(1)
    m = re.match(r"TASK: WRITE MOVEMENT (\d+)", head)
    if m:
        return "movement-" + m.group(1)
    m = re.match(
        r"TASK: CARRY ON RETELLING MOVEMENT (\d+) OF \d+ FOR (A CHILD|A READER|A TEEN|THE SEASONED)",
        head,
    )
    if m:
        return f"{READERS[m.group(2)]}-{m.group(1)}-more"
    m = re.match(
        r"TASK: RETELL MOVEMENT (\d+) OF \d+ FOR (A CHILD|A READER|A TEEN|THE SEASONED)",
        head,
    )
    if m:
        return f"{READERS[m.group(2)]}-{m.group(1)}"
    m = re.match(r"TASK: (CARRY ON )?STORY (\d) OF 2", head)
    if m:
        return f"story-{m.group(2)}" + ("-more" if m.group(1) else "")
    for words, name in (
        ("THE OUTLINE", "outline"),
        ("THE ISSUE AND THE KING", "king"),
        ("THE OPENING", "intro"),
        ("THE READING UNDER", "reading"),
        ("THE HOUSE'S HISTORY", "history"),
        ("THE CLOSING", "close"),
        ("TALK ABOUT IT", "talk"),
        ("THE BENEFITS", "lists"),
        ("THE QUIZ", "quiz"),
        ("FOUR SHORT FIELDS", "short"),
    ):
        if words in head:
            return name
    raise AssertionError("a prompt no part owns: " + head)


class Model:
    """A scripted model. `bad` maps a part's name to the replies it gives on
    its first tries; after those it answers soundly."""

    def __init__(self, bad=None, usage=None, good=None):
        self.bad = {k: list(v) for k, v in (bad or {}).items()}
        self.usage, self.good, self.calls = usage, dict(GOOD, **(good or {})), []

    def names(self):
        return [c[0] for c in self.calls]

    def __call__(self, system, prompt, as_json, predict, timeout):
        name = part_name(prompt)
        self.calls.append((name, system, prompt, as_json, predict))
        if self.bad.get(name):
            reply = self.bad[name].pop(0)
        elif name.endswith("-more"):
            reply = self.good.get(name) or MORE_SENTENCE[name.split("-")[0]] * 40
        elif name.startswith("notes-"):
            reply = "- Yahweh keeps Israel, Psalms 121:4\n- We weigh with one scale"
        else:
            reply = self.good[name]
        text = reply if isinstance(reply, str) else json.dumps(reply)
        usage = self.usage or {
            "input_tokens": (len(system) + len(prompt)) // 4,
            "output_tokens": len(text) // 4,
            "done_reason": "stop",
        }
        return text, dict(usage)


def write(bad=None, teaching=tlb.TEACHING, model=None, **kw):
    model = model or Model(bad)
    obj, rep = ls.write_lesson(
        model,
        teaching,
        "- This teaching is Darrell's own. Call him Darrell.",
        CORPUS,
        **kw,
    )
    return obj, rep, model


def gated(obj):
    module = lb.lesson_module(obj, 0) if not lw.schema_problems(obj) else None
    return gates.gate_version(obj, module, CORPUS, lw.schema_problems)


class TheFixturesAreSound(unittest.TestCase):
    def test_each_band_fixture_sits_in_its_own_reading_window(self):
        for b in ls.BANDS:
            lo, hi = ls.REGISTERS[b]["grade"]
            g = ls.grade(band_part(b, 0))
            self.assertTrue((lo is None or g > lo) and (hi is None or g <= hi), (b, g))
            self.assertEqual(
                ls.band_part_problems(
                    band_part(b, 0), b, movement(0), MOVES[0][1], CORPUS
                ),
                [],
                b,
            )

    def test_the_grade_is_the_repos_own_measure(self):
        """scripts/reading-level.mjs fleschKincaidGrade, on a sentence worked by hand:
        6 words, 1 sentence, 7 syllables -> 0.39*6 + 11.8*(7/6) - 15.59."""
        self.assertAlmostEqual(
            ls.grade("The Keeper is good to us."),
            0.39 * 6 + 11.8 * (7 / 6) - 15.59,
            places=6,
        )
        self.assertEqual(
            ls.grade('"quoted words do not count" (John 3:16)'), ls.grade("(John 3:16)")
        )


class TheJoin(unittest.TestCase):
    """The parts become the one object every other writer returns, and the
    builder's own gates judge it at the standard's floors."""

    def test_PROVEN_TO_CATCH_a_sound_run_meets_every_python_gate_at_the_standard_floors(
        self,
    ):
        obj, rep, model = write()
        self.assertEqual((rep["failed"], rep["missing"]), ([], []))
        self.assertEqual(lw.schema_problems(obj), [])
        g = gated(obj)
        self.assertTrue(
            g["passed"] and g["verse_passed"],
            {
                k: v
                for k, v in g.items()
                if isinstance(v, dict) and not v.get("passed", True)
            },
        )
        self.assertGreaterEqual(g["verse"]["spans"], gates.FLOORS["spans"])
        self.assertEqual(g["verse"]["spans"], g["verse"]["verbatim"])
        self.assertEqual(
            g["structure"]["counts"],
            {
                "movements": 6,
                "bands": 4,
                "quiz": 6,
                "talkingPoints": 10,
                "benefits": 12,
            },
        )
        # 40 parts for six movements, each asked once.
        self.assertEqual(len(model.calls), 1 + 6 + 1 + 1 + 1 + 1 + 24 + 5)
        self.assertEqual(len(model.calls), 40)
        self.assertEqual(rep["calls"], len(model.calls))
        # Proven to catch: the same object with one band cut short is refused by the same gates.
        thin = json.loads(json.dumps(obj))
        thin["levels"]["child"] = (
            " ".join(thin["levels"]["child"].split()[:200]) + " " + lw.CLOSING_LINE
        )
        self.assertFalse(gated(thin)["passed"])

    def test_PROVEN_TO_CATCH_scripture_is_the_corpus_words_and_the_model_typed_none(
        self,
    ):
        obj, _, model = write()
        self.assertFalse(
            [
                c
                for c in model.calls
                if '"'
                in (model.good[c[0]] if isinstance(model.good.get(c[0]), str) else "")
            ]
        )
        text = obj["movements"][0]["text"]
        self.assertIn(
            '"{}" (Psalms 121:4)'.format(CORPUS.verse_text("Psalms", 121, "4")), text
        )
        self.assertNotIn("[[", json.dumps(obj))
        # The model wrote Psalm; the reference is the corpus's own name for the book.
        self.assertEqual(obj["anchor"]["ref"], "Psalms 121:4; John 3:16")

    def test_what_code_writes_is_written_by_code(self):
        obj, _, _ = write()
        self.assertEqual(
            obj["slug"], "the-keeper-never-sleeps-the-watch-the-scale-and-the-proof"
        )
        self.assertTrue(obj["lesson_intro"].startswith(TITLE.upper() + "."))
        self.assertTrue(obj["bigIdea"].startswith(TITLE.upper() + ". "))
        for b in ls.BANDS:
            self.assertTrue(
                obj["levels"][b].startswith(
                    "The Keeper Never Sleeps: the Watch, the Scale, and the Proof."
                ),
                b,
            )
            self.assertTrue(obj["levels"][b].endswith(lw.CLOSING_LINE), b)
            self.assertIn("THE SCALE. ", obj["levels"][b])
            self.assertIn(f"({ls.BAND_TALK_VERSE[b]})", obj["levels"][b])
        self.assertTrue(obj["lesson_close"].endswith(lw.CLOSING_LINE))
        for ref in ls.TALK_VERSES:
            self.assertIn(f"({ref})", obj["lesson_close"])
        self.assertIn("in 6 movements", obj["dr_summary"])
        self.assertTrue(lb.lesson_prayer(obj).endswith("Amen."))

    def test_the_measures_the_repo_gates_take_are_reported(self):
        _, rep, _ = write()
        m = rep["measured"]
        self.assertTrue(m["grades_in_order"], m["band_grade"])
        self.assertLessEqual(m["band_grade"]["child"], 5.0)
        self.assertGreaterEqual(m["band_share"]["child"], 0.5)
        self.assertTrue(
            all(m["band_share"][b] >= 0.6 for b in ("youth", "teen", "senior")),
            m["band_share"],
        )
        self.assertLess(m["worst_overlap"], 0.5)

    def test_PROVEN_TO_CATCH_a_lesson_is_never_joined_around_a_hole(self):
        parts = {
            "outline": ls.outline_of(OUTLINE, CORPUS)[0],
            "movements": [movement(i) for i in range(6)],
            "bands": {b: [band_part(b, i) for i in range(6)] for b in ls.BANDS},
            "intro": GOOD["intro"],
            "close": GOOD["close"],
            "talk": GOOD["talk"],
            "king": GOOD["king"],
            "lists": GOOD["lists"],
            "quiz": GOOD["quiz"],
            "stories": STORIES,
            "short": GOOD["short"],
        }
        obj, missing = ls.assemble(parts, CORPUS)
        self.assertEqual((obj["verdict"], missing), ("lesson", []))
        for hole, name in (
            ({"quiz": None}, ["quiz"]),
            ({"movements": parts["movements"][:5] + [""]}, ["movement-6"]),
            (
                {"bands": dict(parts["bands"], teen=parts["bands"]["teen"][:3])},
                ["teen-4", "teen-5", "teen-6"],
            ),
            ({"outline": None}, ["outline"]),
            ({"emailed": True}, ["reading"]),
            ({"bg_message": True}, ["history"]),
        ):
            self.assertEqual(ls.assemble(dict(parts, **hole), CORPUS), (None, name))

    def test_PROVEN_TO_CATCH_the_same_verse_tag_placed_twice_in_a_part_is_refused(self):
        once = (
            "He keeps us, the Word says [[Psalm 121:4]], and He loved us [[John 3:16]]."
        )
        self.assertEqual(
            [x for x in ls.text_problems(once, corpus=CORPUS) if "more than once" in x],
            [],
        )
        twice = once + " Again it says [[Psalm 121:4]]."
        hit = [
            x for x in ls.text_problems(twice, corpus=CORPUS) if "more than once" in x
        ]
        self.assertEqual(len(hit), 1)
        self.assertIn("Psalms 121:4", hit[0])

    def test_PROVEN_TO_CATCH_a_tag_in_parentheses_loses_them_and_a_retyped_verse_goes(
        self,
    ):
        v = CORPUS.verse_text("Psalms", 121, "4")
        out = ls.render("Yahweh keeps us ([[Psalm 121:4]]). Rest in Him.", CORPUS)
        self.assertEqual(
            out, 'Yahweh keeps us "{}" (Psalms 121:4). Rest in Him.'.format(v)
        )
        twice = ls.render("[[Psalm 121:4]] {} He does not sleep.".format(v), CORPUS)
        self.assertEqual(twice.count(v), 1)
        self.assertIn('"{}" (Psalms 121:4)'.format(v), twice)
        self.assertIn("He does not sleep.", twice)

    def test_the_voices_are_read_once_and_every_later_part_is_told_them_by_name(self):
        got = "- VOICE: Benjamin Watson - host\n- VOICE: Dr. Cornel West - guest\n- VOICE: Darrell - sender\n- VOICE: benjamin watson - host"
        voices = ls.voices_of(got)
        self.assertEqual(voices, ["Benjamin Watson - host", "Dr. Cornel West - guest"])
        rule = ls.voices_rule(voices)
        self.assertIn("Benjamin Watson", rule)
        self.assertIn("never merge them", rule)
        self.assertIn('never write "the speaker" for a person named here', rule)
        none = ls.voices_rule(ls.voices_of("- VOICE: none named"))
        self.assertIn("names no speaker", none)
        self.assertIn("Never guess a name", ls.voices_prompt("- research door"))

    def test_a_tag_the_corpus_does_not_hold_takes_its_sentence_out_and_is_counted(self):
        dropped = []
        out = ls.render(
            "He keeps. The Word says [[Psalm 121:4]]. A made up one [[Hezekiah 3:16]] here. Done.",
            CORPUS,
            dropped,
        )
        self.assertEqual(
            out,
            'He keeps. The Word says "{}" (Psalms 121:4). Done.'.format(
                CORPUS.verse_text("Psalms", 121, "4")
            ),
        )
        self.assertEqual(len(dropped), 1)
        self.assertIsNone(
            ls.canon_ref(CORPUS, "John 3:16-30"), "a long range is not one reading"
        )
        self.assertIsNone(ls.canon_ref(CORPUS, "John 3:99"))

    def test_a_recorder_test_is_one_call_and_no_lesson(self):
        obj, rep, model = write(bad={"outline": [{"verdict": "test-only"}]})
        self.assertEqual(
            (obj, model.names(), rep["missing"]),
            ({"verdict": "test-only"}, ["outline"], []),
        )

    def test_PROVEN_TO_CATCH_the_house_model_cannot_end_a_long_teaching_by_its_own_verdict(
        self,
    ):
        """Measured 2026-12-15: the tower answered not-a-lesson to a 5,500-character
        teaching another writer had built a lesson from. In the builder that
        verdict marks the row captured, so the teaching would be lost."""
        long = tlb.TEACHING * 6
        self.assertGreaterEqual(len(long.split()), ls.VERDICT_WORDS)
        for verdict in ("not-a-lesson", "test-only"):
            obj, rep, model = write(
                teaching=long, bad={"outline": [{"verdict": verdict}] * 2}
            )
            self.assertEqual(
                (obj, rep["missing"], model.names()),
                (None, ["outline"], ["outline", "outline"]),
            )
            self.assertIn("one this long is a lesson", rep["parts"][0]["problems"][0])
        # Told so once, it may still write the lesson.
        obj, rep, _ = write(
            teaching=long, bad={"outline": [{"verdict": "not-a-lesson"}]}
        )
        self.assertEqual((obj["verdict"], rep["parts"][0]["attempts"]), ("lesson", 2))


class EveryPartIsChecked(unittest.TestCase):
    """One bad part, twice: it is named. Once: it is asked once more and no more."""

    BAD: ClassVar[dict] = {
        "outline": (
            dict(OUTLINE, movements=OUTLINE["movements"][:4]),
            "4 usable movement(s); at least 5",
        ),
        "movement-2": (
            "Too short. The Word says [[Proverbs 20:10]] and [[Proverbs 11:1]].",
            "of its own words; at least 200",
        ),
        "movement-3": (
            movement(2) + ' He said "prove it" to them.',
            "typed a double quotation mark",
        ),
        "movement-4": (
            movement(3).replace("[[John 3:16]]", "[[Hezekiah 3:16]]"),
            "the corpus does not hold: Hezekiah 3:16",
        ),
        "movement-5": (
            movement(4).replace("[[Psalms 119:105]]", "[[John 3:16]]"),
            "the task did not give: John 3:16",
        ),
        "child-1": (
            "Remarkably, considerable perseverance characterises individuals demonstrating faithfulness throughout "
            "extraordinarily difficult circumstances. "
            * 19
            + "He said [[Psalms 121:4]].",
            "reads at grade",
        ),
        "senior-1": (band_part("child", 0), "reads at grade"),
        "teen-2": (movement(1), "eight-word phrases with another telling"),
        "youth-3": (
            BAND_SENTENCE["youth"] * 4 + "He said [[Acts 17:11]].",
            "of its own words; at least",
        ),
        "intro": ("**The opening.**", "wrote markdown or a list"),
        "close": ("Short.", "of its own words; at least 60"),
        "talk": (
            dict(
                GOOD["talk"],
                teen="Parents, ask your children what the Keeper keeps in this lesson today. "
                "Children, ask your mom or dad what the honest scale weighs in the house this week.",
            ),
            "teen: no sentence sends the reader to friends",
        ),
        "lists": (
            dict(GOOD["lists"], benefits=GOOD["lists"]["benefits"][:11]),
            "11 benefits; the standard is 12",
        ),
        "quiz": (
            {
                "questions": [
                    dict(q, options=q["options"][:3]) for q in GOOD["quiz"]["questions"]
                ]
            },
            "question 1 is malformed",
        ),
        "short": (
            {k: v for k, v in GOOD["short"].items() if k != "prayer"},
            "prayer: missing",
        ),
    }

    def test_PROVEN_TO_CATCH_each_parts_check_names_the_bad_part_after_one_more_try(
        self,
    ):
        for name, (reply, fault) in self.BAD.items():
            with self.subTest(part=name):
                _obj, rep, model = write(bad={name: [reply, reply]})
                self.assertEqual(rep["failed"], [name])
                self.assertEqual(
                    model.names().count(name),
                    2,
                    "asked once more, and no more than that",
                )
                rec = next(r for r in rep["parts"] if r["part"] == name)
                self.assertEqual((rec["attempts"], rec["ok"]), (2, False))
                self.assertTrue(
                    any(fault in p for p in rec["problems"]), rec["problems"]
                )
                # The second asking carried the fault, so the model is told what to fix.
                second = [c[2] for c in model.calls if c[0] == name][1]
                self.assertIn("YOUR LAST REPLY FAILED THESE CHECKS", second)
                self.assertIn(fault.split(";")[0][:20], second)

    def test_PROVEN_TO_CATCH_a_part_mended_on_its_second_try_is_sound_and_says_it_took_two(
        self,
    ):
        for name, (reply, _) in self.BAD.items():
            with self.subTest(part=name):
                obj, rep, _model = write(bad={name: [reply]})
                self.assertEqual((rep["failed"], rep["missing"]), ([], []))
                self.assertEqual(
                    next(r for r in rep["parts"] if r["part"] == name)["attempts"], 2
                )
                self.assertTrue(gated(obj)["passed"])

    def test_PROVEN_TO_CATCH_a_part_that_returns_nothing_usable_stops_the_join_and_is_named(
        self,
    ):
        for name in ("quiz", "talk", "lists", "short"):
            with self.subTest(part=name):
                obj, rep, _ = write(bad={name: ["no json here", "still none"]})
                self.assertIsNone(obj)
                self.assertEqual(rep["missing"], [name])
                self.assertIn(
                    "unreadable reply",
                    next(r for r in rep["parts"] if r["part"] == name)["problems"][0],
                )
        obj, rep, model = write(
            bad={"outline": [{"verdict": "maybe"}, {"verdict": "maybe"}]}
        )
        self.assertEqual(
            (obj, rep["missing"], model.names()),
            (None, ["outline"], ["outline", "outline"]),
        )
        # Kept as written only while the join can stand on it: a talk with no senior
        # telling, or a quiz with no sound question, is a hole and not a draft.
        for name, reply in (
            ("talk", {k: v for k, v in GOOD["talk"].items() if k != "senior"}),
            (
                "quiz",
                {
                    "questions": [
                        {
                            "q": "Who?",
                            "options": ["Yahweh"],
                            "answer": 0,
                            "explain": "He does.",
                        }
                    ]
                    * 6
                },
            ),
            ("short", {"prayer": "Father Yahweh, thank You. In Jesus' Name, Amen."}),
        ):
            obj, rep, _ = write(bad={name: [reply, reply]})
            self.assertEqual(
                (obj, rep["missing"], rep["failed"]), (None, [name], []), name
            )
        # A quiz with four sound questions and two broken ones keeps the four and says so.
        mixed = {"questions": GOOD["quiz"]["questions"][:4] + [{"q": "?"}, {"q": "?"}]}
        obj, rep, _ = write(bad={"quiz": [mixed, mixed]})
        self.assertEqual((len(obj["quiz"]["questions"]), rep["failed"]), (4, ["quiz"]))
        self.assertFalse(
            gated(obj)["passed"], "and the depth gate refuses a four-question quiz"
        )
        obj, rep, _ = write(bad={"movement-2": ["", ""]})
        self.assertEqual(
            (obj, rep["missing"]),
            (None, ["movement-2", "child-2", "youth-2", "teen-2", "senior-2"]),
        )

    def test_PROVEN_TO_CATCH_a_prompt_the_window_cut_is_said_and_never_read_as_sound(
        self,
    ):
        """Measured 2026-12-15: 113,000 characters came back as 12,290 tokens read."""
        _, rep, _ = write(
            model=Model(
                usage={"input_tokens": 300, "output_tokens": 50, "done_reason": "stop"}
            )
        )
        self.assertIn("intro", rep["failed"])
        self.assertTrue(
            any("did not fit the window" in p for p in rep["parts"][0]["problems"])
        )
        _, rep, _ = write(
            model=Model(
                usage={
                    "input_tokens": 3000,
                    "output_tokens": 900,
                    "done_reason": "length",
                }
            )
        )
        self.assertTrue(
            any(
                "ran out of room at 900 tokens" in p
                for p in rep["parts"][0]["problems"]
            )
        )

    def test_PROVEN_TO_CATCH_a_report_names_parts_and_numbers_and_never_a_parts_words(
        self,
    ):
        bad = {
            n: [r, r]
            for n, (r, _) in self.BAD.items()
            if n in ("movement-3", "child-1", "talk", "close")
        }
        _, rep, _ = write(bad=bad)
        blob = json.dumps(rep)
        for words in (
            "prove it",
            "considerable perseverance",
            "honest scale",
            "Short.",
            "keeps every promise",
        ):
            self.assertNotIn(words, blob)
        self.assertEqual(
            sorted(rep["failed"]), ["child-1", "close", "movement-3", "talk"]
        )


class EveryCallFitsTheCard(unittest.TestCase):
    LONG = (
        "Bishop Gwin taught on the Keeper from Psalms 121:4 and on the honest scale from Proverbs 20:10. "
        "He told the people to prove all things, 1 Thessalonians 5:21.\n"
    ) * 400  # about 63,000 characters

    def test_PROVEN_TO_CATCH_a_long_teaching_is_read_in_parts_and_every_prompt_fits_the_window(
        self,
    ):
        self.assertGreater(len(self.LONG), 60000)
        obj, _rep, model = write(teaching=self.LONG)
        notes = [n for n in model.names() if n.startswith("notes-")]
        self.assertEqual(len(notes), 8)
        self.assertEqual(lw.schema_problems(obj), [])
        for name, system, prompt, _, predict in model.calls:
            tokens = (len(system) + len(prompt)) / ls.CHARS_PER_TOKEN + predict
            self.assertLessEqual(tokens, ls.STAGED_NUM_CTX, name)
        # The whole teaching never rides in any one call.
        self.assertLess(max(len(c[2]) for c in model.calls), 20000)
        chunks, left = ls.split_teaching(self.LONG)
        self.assertEqual(
            ("".join(chunks).replace("\n", "").replace(" ", ""), left),
            (self.LONG.replace("\n", "").replace(" ", ""), 0),
            "nothing is lost at a cut",
        )

    def test_a_teaching_past_what_the_parts_can_hold_says_how_much_was_left_out(self):
        chunks, left = ls.split_teaching("word " * 50000, size=1000, most=4)
        self.assertEqual((len(chunks), left > 0), (4, True))

    def test_the_rules_a_part_is_given_come_from_the_one_standard(self):
        s = ls.system_prompt()
        self.assertIn("never the generic", s)
        self.assertIn("Never capitalise lucifer, satan", s)
        self.assertIn("You never type a verse's words", s)
        self.assertEqual(ls.section("NO SUCH HEADING"), "")

    def test_PROVEN_TO_CATCH_a_part_is_told_who_said_it_and_to_say_it_once(self):
        s = ls.system_prompt()
        for needle in (
            "WHO SAID IT",
            "Never put a source's words on",
            "SAY IT ONCE",
            "Read a verse once",
            "PROVENANCE: ONE SHORT NOTE",
        ):
            self.assertIn(needle, s)
        # the sections come from the one standard: take the rule out of it and the part loses it too
        self.assertEqual(
            ls.section(
                "SAY IT ONCE", standard=ls.lw.STANDARD.replace("SAY IT ONCE", "X")
            ),
            "",
        )
        self.assertLess(len(s), 4000)


class TheBrakes(unittest.TestCase):
    def test_PROVEN_TO_CATCH_the_budget_stops_the_run_and_says_where(self):
        t = [0.0]

        class Slow(Model):
            def __call__(self, *a):
                t[0] += 100
                return super().__call__(*a)

        obj, rep, model = write(model=Slow(), clock=lambda: t[0], budget=450)
        self.assertIsNone(obj)
        self.assertEqual(len(model.calls), 5)
        self.assertIn("reached its budget at part movement-5", rep["stopped"])
        self.assertEqual(rep["missing"][0], "movement-5")

    def test_PROVEN_TO_CATCH_the_stream_takes_the_card_between_parts(self):
        model = Model()
        obj, rep, _ = write(
            model=model,
            held=lambda: (
                "the streaming hold is engaged" if len(model.calls) >= 3 else ""
            ),
        )
        self.assertIsNone(obj)
        self.assertEqual(
            (len(model.calls), rep["stopped"]), (3, "the streaming hold is engaged")
        )


class TheRowsOwnParts(unittest.TestCase):
    def test_PROVEN_TO_CATCH_an_emailed_teaching_shows_its_reading_under_the_light(
        self,
    ):
        obj, _rep, model = write(emailed=True)
        self.assertIn("reading", model.names())
        self.assertEqual(lw.reading_problems(obj, [{"tags": ["mail:1"]}]), [])
        plain, _, _ = write()
        self.assertTrue(lw.reading_problems(plain, [{"tags": ["mail:1"]}]))

    def test_PROVEN_TO_CATCH_bishop_gwins_message_carries_the_houses_history(self):
        obj, _, model = write(bg_message=True)
        self.assertIn("history", model.names())
        self.assertEqual(lw.history_problems(obj, [{"tags": ["bg-message"]}]), [])
        # A long message whose notes hold no history line: said so in code, no model asked.
        obj, _, model = write(bg_message=True, teaching=EveryCallFitsTheCard.LONG)
        self.assertNotIn("history", model.names())
        self.assertIn(lw.HISTORY_HEADING + ". " + ls.NO_HISTORY, obj["lesson_intro"])
        self.assertIn(
            'begin "- HISTORY: "', next(c[2] for c in model.calls if c[0] == "notes-1")
        )


class ChatOpener(tlb.TagsOpener):
    """An Ollama whose /api/chat is the scripted model."""

    def __init__(self, held, model, during=None):
        super().__init__(held)
        self.model, self.during = model, during

    def __call__(self, req, timeout=None):
        url = req if isinstance(req, str) else req.full_url
        if url.endswith("/api/chat"):
            sent = json.loads(req.data.decode("utf-8"))
            if (
                len(sent["messages"]) == 1
            ):  # the one-call way: the whole prompt, no parts
                return super().__call__(req, timeout)
            if self.during:
                self.during()
            text, usage = self.model(
                sent["messages"][0]["content"],
                sent["messages"][1]["content"],
                sent.get("format") == "json",
                sent["options"]["num_predict"],
                timeout,
            )
            self.reply = {
                "message": {"content": text},
                "prompt_eval_count": usage["input_tokens"],
                "eval_count": usage["output_tokens"],
                "done_reason": "stop",
            }
        return super().__call__(req, timeout)


class TheTowerWritesInParts(unittest.TestCase):
    NONE = types.MappingProxyType(
        {
            "LESSON_WRITERS_FILE": "/nonexistent",
            "LESSON_STREAMING_HOLD_FILE": "/nonexistent/HOLD",
        }
    )
    LEFT = "http://100.69.19.13:11434"
    HELD: ClassVar[dict] = {LEFT: [{"name": "general:14b", "size": 9}]}

    def tower(self, model=None, env=None, during=None, **cfg):
        env = dict(self.NONE, **(env or {}))
        c = dict(
            lw.tower_writers(env)[0], **dict({"lock_dir": tempfile.mkdtemp()}, **cfg)
        )
        op = ChatOpener(self.HELD, model or Model(), during)
        return lw.writers_from_configs([c], env=env, opener=op)[0][0], op

    def staged(self):
        return {"teaching": tlb.TEACHING, "rules": "- (none)", "corpus": CORPUS}

    def test_PROVEN_TO_CATCH_every_call_stays_on_the_card_and_gives_it_back(self):
        t, op = self.tower()
        (rec,), _tried = lw.staged_out(t, "the one prompt", 30, self.staged())
        self.assertTrue(rec["ok"], rec["error"])
        self.assertEqual(len(op.chats), 40)
        for _, sent in op.chats:
            self.assertEqual(
                sent["keep_alive"],
                0,
                "the card is given back when each reply ends (DR-0012)",
            )
            self.assertEqual(
                sent["options"]["num_ctx"],
                8192,
                "a wider window spills off a 12 GB card",
            )
            self.assertLessEqual(sent["options"]["num_predict"], 1300)
            self.assertFalse(sent["stream"])
        self.assertEqual(sum(1 for _, s in op.chats if s.get("format") == "json"), 6)
        self.assertEqual(lw.schema_problems(lw.extract_json(rec["text"])), [])
        self.assertEqual(
            (rec["staged"], rec["prompt_sha256"]),
            (True, lw.sha256_text("the one prompt")),
        )
        self.assertEqual(rec["usage"]["staged"]["calls"], 40)
        self.assertEqual(
            rec["usage"]["input_tokens"], rec["usage"]["staged"]["input_tokens"]
        )

    def test_PROVEN_TO_CATCH_one_lesson_holds_the_tower_from_its_first_part_to_its_last(
        self,
    ):
        locks = tempfile.mkdtemp()
        seen = []
        other, _ = self.tower(lock_dir=locks)
        t, _op = self.tower(lock_dir=locks, during=lambda: seen.append(other._take(0)))
        (rec,), _ = lw.staged_out(t, "p", 30, self.staged())
        self.assertTrue(rec["ok"], rec["error"])
        self.assertEqual(
            seen, [None] * 40, "no other build can take the card between two parts"
        )
        fh = other._take(0)
        self.assertTrue(fh, "and the lesson's end gives the tower back")
        other._give(fh)

    def test_a_tower_held_by_another_build_is_passed_over_as_before(self):
        locks = tempfile.mkdtemp()
        other, _ = self.tower(lock_dir=locks)
        t, op = self.tower(lock_dir=locks)
        fh = other._take(0)
        results, tried = lw.staged_out(t, "p", 30, self.staged())
        self.assertEqual((results, tried[0]["ok"], t.busy), ([], False, True))
        self.assertEqual(op.chats, [])
        other._give(fh)

    def test_PROVEN_TO_CATCH_a_build_that_loses_the_race_for_the_card_waits_its_turn_and_no_vendor_is_asked(
        self,
    ):
        """Three builds start together, all probe a free tower, one takes it (measured
        on the box 2026-12-15: the other two went straight to a vendor)."""
        locks = tempfile.mkdtemp()
        other, _ = self.tower(lock_dir=locks)
        t, _op = self.tower(lock_dir=locks)
        probe, held = t.probe, []

        def raced():
            answer = probe()
            if not held:
                held.append(other._take(0))  # taken between this probe and this lock
            elif held[0]:
                other._give(held[0])  # the other lesson ends while this one waits
                held[0] = None
            return answer

        t.probe = raced
        vendor = tlb.ScriptedWriter("cli-local", tlb.make_lesson(), primary=True)
        results, _ = lw.house_ladder(
            [t, vendor], "the one prompt", 30, staged=self.staged()
        )
        self.assertTrue(
            results[0]["error"].startswith("transient: tower-left is still writing")
        )
        self.assertTrue(
            results[-1]["ok"] and results[-1]["staged"], results[-1]["error"]
        )
        self.assertEqual(vendor.received, [])

    def test_PROVEN_TO_CATCH_the_parts_are_written_inside_what_the_build_has_left(self):
        t, op = self.tower(env={"LESSON_BUILD_MAX_SECONDS": "300"})
        (rec,), _ = lw.staged_out(t, "p", 30, self.staged())
        self.assertFalse(rec["ok"])
        self.assertIn("reached its budget", rec["error"])
        self.assertEqual(op.chats, [])

    def test_PROVEN_TO_CATCH_the_ladder_sends_a_tower_parts_and_every_other_writer_the_one_prompt(
        self,
    ):
        t, op = self.tower()
        results, _ = lw.house_ladder([t], "the one prompt", 30, staged=self.staged())
        self.assertTrue(results[0]["staged"] and results[0]["ok"])
        nas = tlb.sovereign(tlb.make_lesson())
        results, _ = lw.house_ladder([nas], "the one prompt", 30, staged=self.staged())
        self.assertEqual(nas.received, ["the one prompt"])
        self.assertNotIn("staged", results[0])
        # Asked for the one-call way, by the NAS or on the writer: the tower is sent the one prompt.
        for t, op in (
            self.tower(env={"LESSON_TOWER_STAGED": "0"}),
            self.tower(staged=False),
        ):
            lw.house_ladder([t], "the one prompt", 30, staged=self.staged())
            self.assertEqual(
                [s["messages"][0]["content"] for _, s in op.chats], ["the one prompt"]
            )
        # And with no staged context (a caller that has none), the same.
        t, op = self.tower()
        lw.house_ladder([t], "the one prompt", 30)
        self.assertEqual(len(op.chats), 1)

    def test_PROVEN_TO_CATCH_a_missing_part_is_the_drafts_error_by_name_and_no_text_is_returned(
        self,
    ):
        t, _ = self.tower(Model(bad={"quiz": ["nope", "nope"]}))
        (rec,), _ = lw.staged_out(t, "p", 30, self.staged())
        self.assertEqual((rec["ok"], rec["text"]), (False, ""))
        self.assertEqual(
            rec["error"],
            "staged: the lesson could not be joined; missing part(s): quiz",
        )
        self.assertEqual(rec["usage"]["staged"]["missing"], ["quiz"])

    def test_PROVEN_TO_CATCH_the_stream_hold_stops_a_lesson_between_parts(self):
        hold = os.path.join(tempfile.mkdtemp(), "STREAMING_HOLD")
        model = Model()

        def raise_the_hold():
            if len(model.calls) == 2:
                open(hold, "w").close()

        t, op = self.tower(model, hold_file=hold, during=raise_the_hold)
        (rec,), _ = lw.staged_out(t, "p", 30, self.staged())
        self.assertEqual(len(op.chats), 3)
        self.assertFalse(rec["ok"])
        self.assertTrue(
            rec["error"].startswith("transient: the streaming hold is engaged")
        )


class TheBuildShipsATowerLesson(unittest.TestCase):
    def test_PROVEN_TO_CATCH_house_first_ships_the_towers_staged_lesson_and_claude_is_never_called(
        self,
    ):
        tower, op = TheTowerWritesInParts().tower()
        tower.fallback = True
        claude = tlb.ScriptedWriter("cli-local", tlb.make_lesson(), primary=True)
        db = tlb.FakeDb(
            [
                tlb.row(
                    "r1",
                    tlb.TEACHING,
                    ["lesson", "lesson-building", "writer-mode:house-first"],
                )
            ]
        )
        _, rep = tlb.build(db, tlb.FakeGit(), [claude, tower])
        self.assertEqual(
            (rep["outcome"], rep["writer"]), ("published", "tower-left"), rep
        )
        self.assertEqual(claude.received, [])
        self.assertEqual(
            rep["staged"],
            [
                {
                    "writer": "tower-left",
                    "calls": 40,
                    "seconds": rep["staged"][0]["seconds"],
                    "failed": [],
                    "missing": [],
                    "stopped": "",
                }
            ],
        )
        self.assertIn(
            "This teaching is Darrell's own",
            op.chats[1][1]["messages"][1]["content"],
            "the row's own rules ride in the parts",
        )

    def test_PROVEN_TO_CATCH_a_staged_lesson_with_a_hole_falls_through_to_the_mender_and_says_why(
        self,
    ):
        tower, _ = TheTowerWritesInParts().tower(Model(bad={"short": ["x", "x"]}))
        tower.fallback = True
        claude = tlb.ScriptedWriter("cli-local", tlb.make_lesson(), primary=True)
        db = tlb.FakeDb(
            [
                tlb.row(
                    "r1",
                    tlb.TEACHING,
                    ["lesson", "lesson-building", "writer-mode:house-first"],
                )
            ]
        )
        saved = dict(gates.FLOORS)
        gates.FLOORS.update(_FLOORS)  # the vendor fixture is the thin one
        try:
            _, rep = tlb.build(db, tlb.FakeGit(), [claude, tower])
        finally:
            gates.FLOORS.update(saved)
        self.assertEqual((rep["outcome"], rep["writer"]), ("published", "cli-local"))
        self.assertEqual(rep["staged"][0]["missing"], ["short"])
        self.assertEqual(len(claude.received), 1)


class TheJoinSendsEveryReaderSomewhere(unittest.TestCase):
    """A direction the model leaves out is named, then added in the house's words."""

    def test_every_fixed_sentence_sends_its_own_direction(self):
        for place, lines in mend.DIRECTIONS.items():
            for gap, line in lines.items():
                alone = line.format(t="The Honest Scale")
                others = [g for g in ("parents", "children", "friends") if g != gap]
                self.assertEqual(gates._missing_directions(alone), others, (place, gap))

    def test_PROVEN_TO_CATCH_a_talk_short_of_a_direction_is_named_and_the_lesson_still_sends(
        self,
    ):
        short = dict(
            GOOD["talk"],
            lesson="Yes.",
            teen="Children, ask your mom or dad what the honest scale weighs this week. "
            "Tell a friend about the Keeper and ask what they see in it.",
        )
        obj, rep, _ = write(bad={"talk": [short, short]})
        self.assertIn("talk", rep["failed"])
        self.assertEqual(
            rep["talk_directions_added_in_code"],
            ["lesson: parents", "lesson: children", "lesson: friends", "teen: parents"],
        )
        result = gated(obj)
        self.assertTrue(result["talk_together"]["passed"], result["talk_together"])
        self.assertEqual(len(mend.send_everyone(short, "x")[1]), 4)
        self.assertEqual(mend.send_everyone(None, "x"), (None, []))
        self.assertEqual(mend.send_everyone(GOOD["talk"], "x")[1], [])


class AnExplanationTheJoinLeavesStanding(unittest.TestCase):
    """DR-1929: L408 shipped four explanations the join had cut to nothing."""

    def test_PROVEN_TO_CATCH_a_question_whose_explanation_is_cut_away_is_not_sound(
        self,
    ):
        good = {"q": "Who keeps Israel?", "options": ["a", "b", "c", "d"], "answer": 0}
        stands = dict(
            good,
            explain="Psalms 121:4 says Yahweh keeps His people and He does not sleep.",
        )
        cut = dict(good, explain="The living God keeps Israel.")
        self.assertEqual(ls.quiz_problems({"questions": [stands] * 6}, None), [])
        self.assertIn(
            "question 1 explains in words the join cuts away",
            ls.quiz_problems({"questions": [cut] + [stands] * 5}, None),
        )
        self.assertEqual(mend.TAG.sub("", mend.scrub(cut["explain"])).split(), [])


class TheQuizTestsTheWord(unittest.TestCase):
    """DR-2025: L423 marked "Brown" wrong and "Dark" right for the Lord's skin, which no verse states."""

    def test_PROVEN_TO_CATCH_a_question_with_no_verse_behind_it_is_refused(self):
        good = {"q": "Who keeps Israel?", "options": ["a", "b", "c", "d"], "answer": 0}
        word = dict(
            good,
            explain="Psalms 121:4 says Yahweh keeps His people and He does not sleep.",
        )
        tagged = dict(
            good,
            explain="Yahweh keeps His people and He does not sleep [[Psalm 121:4]].",
        )
        claim = dict(
            good,
            q="What was His skin color according to historical context?",
            explain="He is historically recognized as a man of darker skin, as the video says.",
        )
        self.assertEqual(ls.quiz_problems({"questions": [word, tagged] * 3}, None), [])
        hit = ls.quiz_problems({"questions": [claim] + [word] * 5}, None)
        self.assertEqual(len(hit), 1)
        self.assertIn("question 1 names no verse", hit[0])
        self.assertIn(
            "never two options that mean nearly the same",
            mend.quiz_prompt({"title": "t", "movements": []}, "", lambda r: ""),
        )


class CapitalsAreTheJoins(unittest.TestCase):
    """DR-1936: L410 read as ten movements because the tower shouted three phrases."""

    def test_PROVEN_TO_CATCH_a_run_of_capitals_in_the_towers_words_is_put_in_title_case(
        self,
    ):
        counts = {}
        said = mend.scrub(
            "We sang NOT ANOTHER NIGHT and ALL OF US HAVE a part. The LORD keeps us [[Psalms 121:4]].",
            counts,
        )
        self.assertEqual(
            said,
            "We sang Not Another Night and All Of Us Have a part. The LORD keeps us [[Psalms 121:4]].",
        )
        self.assertEqual(counts["runs_of_capitals_put_in_title_case"], 2)
        self.assertEqual(
            mend.unshout("YAHWEH'S FAITHFUL SERVANTS"), "Yahweh's Faithful Servants"
        )
        self.assertEqual(
            mend.unshout("Read the KJV. I AM is His name."),
            "Read the KJV. I AM is His name.",
        )
        shouting = dict(GOOD)
        shouting["movement-2"] = GOOD["movement-2"] + " NOT ANOTHER NIGHT of it."
        obj, _, _ = write(model=Model(good=shouting))
        self.assertIsNone(mend.SHOUT.search(obj["movements"][1]["text"]))


class TheAdultLessonIsHeldToTheChildsShare(unittest.TestCase):
    """DR-1930: three live builds were written whole and refused because the
    child's telling was under half the adult lesson's own words."""

    def test_PROVEN_TO_CATCH_a_long_adult_lesson_is_trimmed_until_the_child_holds_its_share(
        self,
    ):
        filler = " ".join(
            "Yahweh keeps His people in the night and in the day." for _ in range(90)
        )
        long = {
            f"movement-{i}": GOOD[f"movement-{i}"] + " " + filler for i in range(1, 7)
        }
        before, _, _ = write(model=Model(good=long))
        share = ls.measure(before)["band_share"]["child"]
        with mock.patch.object(
            mend, "ADULT_PER_CHILD", share + 0.2
        ):  # too long for its child
            obj, rep, _ = write(model=Model(good=long))
        self.assertEqual(obj["verdict"], "lesson")
        self.assertGreaterEqual(ls.measure(obj)["band_share"]["child"], share + 0.15)
        self.assertGreater(
            rep["taken_out_in_code"]["adult_sentences_cut_for_the_childs_share"], 0
        )
        self.assertTrue(
            all(len(m["text"].split()) >= ls.MOVEMENT_WORDS for m in obj["movements"])
        )
        _, plain, _ = write()
        self.assertNotIn(
            "adult_sentences_cut_for_the_childs_share",
            plain.get("taken_out_in_code", {}),
        )


class ALessonKeepsToSixMovements(unittest.TestCase):
    """DR-1924: more movements than six and the child's telling cannot be both
    half the adult lesson and under the app's 2,000 words."""

    def test_PROVEN_TO_CATCH_an_outline_of_eight_is_read_as_its_first_six(self):
        eight = dict(OUTLINE, movements=OUTLINE["movements"] + OUTLINE["movements"][:2])
        outline, problems = ls.outline_of(eight, CORPUS)
        self.assertEqual(problems, [])
        self.assertEqual(len(outline["movements"]), 6)
        self.assertEqual(ls.MOVEMENTS_MAX, 6)
        _, _, model = write()
        asked = next(c[2] for c in model.calls if c[0] == "outline")
        self.assertIn(
            '"movements": [exactly 6,', asked, "and the tower is told the number"
        )


class TheTowerWritesTheStories(unittest.TestCase):
    """DR-1922: two parables to a lesson, each written by the tower as its own part."""

    def test_PROVEN_TO_CATCH_a_short_story_is_carried_on_and_both_arrive_sound(self):
        half = " ".join(mend.SENTENCE.split(OTHER_STORY_BODY)[:6])
        short = GOOD["story-2"].replace(
            OTHER_STORY_BODY, half
        )  # about 70 words: sound, and short of what was asked
        obj, rep, model = write(
            model=Model(
                good={
                    "story-2": short,
                    "story-2-more": " ".join(mend.SENTENCE.split(OTHER_STORY_BODY)[6:]),
                }
            )
        )
        self.assertEqual(rep["missing"], [])
        self.assertEqual(
            [n for n in model.names() if n.startswith("story")],
            ["story-1", "story-2", "story-2-more"],
        )
        self.assertEqual(
            [(s["kind"], s["tone"]) for s in obj["stories"]],
            [("parable", "light"), ("parable", "solemn")],
        )
        for st in obj["stories"]:
            self.assertTrue(
                st["body"].startswith(mend.STORY_OPENING), "each says it is made up"
            )
            self.assertGreaterEqual(len(st["body"].split()), mend.STORY_PART_WORDS)
            self.assertRegex(
                st["verse"],
                r"^[A-Z1-3][A-Za-z ]+ \d+:\d+$",
                "the reference alone, as the KJV names it",
            )
        self.assertEqual(gates.stories_problems(lb.lesson_module(obj, 0)), [])

    def test_PROVEN_TO_CATCH_a_lesson_is_never_joined_without_two_sound_stories(self):
        named = GOOD["story-2"] + " Darrell came by the shop."
        obj, _, model = write(bad={"story-2": [named, named]})
        self.assertIsNone(obj)
        self.assertEqual(
            model.names().count("story-2"), 2, "asked again with the fault named"
        )
        tiny = "TITLE: The Scale\nVERSE: [[Psalms 121:4]]\nSTORY: A man had a scale."
        obj, _, _ = write(
            model=Model(good={"story-1": tiny, "story-1-more": "He kept it."})
        )
        self.assertIsNone(
            obj,
            "41 to 56 words is what the tower wrote on 2026-12-16; under the app's 60 is no story",
        )
        canon = lambda t: ls.canon_ref(CORPUS, t)
        for text, word in (
            (
                GOOD["story-1"].replace("[[Psalms 121:4]]", "[[Hezekiah 4:4]]"),
                "names no verse",
            ),
            (
                GOOD["story-1"].replace("TITLE: The Honest Scale 1", "TITLE:"),
                "no title",
            ),
            ("Once there was a shop.", "TITLE / VERSE / STORY"),
        ):
            _, faults = mend.story_of(text, canon)
            self.assertTrue(any(word in f for f in faults), (word, faults))


class AStoryIsItsOwnPlace(unittest.TestCase):
    """DR-2030. L468's second story stood students of an American university in
    a Lagos market quoting the lesson's own theologian, and both stories retold
    the lesson. The place is chosen in code, the story is handed one verse and
    never the outline, and what the lesson names is refused inside it."""

    LAGOS = (
        "This is an openly made-up story. In a bustling market in Lagos, Nigeria, Eze and Chika discussed their "
        "faith. Chika nodded thoughtfully, James Cone taught us that racial consciousness is essential. They paused "
        "near a group of students from nearby NCCU. Eze said that being pro-black and Christian is not a conflict. "
        "Eze said that being pro-black and Christian is not a conflict."
    )

    def test_the_prompt_hands_over_one_verse_and_one_place_never_the_outline(self):
        lines = "1. The Conflict -- Dr. Jemar Tisby names Frederick Douglass"
        p = mend.story_prompt(
            1,
            "Pro-black and Christian",
            lines,
            "[[Acts 4:12]] -- Neither is there salvation",
        )
        self.assertNotIn("Tisby", p)
        self.assertNotIn("Pro-black", p)
        self.assertIn("[[Acts 4:12]]", p)
        self.assertIn(mend.story_scene(1, "Pro-black and Christian")[1], p)
        self.assertIn("Nothing from another country enters it", p)

    def test_lessons_do_not_all_get_the_same_place(self):
        places = {
            mend.story_scene(1, t)[1]
            for t in ("Faith", "Hope", "Justice", "Mercy", "Truth", "Giving")
        }
        self.assertGreater(len(places), 2)
        self.assertEqual(mend.story_scene(1, "Faith"), mend.story_scene(1, "Faith"))

    def test_what_the_lesson_names_is_refused_inside_the_story(self):
        names = mend.lesson_names(
            "Dr. James Cone wrote of it; students at NCCU objected. Yahweh loves the world."
        )
        self.assertIn("James Cone", names)
        self.assertIn("NCCU", names)
        self.assertFalse([n for n in names if "Yahweh" in n])
        faults = mend.story_faults(self.LAGOS, names)
        self.assertTrue(any("James Cone" in f for f in faults), faults)
        self.assertTrue(any("NCCU" in f for f in faults), faults)
        self.assertTrue(any("twice" in f for f in faults), faults)

    def test_a_sound_story_has_no_fault_and_the_second_may_not_retell_the_first(self):
        one = "This is an openly made-up story. " + story_body("Maria", "rice")
        self.assertEqual(mend.story_faults(one, ["James Cone"]), [])
        self.assertTrue(
            any("other story" in f for f in mend.story_faults(one, [], one))
        )

    def test_the_join_leaves_each_sentence_once_and_no_lesson_name(self):
        got = mend.story_once(self.LAGOS, ["James Cone", "NCCU"])
        self.assertNotIn("James Cone", got)
        self.assertNotIn("NCCU", got)
        self.assertEqual(got.count("is not a conflict"), 1)
        self.assertTrue(got.startswith(mend.STORY_OPENING))
        self.assertEqual(mend.story_faults(got, ["James Cone", "NCCU"]), [])


class TheJoinMendsInCode(unittest.TestCase):
    """What a small model misses from one run to the next, put right with no model."""

    def test_PROVEN_TO_CATCH_typed_quotation_marks_and_a_timestamp_never_reach_the_reader(
        self,
    ):
        counts = {}
        self.assertEqual(
            mend.scrub(
                "He said \u201cprove it\u201d to them. The clip says so at 1:37 here. "
                "The Word stands [[John 3:16]].",
                counts,
            ),
            "He said prove it to them. The Word stands [[John 3:16]].",
        )
        self.assertEqual(
            counts, {"quotation_marks_removed": 2, "sentences_cut_for_a_timestamp": 1}
        )
        marked = (
            movement(2)
            + " He said \u201cprove it\u201d to them. He said it at 1:37 in the clip."
        )
        obj, rep, _ = write(bad={"movement-3": [marked, marked]})
        self.assertIn("movement-3", rep["failed"])
        self.assertEqual(
            rep["taken_out_in_code"],
            {"quotation_marks_removed": 2, "sentences_cut_for_a_timestamp": 1},
        )
        result = gated(obj)
        self.assertTrue(result["quotation"]["passed"], result["quotation"])
        self.assertTrue(result["process"]["passed"], result["process"])
        # The same words, joined without the scrub, are refused by the gates.
        raw = dict(
            obj,
            movements=[
                dict(
                    obj["movements"][0],
                    text=obj["movements"][0]["text"]
                    + " He said \u201cprove it\u201d at 1:37.",
                )
            ]
            + obj["movements"][1:],
        )
        refused = gated(raw)
        self.assertFalse(
            refused["quotation"]["passed"] and refused["process"]["passed"]
        )

    def test_PROVEN_TO_CATCH_a_short_list_is_named_and_topped_up_to_the_standard(self):
        short = dict(GOOD["lists"], talkingPoints=GOOD["lists"]["talkingPoints"][:5])
        obj, rep, _ = write(bad={"lists": [short, short]})
        self.assertIn("lists", rep["failed"])
        self.assertEqual(rep["list_lines_added_in_code"], {"talkingPoints": 5})
        self.assertEqual(len(obj["facilitator"]["talkingPoints"]), 10)
        self.assertTrue(gated(obj)["depth"]["passed"])
        self.assertEqual(mend.fill_lists(None, ["A"], gates.FLOORS), (None, {}))
        self.assertEqual(mend.fill_lists(GOOD["lists"], ["A"], gates.FLOORS)[1], {})

    def test_PROVEN_TO_CATCH_a_short_telling_is_asked_once_to_carry_on_and_never_to_start_over(
        self,
    ):
        short = BAND_SENTENCE["youth"] * 4 + "He said [[Acts 17:11]]."
        obj, rep, model = write(bad={"youth-3": [short, short]})
        self.assertEqual(model.names().count("youth-3"), 2)
        self.assertEqual(model.names().count("youth-3-more"), 1)
        sent = next(c[2] for c in model.calls if c[0] == "youth-3-more")
        self.assertIn(short, sent)
        self.assertIn("youth-3", rep["failed"])
        self.assertNotIn("youth-3-more", rep["failed"])
        self.assertTrue(gated(obj)["passed"])
        # A carry-on that is itself short is named, asked no second time, and kept.
        obj, rep, model = write(
            bad={"youth-3": [short, short]},
            model=Model(
                {"youth-3": [short, short]}, good={"youth-3-more": "Too short."}
            ),
        )
        self.assertEqual(model.names().count("youth-3-more"), 1)
        self.assertIn("youth-3-more", rep["failed"])
        # A sound telling is never asked to carry on.
        _, _, model = write()
        self.assertFalse([n for n in model.names() if n.endswith("-more")])

    def test_PROVEN_TO_CATCH_the_generic_name_is_repaired_or_its_sentence_is_cut(self):
        counts = {}
        out = mend.scrub(
            "God is good to His people. The living God reigns. He is the God of Abraham. God's people sing.",
            counts,
        )
        self.assertEqual(
            out,
            "Yahweh is good to His people. He is the God of Abraham. Yahweh's people sing.",
        )
        self.assertEqual(counts, {"sentences_cut_for_the_generic_name": 1})
        self.assertEqual(gates.god_shapes(out), [])
        named = movement(1) + " The living God reigns over all of it."
        obj, _, _ = write(bad={"movement-2": [named, named]})
        self.assertTrue(gated(obj)["voice"]["passed"])

    def test_PROVEN_TO_CATCH_a_childs_telling_over_its_ceiling_is_cut_into_shorter_sentences(
        self,
    ):
        long = (
            "The people came to the gate early in the morning, and they asked the judge to hear them because "
            "the scale in the market was not honest. "
        )
        cut, n = mend.short_sentences(long + "He said [[Proverbs 11:1]].")
        self.assertEqual(n, 2)
        self.assertEqual(
            cut,
            "The people came to the gate early in the morning. They asked the judge to hear them. That is "
            "because the scale in the market was not honest. He said [[Proverbs 11:1]].",
        )
        self.assertLess(ls.grade(cut), ls.grade(long))
        self.assertEqual(cut.split().count("[[Proverbs"), 1)
        # Under the ceiling it is left exactly as written; over it, cut and counted.
        counts = {}
        self.assertEqual(mend.for_a_child(long, ls.grade, 99, counts), long)
        self.assertNotEqual(mend.for_a_child(long, ls.grade, 1, counts), long)
        self.assertEqual(counts, {"child_sentences_cut_in_two": 2})
        hard = long * 14 + "He said [[Psalms 121:4]]. He said [[Psalms 121:3]]."
        obj, rep, _ = write(bad={"child-1": [hard, hard]})
        self.assertIn("child-1", rep["failed"])
        self.assertGreater(rep["taken_out_in_code"]["child_sentences_cut_in_two"], 0)
        self.assertNotIn(", and they asked", obj["levels"]["child"])

    def test_PROVEN_TO_CATCH_a_childs_telling_still_over_its_ceiling_says_long_words_the_short_way(
        self,
    ):
        """Measured on the first live tower lesson (2026-12-15): 18 cuts and the child
        telling still read at 5.6 against 5.0. The words were the weight."""
        hard = (
            "Everyone must understand something important. It is especially difficult sometimes. "
            "He said [[Proverbs 11:1]]. "
        ) * 6
        said, n = mend.simpler_words(hard)
        self.assertEqual(n, 42)
        self.assertIn("All people must know a thing key.", said)
        self.assertEqual(said.count("[[Proverbs 11:1]]"), 6)
        counts = {}
        out = mend.for_a_child(hard, ls.grade, 4.8, counts)
        self.assertEqual(counts, {"child_long_words_said_short": 42})
        self.assertLess(ls.grade(out), ls.grade(hard))
        # Cutting alone is tried first, and where it is enough no word is changed.
        long = (
            "The people came to the gate early in the morning, and they asked the judge to hear them "
            "because the scale in the market was not honest. "
        )
        counts = {}
        out = mend.for_a_child(
            long * 4, ls.grade, ls.grade(mend.short_sentences(long * 4)[0]), counts
        )
        self.assertEqual(list(counts), ["child_sentences_cut_in_two"])
        # A joining word with no comma is cut only where a new clause plainly starts.
        self.assertEqual(
            mend.short_sentences(
                "The people brought bread and wine to the gate and they asked him to stay.",
                9,
            )[0],
            "The people brought bread and wine to the gate. They asked him to stay.",
        )

    def test_PROVEN_TO_CATCH_a_run_of_dots_is_taken_out_and_a_long_childs_telling_is_cut_to_length(
        self,
    ):
        """Both measured on the first tower lesson the box published (2026-12-15): the
        app's pacing test refused "TOGETHER. ... Parents", and its length test refused
        a child telling of 2,072 words against 2,000."""
        counts = {}
        self.assertEqual(
            mend.scrub(
                "Put it together. ... Parents, ask them. He waited... Then he went… home.",
                counts,
            ),
            "Put it together. Parents, ask them. He waited. Then he went. home.",
        )
        self.assertEqual(counts, {"runs_of_dots_removed": 3})
        self.assertEqual(
            mend.scrub("He said [[John 3:16]]. Then he left."),
            "He said [[John 3:16]]. Then he left.",
        )
        tellings = [
            "One a b. Two a b. Three a b. Four a b. He said [[John 3:16]]. Six a b c d.",
            "One a b. Two a b. Three a b.",
        ]
        count = lambda ts: sum(len(t.split()) for t in ts)
        counts = {}
        out = mend.trim_to(tellings, count, 24, counts)
        self.assertEqual(
            out,
            [
                "One a b. Two a b. Three a b. He said [[John 3:16]].",
                "One a b. Two a b. Three a b.",
            ],
        )
        self.assertEqual(counts, {"child_sentences_cut_for_length": 2})
        # Under the ceiling nothing is touched; and three sentences are always kept.
        self.assertEqual(mend.trim_to(tellings, count, 500), tellings)
        self.assertEqual(mend.trim_to(tellings, count, 1)[1], tellings[1])
        # On the join: a child telling over the app's ceiling comes out under it.
        parts = {
            "outline": ls.outline_of(OUTLINE, CORPUS)[0],
            "movements": [movement(i) for i in range(6)],
            "bands": {b: [band_part(b, i) for i in range(6)] for b in ls.BANDS},
            **{
                k: GOOD[k]
                for k in ("king", "intro", "close", "talk", "lists", "quiz", "short")
            },
            "stories": STORIES,
        }
        parts["bands"]["child"] = [
            t + " " + "The boy ran to the gate and he sat down. " * 30
            for t in parts["bands"]["child"]
        ]
        obj, missing = ls.assemble(parts, CORPUS)
        self.assertEqual(missing, [])
        self.assertLessEqual(len(obj["levels"]["child"].split()), 2000)
        self.assertGreater(obj["_taken_out"]["child_sentences_cut_for_length"], 0)

    def test_PROVEN_TO_CATCH_a_quiz_that_comes_three_at_a_time_is_joined_from_its_attempts(
        self,
    ):
        """Measured on the box 2026-12-15 (build 11dafa85): "3 questions; the standard is
        6" on both asks, and a lesson of 38 calls was lost to it."""
        qs = GOOD["quiz"]["questions"]
        self.assertEqual(ls.quiz_of({"questions": qs[:3]})[0], None)
        read = mend.bank(ls._question_ok, ls.quiz_of, 6)
        first, problems = read({"questions": qs[:3]})
        self.assertEqual((first, problems), (None, ["3 questions; the standard is 6"]))
        again, problems = read(
            {"questions": qs[:3]}
        )  # the same three: nothing is counted twice
        self.assertEqual(again, None)
        three_options = [dict(q, options=q["options"][:3]) for q in qs[3:6]]
        self.assertIsNone(
            read({"questions": three_options})[0]
        )  # unsound: never banked
        joined, problems = read({"questions": qs[3:6] + [{"q": "?"}]})
        self.assertEqual((joined["questions"], problems), (qs[:6], []))

    def test_PROVEN_TO_CATCH_a_sentence_stating_a_percentage_is_cut_at_the_join(self):
        """Measured on the box 2026-12-15 (build d0ddff23, 78 calls): the quotation gate
        refused "states a percentage" in the lesson and three tellings."""
        counts = {}
        said = mend.scrub(
            "The Word is sure. About 40 % of them left. He said [[John 3:16]]. Nearly 7% stayed.",
            counts,
        )
        self.assertEqual(said, "The Word is sure. He said [[John 3:16]].")
        self.assertEqual(counts, {"sentences_cut_for_a_percentage": 2})
        module = {"lesson": "The Word is sure. " + said, "levels": {}}
        self.assertEqual(
            [p for p in gates.quotation_gate(module)["problems"] if "percentage" in p],
            [],
        )
        module["lesson"] = "About 40 % of them left."
        self.assertIn(
            "lesson: states a percentage", gates.quotation_gate(module)["problems"]
        )


class ABuildOutlivesTheQuarterHour(unittest.TestCase):
    """The installer hangs up on the listener every cycle; a build must not hear it (DR-1901)."""

    def test_PROVEN_TO_CATCH_the_installers_hang_up_reaches_the_listener_only(self):
        with open(os.path.join(HERE, "install.sh"), encoding="utf-8") as fh:
            calls = [
                ln.strip()
                for ln in fh
                if ln.strip().startswith("systemctl kill") and "HUP" in ln
            ]
        self.assertEqual(len(calls), 1)
        self.assertIn("--kill-who=main", calls[0])

    def test_PROVEN_TO_CATCH_a_build_ignores_a_hang_up(self):
        import signal

        before = signal.getsignal(signal.SIGHUP)
        try:
            signal.signal(signal.SIGHUP, signal.SIG_DFL)
            with self.assertRaises(KeyError):
                lb.child({})  # no spec: it stops at the first thing it reads
            self.assertIs(signal.getsignal(signal.SIGHUP), signal.SIG_IGN)
        finally:
            signal.signal(signal.SIGHUP, before)


class APartIsSetPlain(unittest.TestCase):
    def test_markdown_marks_never_reach_the_page(self):
        text = "### Problems and Solutions\n\n**No Money from Banks**\n- **Problem:** No loans.\n1. **Wrath**: stronger."
        out = ls.strip_marks(text)
        self.assertNotIn("#", out)
        self.assertNotIn("*", out)
        self.assertEqual(
            out,
            "PROBLEMS AND SOLUTIONS.\n\nNo Money from Banks.\nProblem: No loans.\n1. Wrath: stronger.",
        )

    def test_plain_text_is_left_alone(self):
        text = 'Yahweh loves the stranger. "He doth execute the judgment." (Deuteronomy 10:18)'
        self.assertEqual(ls.strip_marks(text), text)


if __name__ == "__main__":
    unittest.main()
