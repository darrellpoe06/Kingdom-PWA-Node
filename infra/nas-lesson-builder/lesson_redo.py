#!/usr/bin/env python3
"""
lesson_redo.py -- a group of lessons redone from one word (DR-2341).

Darrell 2026-12-24: "Make sure our process is capable of redoing lessons when
it's time... I want to be able to change a vast swath of them from a
communication of one time."

AN ORDER is one instruction and which lessons it is for (migration 0389). The
builder's service opens it into one item a lesson, traces each lesson to the
words it came from (lesson_sources, never changed), and works the items:
  people  the people's part is written again from the source; the lesson's own
          text is not touched
  whole   the lesson is written again from the source under the instruction,
          through every gate a new lesson meets; it keeps its id and its day
  back    the files a redo changed are put back from the commit before it
Everything ships through the lane: a branch, the checks, then live. A lesson
whose checks do not pass stays exactly as it was, and says so.

THE BRAKES: one redo job at a time, spaced and capped a day (the service), the
builder's own wall clock, three tries a lesson, his pause and stop in the app,
and every stop-path the builder already has.
"""

import json
import os
import re
import time

import lesson_people as people
import lesson_writer as writer

MAIN = "refs/remotes/origin/main"
LIVING_DIR = "app/src/lib/living-lessons/"
SOV_DIR = "app/src/lib/sovereign-ai-lessons/"
UUID = r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
LESSON = r"(?:ll|sov)[0-9]+-[a-z0-9-]+"
TRIES = 3
BATCH = int(os.environ.get("LESSON_REDO_BATCH", "8"))
JOB_SECONDS = int(os.environ.get("LESSON_REDO_SECONDS", "2300"))
NEEDS_SECONDS = 420
LAND_HOURS = 24
# LOOKED AT AGAIN, BY ITSELF (Darrell 2026-12-24: "a reevaluation process for each
# lesson that is just a built-in process... our curriculum upgrades as time upgrades").
LOOK_AGAIN_DAYS = int(os.environ.get("LESSON_LOOK_AGAIN_DAYS", "180"))
LOOK_AGAIN_PER_DAY = int(os.environ.get("LESSON_LOOK_AGAIN_PER_DAY", "10"))
AGAIN = "looked at again: "
NO_SOURCE = "we do not hold the words this lesson came from"
TITLE = re.compile(
    r"^\s*title:\s*(?:'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\")", re.MULTILINE
)

SPOKEN = re.compile(r"(?m)^(?:What is said in it|What the page says) \([^\n]*\):\s*$")
CAPTION = re.compile(r"(?m)^The caption under the post:\s*$")
AFTER = re.compile(
    r"(?m)^(?:Note: |What the page says|What is said in it|THE READING|Reading:|Research item: |\(The research ran longer)"
)


def spoken_words(body):
    """The people's own words in a filed row: what is said in it, with the
    caption they wrote. The research we did and our instructions to the writer
    are not theirs, so they are left out. A row that was typed or spoken in
    directly is all theirs."""
    t = str(body or "")
    out = []
    for head in (CAPTION, SPOKEN):
        for m in head.finditer(t):
            rest = t[m.end() :]
            end = AFTER.search(rest)
            out.append((rest[: end.start()] if end else rest).strip())
    out = [x for x in out if x]
    if out:
        return "\n\n".join(out)
    if "THE RESEARCH (unverified):" in t:
        return (
            t.split("THE RESEARCH (unverified):", 1)[1]
            .split("\nResearch item:", 1)[0]
            .strip()
        )
    return "" if t.startswith("Lesson. From research:") else t.strip()


def field(body, name):
    m = re.search(r"(?m)^" + name + r": (.+)$", str(body or ""))
    v = m.group(1).strip() if m else ""
    return "" if v == "(none given)" else v


def cited(rows):
    """[{title, maker, link, row, sent}] for the record: what was sent, and by whom it was made."""
    out = []
    for r in rows:
        b = r.get("body") or ""
        s = {
            "title": field(b, "Title"),
            "maker": field(b, "Posted by"),
            "link": field(b, "Link") or writer.sent_link(r),
            "row": r["id"],
            "sent": str(r.get("created_at") or "")[:10],
        }
        out.append({k: v for k, v in s.items() if v})
    return out


def fullest(rows):
    """The words to read: the row whose people say the most."""
    return max((spoken_words(r.get("body")) for r in rows), key=len, default="")


# --- opening an order -----------------------------------------------------------


def catalog(git):
    """[{id, title, text, rows}] -- every lesson main holds, with the inbox rows
    its own file, its fill script, or the one decision record about it alone names."""
    out, seen = [], set()
    names = git.g("ls-tree", "--name-only", MAIN, LIVING_DIR, SOV_DIR).splitlines()
    for path in names:
        lid = os.path.basename(path)[:-3]
        if not path.endswith(".js") or not re.fullmatch(LESSON, lid):
            continue
        text = git.show(MAIN, path)
        m = TITLE.search(text)
        rows = re.findall(UUID, text)
        if lid.startswith("sov"):
            rows += re.findall(
                UUID, git.show(MAIN, "scripts/{}-fill.mjs".format(lid.split("-")[0]))
            )
        out.append(
            {
                "id": lid,
                "title": re.sub(
                    r"\\(.)", r"\1", (m.group(1) or m.group(2)) if m else lid
                ),
                "text": text,
                "rows": rows,
                "path": path,
            }
        )
        seen.add(lid)
    import lesson_builder as lb

    living = git.show(MAIN, lb.LIVING)
    for lid, title in lb.published_lessons(living):
        if lid not in seen and re.fullmatch(LESSON, lid):
            out.append(
                {"id": lid, "title": title, "text": title, "rows": [], "path": ""}
            )
    about = {}
    try:
        hits = git.g(
            "grep",
            "-o",
            "-h",
            "--heading",
            "--break",
            "-E",
            LESSON + "|" + UUID,
            MAIN,
            "--",
            "docs/decisions/",
        )
    except RuntimeError:
        hits = ""
    for block in re.split(r"\n\s*\n", hits):
        words = block.split()
        ids = {w for w in words if re.fullmatch(LESSON, w)}
        if len(ids) == 1:
            about.setdefault(ids.pop(), []).extend(
                w for w in words if re.fullmatch(UUID, w)
            )
    for x in out:
        x["rows"] = list(dict.fromkeys(x["rows"] + about.get(x["id"], [])))
    return out


def number(lid):
    m = re.match(r"(ll|sov)(\d+)-", lid)
    return ("L" if m.group(1) == "ll" else "S") + str(int(m.group(2))) if m else ""


def chosen(lessons, scope):
    """The lessons an order is for, in the order they will be done: newest first."""
    kind = (scope or {}).get("kind")
    pick = lessons
    if kind == "lessons":
        want = {str(x).strip().lower() for x in scope.get("ids") or []}
        pick = [
            x
            for x in lessons
            if x["id"].lower() in want or number(x["id"]).lower() in want
        ]
    elif kind == "about":
        # "freight, trucking" is either one; "freight broker" is both words.
        asks = [
            set(people.content(a)) for a in str(scope.get("words") or "").split(",")
        ]
        asks = [a for a in asks if a]
        held = lambda x: set(people.content(x["title"] + " " + x["text"]))
        pick = [x for x in lessons if any(a <= held(x) for a in asks)]
    elif kind != "all":
        pick = []
    return sorted(pick, key=lambda x: -int(re.search(r"\d+", x["id"]).group(0)))


def open_order(db, git, order, log=print):
    """One item a lesson. A lesson with no kept words is listed, and says why."""
    pick = chosen(catalog(git), order["scope"])
    known = db.kept_rows([r for x in pick for r in x["rows"]])
    items = []
    for i, x in enumerate(pick):
        rows = [r for r in x["rows"] if r in known]
        items.append(
            {
                "lesson_id": x["id"],
                "title": x["title"],
                "position": i,
                "rows": rows,
                "status": "waiting" if rows else "no-source",
                "why": None if rows else NO_SOURCE,
            }
        )
    db.redo_open(order["id"], items)
    log(
        "lesson-redo: order {} opened: {} lessons, {} with their words kept".format(
            order["id"][:8], len(items), sum(1 for x in items if x["rows"])
        )
    )
    return items


def kept_on_main(git):
    """{lesson id: record} as main holds them: what the people have taught us so far."""
    out = {}
    try:
        names = git.g("ls-tree", "--name-only", MAIN, people.DIR).splitlines()
    except Exception:  # noqa: BLE001 -- nothing kept yet
        return out
    for path in names:
        if path.endswith(".json"):
            try:
                out[os.path.basename(path)[:-5]] = json.loads(git.show(MAIN, path))
            except ValueError:
                continue
    return out


def already_heard(source, kept, lesson=""):
    """The rule that sets a new lesson on what earlier people taught. '' when nothing is near."""
    near = people.related([{"point": source, "detail": ""}], kept, lesson)
    if not near:
        return ""
    return (
        "\n- WE ALREADY LEARNED THIS FROM OTHERS. Build on it and do not teach it again. Where this new person adds to it, agrees with "
        "it or goes against it, say so by name, and where they go against each other weigh both:\n"
        + "\n".join(
            f"  {name} in lesson {number(lid)}: {text[:300]}"
            for lid, name, text, _ in near
        )
    )


def catch_up(db, git, log=print):
    """Every lesson with kept words and no people's part joins the standing order,
    whichever road wrote it. Nothing is asked of anyone."""
    have, known = set(kept_on_main(git)), db.redo_known()
    if known is None:
        return 0  # he stopped the standing order: nothing is added to it
    missing = [
        x
        for x in catalog(git)
        if x["rows"] and x["id"] not in have and x["id"] not in known
    ]
    held = db.kept_rows([r for x in missing for r in x["rows"]])
    n = 0
    for x in missing:
        rows = [r for r in x["rows"] if r in held]
        if rows:
            db.queue_people(
                x["id"],
                x["title"],
                rows,
                "Keep what the people said, in every new lesson",
            )
            n += 1
    if n:
        log(f"lesson-redo: {n} newer lesson(s) joined the line for their people's part")
    return n


def due(kept, looked, today):
    """[(lesson, why)] -- the lessons worth another look, the best reason first:
    a newer voice met it, our standard rose, or enough time has passed.
    `looked` is {lesson: the last day anyone looked}."""
    import datetime

    day = lambda t: datetime.date.fromisoformat(str(t)[:10])
    wrote = lambda r: str((r.get("written") or {}).get("at") or "2026-01-01")[:10]
    last = {
        lid: max(wrote(r), str(looked.get(lid) or "")[:10]) for lid, r in kept.items()
    }
    out = {}
    for lid, r in sorted(kept.items()):
        for m in r.get("meets") or []:
            if (
                m["lesson"] in kept
                and m["lesson"] != lid
                and wrote(r) > last[m["lesson"]]
            ):
                who = next((p["name"] for p in r["people"]), people.UNNAMED)
                out[m["lesson"]] = (
                    0 if m["how"] == "goes against" else 1,
                    "{} in lesson {} {} it".format(who, number(lid), m["how"]),
                )
    for lid, r in kept.items():
        if lid in out:
            continue
        age = (day(today) - day(last[lid])).days
        if (r.get("written") or {}).get("rules", 0) < people.RULES:
            out[lid] = (2, "our standard for this part went up")
        elif age >= LOOK_AGAIN_DAYS:
            out[lid] = (3, f"it has been {age} days")
    return [
        (lid, why)
        for lid, (_, why) in sorted(
            out.items(), key=lambda kv: (kv[1][0], last[kv[0]], kv[0])
        )
    ]


def look_again(db, git, today, log=print):
    """Offer the lessons that are due, a few a day. Never while he has the standing order paused."""
    if db.redo_known() is None:
        return 0
    room = LOOK_AGAIN_PER_DAY - db.redo_looked_today()
    pick = due(kept_on_main(git), db.redo_looked(), today)[: max(0, room)]
    n = sum(1 for lid, why in pick if db.redo_look_again(lid, AGAIN + why))
    if n:
        log(f"lesson-redo: {n} lesson(s) offered for another look")
    return n


# --- what landed ----------------------------------------------------------------


def landed(git, item):
    """True when main holds what this item sent."""
    before = item.get("before") or {}
    if item["what"] == "back":
        return all(
            git.show(MAIN, f) == (git.show(before["commit"], f))
            for f in before.get("files") or []
        )
    path = (
        people.DIR + item["lesson_id"] + ".json"
        if item["what"] == "people"
        else LIVING_DIR + item["lesson_id"] + ".js"
    )
    return item["id"] in git.show(MAIN, path)


def settle(db, git, now=None):
    """Mark what went live; a branch whose checks never passed is said, not hidden."""
    now = now or time.time()
    out = {"live": 0, "not-passed": 0}
    for item in db.redo_sent():
        if landed(git, item):
            db.redo_mark(item["id"], "live", why=item.get("why"))
            out["live"] += 1
        elif now - item["changed"] > LAND_HOURS * 3600:
            db.redo_mark(
                item["id"],
                "not-passed",
                why="its checks did not pass, so the lesson stays as it was",
            )
            out["not-passed"] += 1
    db.redo_close()
    return out


# --- the work -------------------------------------------------------------------


class Redo:
    def __init__(
        self,
        order,
        items,
        db,
        git,
        writers,
        corpus,
        build_id,
        today,
        clock=time.monotonic,
        seconds=JOB_SECONDS,
        credit=writer.source_credit,
        rewrite=None,
    ):
        self.order, self.items, self.db, self.git, self.writers, self.corpus = (
            order,
            items,
            db,
            git,
            writers,
            corpus,
        )
        self.build_id, self.today, self.clock, self.end = (
            build_id,
            today,
            clock,
            clock() + seconds,
        )
        self.credit, self.rewrite = credit, rewrite
        self.report = {
            "order": order["id"],
            "what": order["what"],
            "done": [],
            "left": [],
            "outcome": "redo",
        }

    def run(self):
        self.git.fetch()
        if self.order["what"] == "whole":
            for item in self.items[:1]:  # a whole lesson takes a build of its own
                self._whole(item)
            for item in self.items[1:]:
                self.db.redo_mark(item["id"], "waiting", untried=True)
            return self.report
        sha = self.git.g("rev-parse", MAIN).strip()
        branch = "claude/redo-{}-{}".format(self.order["what"], self.build_id[:8])
        wt = self.git.worktree_add(branch, self.build_id)
        ready = []
        try:
            kept = people.load_kept(wt)
            for item in self.items:
                if (
                    self.order["what"] == "people"
                    and self.end - self.clock() < NEEDS_SECONDS
                ):
                    self.db.redo_mark(
                        item["id"], "waiting", untried=True
                    )  # its turn comes in the next job
                    self.report["left"].append(item["lesson_id"])
                    continue
                try:
                    files = (
                        self._back(wt, item)
                        if self.order["what"] == "back"
                        else self._people(wt, item, kept)
                    )
                except Exception as e:  # noqa: BLE001 -- one lesson's trouble is its own
                    self._again(item, f"{type(e).__name__}: {str(e)[:160]}")
                    continue
                if files:
                    ready.append(
                        (
                            item,
                            {
                                "commit": sha,
                                "files": files,
                                "was": {f: self.git.show(sha, f) for f in files},
                            },
                        )
                    )
            if not ready:
                return self.report
            n = len(ready)
            self.git.commit(
                wt,
                "Redo lessons: {} of {} ({} lesson{})".format(
                    self.order["what"], "Darrell's order", n, "" if n == 1 else "s"
                ),
                "Order {}.\nLessons: {}.\nEvery verse read against app/public/bible/kjv; every quotation of a person read "
                "against the words kept from what was sent.\n\nCo-authored-by: Claude <noreply@anthropic.com>".format(
                    self.order["id"], ", ".join(i["lesson_id"] for i, _ in ready)
                ),
            )
            self.git.push(wt, branch)
            for item, before in ready:
                self.db.redo_mark(
                    item["id"],
                    "sent",
                    why=item.get("why"),
                    branch=branch,
                    before=before,
                )
                self.report["done"].append(item["lesson_id"])
            return self.report
        finally:
            try:
                self.git.worktree_remove(wt)
            except Exception as e:  # noqa: BLE001
                self.report["left_behind"] = str(e)[:120]

    def _again(self, item, why):
        self.db.redo_mark(
            item["id"], "not-passed" if item["tries"] >= TRIES else "waiting", why=why
        )

    def _back(self, wt, item):
        before = item.get("before") or {}
        for f in before.get("files") or []:
            text = self.git.show(before["commit"], f)
            if text:
                self.git.write(wt, f, text)
            elif os.path.exists(os.path.join(wt, f)):
                os.remove(os.path.join(wt, f))
        return before.get("files") or []

    def _people(self, wt, item, kept):
        rows = self.db.source_rows(item["rows"])
        source = fullest(rows)
        if len(source.split()) < 25:
            self.db.redo_mark(
                item["id"],
                "no-source",
                why="too few of their words were kept to tell what they said",
            )
            return []
        import lesson_builder as lb

        record, why = write_people(
            self.writers,
            item["lesson_id"],
            item["title"],
            source,
            rows,
            self.corpus,
            kept,
            instruction=self.order["asked"],
            credits=self.credit(rows),
            owners=lb.OWNER_IDS,
            at=self.today,
            budget=max(60, self.end - self.clock() - 120),
        )
        if record is None:
            self._again(item, why)
            return []
        old = kept.get(item["lesson_id"])
        if (
            old
            and str(item.get("why") or "").startswith(AGAIN)
            and not people.better(record, old)
        ):
            self.db.redo_mark(
                item["id"],
                "live",
                why=item["why"] + ". What we have is still the better one.",
            )
            return []
        record["written"]["redo"] = item["id"]
        path = people.DIR + item["lesson_id"] + ".json"
        self.git.write(wt, path, people.as_file(record))
        kept[item["lesson_id"]] = record
        return [path]

    def _whole(self, item):
        if not item["lesson_id"].startswith("ll") or not self.git.show(
            MAIN, LIVING_DIR + item["lesson_id"] + ".js"
        ):
            self.db.redo_mark(
                item["id"],
                "not-passed",
                why="this lesson does not have a file of its own yet, so only its people's part can be redone",
            )
            return
        rep = self.rewrite(item, self.db.source_rows(item["rows"]))
        self.report["whole"] = {k: rep.get(k) for k in ("outcome", "why", "branch")}
        if rep.get("outcome") == "published":
            self.db.redo_mark(
                item["id"], "sent", branch=rep["branch"], before=rep["before"]
            )
            self.report["done"].append(item["lesson_id"])
        else:
            self._again(item, str(rep.get("why") or rep.get("outcome"))[:200])


def write_people(
    writers,
    lesson,
    title,
    source,
    rows,
    corpus,
    kept,
    instruction="",
    credits=(),
    owners=(),
    at="",
    budget=1500,
):
    """(record, '') or (None, why): the house's own writers first, then the others."""
    rules = writer.row_rules(rows, owners)
    named = writer.source_rule(credits)
    order = [w for w in writers if writer.is_tower(w)] + [
        w for w in writers if not writer.is_tower(w)
    ]
    end, whys = time.monotonic() + budget, []
    for w in order:
        left = end - time.monotonic()
        if left < 60:
            whys.append("out of time")
            break

        def go(w=w, left=left):
            return people.write(
                people.ask_with(w),
                lesson,
                title,
                source,
                rules + ("\n" + named if named else ""),
                corpus,
                credits=credits,
                kept=kept,
                instruction=instruction,
                sources=cited(rows),
                budget=left,
                at=at,
                writer=w.name,
            )

        try:
            ok, why = w.probe()
            if not ok:
                whys.append(f"{w.name}: {why}")
                continue
            in_turn = getattr(w, "in_turn", None)
            record, rep = in_turn(go) if callable(in_turn) else go()
        except Exception as e:  # noqa: BLE001 -- the next writer is asked
            whys.append(f"{w.name}: {str(e)[:120]}")
            continue
        if record is not None:
            return record, ""
        whys.append(
            "{}: {}".format(
                w.name,
                "; ".join(rep.get("faults") or [rep.get("why") or "nothing came back"])[
                    :200
                ],
            )
        )
    return None, " | ".join(whys)[:400] or "no writer is here to ask"


# --- the database (mixed into lesson_builder.Db) --------------------------------


class RedoDb:
    def kept_rows(self, ids):
        """Which rows we hold words for. Words he withdrew are kept and never built from."""
        ids = sorted(set(ids))
        if not ids:
            return set()
        return {
            r[0]
            for r in self.con.run(
                "SELECT DISTINCT s.row_id::text FROM public.lesson_sources s WHERE s.row_id = ANY(CAST(:i AS uuid[])) AND NOT EXISTS "
                "(SELECT 1 FROM public.agent_inbox a WHERE a.id = s.row_id AND a.tags ? 'withdrawn')",
                i=ids,
            )
        }

    def source_rows(self, ids):
        """The rows as they were sent. The longest kept words of each stand, so a
        note cut short later is still read whole; the full answer behind a capped
        request rides in its place when it holds more."""
        rows = self.con.run(
            "SELECT DISTINCT ON (s.row_id) s.row_id::text, a.instance_id::text, a.created_by::text, s.words, a.tags, s.sent_at::text, "
            "(SELECT w.words FROM public.lesson_sources w WHERE w.kind = 'answer' AND w.about_row::text = substring(s.words from 'Research item: ([0-9a-f-]{36})') "
            " ORDER BY length(w.words) DESC LIMIT 1) "
            "FROM public.lesson_sources s LEFT JOIN public.agent_inbox a ON a.id = s.row_id "
            "WHERE s.row_id = ANY(CAST(:i AS uuid[])) AND NOT coalesce(a.tags ? 'withdrawn', false) ORDER BY s.row_id, length(s.words) DESC",
            i=list(ids),
        )
        out = []
        for r in rows:
            tags = r[4] if isinstance(r[4], list) else json.loads(r[4] or "[]")
            body = r[3]
            if r[6] and "(The research ran longer than one request carries" in body:
                body = body.split("(The research ran longer", 1)[0] + "\n" + r[6]
            if not tags:
                tags = ["lesson"] + (
                    ["from-research"]
                    if body.startswith("Lesson. From research:")
                    else []
                )
            out.append(
                {
                    "id": r[0],
                    "instance_id": r[1],
                    "created_by": r[2],
                    "body": body,
                    "tags": tags,
                    "created_at": r[5],
                }
            )
        return out

    def redo_new(self):
        rows = self.con.run(
            "SELECT id::text, asked, what, scope FROM public.lesson_redo_orders WHERE status = 'new' ORDER BY asked_at"
        )
        return [
            {
                "id": r[0],
                "asked": r[1],
                "what": r[2],
                "scope": r[3] if isinstance(r[3], dict) else json.loads(r[3]),
            }
            for r in rows
        ]

    def redo_open(self, order, items):
        for x in items:
            self.con.run(
                "INSERT INTO public.lesson_redo_items (order_id, lesson_id, title, position, rows_from, status, why) VALUES "
                "(CAST(:o AS uuid), :l, :t, :p, CAST(:r AS uuid[]), :s, :w) ON CONFLICT (order_id, lesson_id) DO UPDATE SET "
                "rows_from = EXCLUDED.rows_from, title = EXCLUDED.title, "
                "status = CASE WHEN lesson_redo_items.status IN ('waiting', 'no-source') THEN EXCLUDED.status ELSE lesson_redo_items.status END, "
                "why = CASE WHEN lesson_redo_items.status IN ('waiting', 'no-source') THEN EXCLUDED.why ELSE lesson_redo_items.why END",
                o=order,
                l=x["lesson_id"],
                t=x["title"],
                p=x["position"],
                r=x["rows"],
                s=x["status"],
                w=x["why"],
            )
        self.con.run(
            "UPDATE public.lesson_redo_orders SET status = 'going' WHERE id = CAST(:o AS uuid) AND status = 'new'",
            o=order,
        )

    def redo_take(self, most):
        """The next items of one order, the newest ask first, so a word said today
        is not behind a long one from before. Marks them working."""
        self.con.run(
            "UPDATE public.lesson_redo_items SET status = 'waiting', changed_at = now() WHERE status = 'working'"
        )
        got = self.con.run(
            "SELECT o.id::text, o.asked, o.what FROM public.lesson_redo_orders o WHERE o.status = 'going' AND EXISTS "
            "(SELECT 1 FROM public.lesson_redo_items i WHERE i.order_id = o.id AND i.status = 'waiting') ORDER BY o.asked_at DESC LIMIT 1"
        )
        if not got:
            return None, []
        order = {"id": got[0][0], "asked": got[0][1], "what": got[0][2]}
        rows = self.con.run(
            "UPDATE public.lesson_redo_items SET status = 'working', tries = tries + 1, changed_at = now() WHERE id IN "
            "(SELECT id FROM public.lesson_redo_items WHERE order_id = CAST(:o AS uuid) AND status = 'waiting' ORDER BY tries, position LIMIT :n) "
            "RETURNING id::text, lesson_id, coalesce(title, lesson_id), tries, rows_from::text[], before, position, why",
            o=order["id"],
            n=most,
        )
        items = [
            {
                "id": r[0],
                "lesson_id": r[1],
                "title": r[2],
                "tries": r[3],
                "rows": list(r[4] or []),
                "before": r[5]
                if isinstance(r[5], (dict, type(None)))
                else json.loads(r[5]),
                "position": r[6],
                "why": r[7],
            }
            for r in rows
        ]
        return order, sorted(items, key=lambda x: x["position"])

    def redo_mark(
        self, item, status, why=None, branch=None, before=None, untried=False
    ):
        self.con.run(
            "UPDATE public.lesson_redo_items SET status = :s, why = :w, branch = coalesce(:b, branch), before = coalesce(CAST(:f AS jsonb), before), "
            "tries = greatest(0, tries - :u), changed_at = now() WHERE id = CAST(:i AS uuid)",
            s=status,
            w=why,
            b=branch,
            f=json.dumps(before) if before else None,
            u=1 if untried else 0,
            i=item,
        )

    def redo_sent(self):
        rows = self.con.run(
            "SELECT i.id::text, i.lesson_id, o.what, i.before, extract(epoch FROM i.changed_at)::float, i.why FROM public.lesson_redo_items i "
            "JOIN public.lesson_redo_orders o ON o.id = i.order_id WHERE i.status = 'sent'"
        )
        return [
            {
                "id": r[0],
                "lesson_id": r[1],
                "what": r[2],
                "before": r[3]
                if isinstance(r[3], (dict, type(None)))
                else json.loads(r[3]),
                "changed": r[4],
                "why": r[5],
            }
            for r in rows
        ]

    def redo_close(self):
        self.con.run(
            "UPDATE public.lesson_redo_orders o SET status = 'done', finished_at = now() WHERE o.status = 'going' AND NOT EXISTS "
            "(SELECT 1 FROM public.lesson_redo_items i WHERE i.order_id = o.id AND i.status IN ('waiting', 'working', 'sent'))"
        )

    def redo_known(self):
        """The lessons the people's part was already asked for, or None when he stopped the standing order."""
        last = self.con.run(
            "SELECT status FROM public.lesson_redo_orders WHERE what = 'people' AND scope ->> 'kind' = 'all' ORDER BY asked_at DESC LIMIT 1"
        )
        if last and last[0][0] in ("stopped", "paused"):
            return None
        return {
            r[0]
            for r in self.con.run(
                "SELECT DISTINCT i.lesson_id FROM public.lesson_redo_items i JOIN public.lesson_redo_orders o ON o.id = i.order_id "
                "WHERE o.what = 'people'"
            )
        }

    def redo_looked(self):
        """{lesson: the last day its people's part was written or looked at}."""
        return {
            r[0]: r[1]
            for r in self.con.run(
                "SELECT i.lesson_id, max(i.changed_at)::date::text FROM public.lesson_redo_items i "
                "JOIN public.lesson_redo_orders o ON o.id = i.order_id WHERE o.what = 'people' AND i.status = 'live' GROUP BY 1"
            )
        }

    def redo_looked_today(self):
        return self.con.run(
            "SELECT count(*) FROM public.lesson_redo_items WHERE why LIKE :a AND changed_at > now() - interval '1 day'",
            a=AGAIN + "%",
        )[0][0]

    def redo_look_again(self, lesson, why):
        """Offer a finished lesson again. True when it was."""
        done = self.con.run(
            "WITH i AS (UPDATE public.lesson_redo_items SET status = 'waiting', tries = 0, why = :w, changed_at = now() WHERE id = "
            "(SELECT i.id FROM public.lesson_redo_items i JOIN public.lesson_redo_orders o ON o.id = i.order_id WHERE i.lesson_id = :l AND o.what = 'people' "
            " AND o.status IN ('going', 'done') AND i.status = 'live' ORDER BY i.changed_at DESC LIMIT 1) RETURNING order_id) "
            "UPDATE public.lesson_redo_orders SET status = 'going', finished_at = NULL WHERE id IN (SELECT order_id FROM i) RETURNING id",
            l=lesson,
            w=why,
        )
        return bool(done)

    def queue_people(self, lesson_id, title, rows, asked):
        """A lesson that shipped without its people is put in the standing order for them."""
        self.con.run(
            "WITH o AS (SELECT id FROM public.lesson_redo_orders WHERE what = 'people' AND scope ->> 'kind' = 'all' AND status <> 'stopped' "
            " ORDER BY asked_at DESC LIMIT 1), n AS (INSERT INTO public.lesson_redo_orders (asked, what) SELECT :a, 'people' WHERE NOT EXISTS (SELECT 1 FROM o) RETURNING id), "
            "t AS (SELECT id FROM o UNION ALL SELECT id FROM n), "
            "u AS (UPDATE public.lesson_redo_orders SET status = 'going', finished_at = NULL WHERE id IN (SELECT id FROM o) AND status = 'done') "
            "INSERT INTO public.lesson_redo_items (order_id, lesson_id, title, rows_from) SELECT id, :l, :t, CAST(:r AS uuid[]) FROM t "
            "ON CONFLICT (order_id, lesson_id) DO NOTHING",
            a=asked,
            l=lesson_id,
            t=title,
            r=list(rows),
        )
