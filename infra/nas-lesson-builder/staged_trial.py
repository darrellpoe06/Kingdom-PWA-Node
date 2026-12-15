#!/usr/bin/env python3
"""
staged_trial.py -- one stored teaching, written in parts by the LEFT tower, and
what the gates said (DR-1893).

The test-and-iterate tool for the staged writer. It ships nothing and marks no
row: it reads one stored build record on the NAS (the teaching and its row
rules, exactly as that build's prompt carried them), asks the tower for the
lesson in parts under the tower's own lock, puts the joined draft through the
builder's editor and every gate, and prints

  - each part: tries, tokens in and out, seconds, and its faults by name;
  - each gate: passed or refused, and how many faults.

It never prints a part's words or the teaching (DR-0669: never a body). The
draft is kept beside the builder's records, under trials/, for the next read.

  sudo python3 staged_trial.py --data /volume1/PoeTech/lesson-builder --build <id-or-prefix>
  sudo python3 staged_trial.py --data /volume1/PoeTech/lesson-builder --newest   # the newest record that holds a teaching
"""

import argparse
import glob
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import lesson_gates as gates
import lesson_writer as writer

TEACHING_MARK = "THE TEACHING (study it;"
RULES_MARK = "\n\nROW RULES\n\n"
RULES_ENDS = (
    "\n\nVERSES (KJV",
    "\n\nTITLE HINT",
    "\n\nTHIS IS A REPAIR",
    "\n\nA PREVIOUS DRAFT",
    "\n\n" + TEACHING_MARK,
)


def teaching_and_rules(prompt):
    """(the teaching, its row rules) as one stored prompt carried them, or
    ('', '') when the prompt holds no teaching."""
    p = str(prompt or "")
    i = p.rfind(TEACHING_MARK)
    a = p.find("<<<\n", i) if i >= 0 else -1
    b = p.rfind("\n>>>")
    if a < 0 or b <= a:
        return "", ""
    rules = ""
    r = p.find(RULES_MARK)
    if r >= 0:
        start = r + len(RULES_MARK)
        ends = [e for e in (p.find(m, start) for m in RULES_ENDS) if e >= 0]
        rules = p[start : min(ends)].strip() if ends else ""
    return p[a + 4 : b].strip(), rules


def stored_prompt(data, build="", newest=False):
    """(build id, prompt) of the record asked for."""
    files = sorted(
        glob.glob(os.path.join(data, "versions", "*.json")),
        key=os.path.getmtime,
        reverse=True,
    )
    for f in files:
        bid = os.path.basename(f)[:-5]
        if build and not bid.startswith(build):
            continue
        try:
            with open(f, encoding="utf-8") as fh:
                recs = json.load(fh)
        except (OSError, ValueError):
            continue
        for rec in recs if isinstance(recs, list) else []:
            if teaching_and_rules(rec.get("prompt_text"))[0]:
                return bid, rec["prompt_text"]
        if build:
            break
    return "", ""


def gate_lines(g):
    """One line a gate: its name, passed or refused, and a count. No words of the draft."""
    out = []
    for name in (
        "structure",
        "verse",
        "depth",
        "quotation",
        "voice",
        "process",
        "talk_together",
    ):
        r = g.get(name)
        if not isinstance(r, dict):
            out.append(f"{name:<14} not run")
            continue
        n = r.get(
            "fault_count",
            r.get("problem_count", len(r.get("problems") or r.get("missing") or [])),
        )
        extra = (
            " ({} spans, {} verbatim)".format(r.get("spans"), r.get("verbatim"))
            if name == "verse"
            else ""
        )
        out.append(
            "{:<14} {}{}{}".format(
                name,
                "passed" if r.get("passed") else "REFUSED",
                f" {n} fault(s)" if n else "",
                extra,
            )
        )
    bg = g.get("repo_gates") or {}
    if bg.get("skipped"):
        out.append("{:<14} not run: {}".format("repo gates", str(bg["skipped"])[:120]))
    else:
        for name in (
            "verse",
            "quotation",
            "fullLevels",
            "readingLevel",
            "differentiation",
            "title",
            "talkTogether",
            "processLanguage",
        ):
            r = bg.get(name) or {}
            detail = ""
            if name == "fullLevels":
                detail = " short: {}".format(", ".join(r.get("short") or []) or "none")
            elif name == "readingLevel":
                detail = " inverted: {}, child over the ceiling: {}".format(
                    r.get("inverted"), r.get("childOverCeiling")
                )
            elif name == "differentiation":
                detail = " worst overlap {}".format(r.get("worst"))
            elif name == "title":
                detail = " unnamed: {}".format(
                    ", ".join(r.get("unnamed") or []) or "none"
                )
            out.append(
                "repo {:<16} {}{}".format(
                    name, "passed" if r.get("passed") else "REFUSED", detail
                )
            )
    out.append(
        "EVERY GATE: {}".format(
            "PASSED" if g.get("passed") and g.get("verse_passed") else "refused"
        )
    )
    return out


def judge(text, teaching, corpus, band_gates=None):
    """The joined draft through the builder's own editor and gates
    (lesson_builder.Build._gate_drafts, without a build)."""
    import lesson_builder as lb

    obj = gates.canonical_apostrophes(writer.extract_json(text))
    obj, mended = gates.mend_unreferenced_quotes(obj, corpus)
    obj, edited = gates.edit_draft(
        obj, corpus, cited=[ref for ref, _ in gates.cited_references(teaching, corpus)]
    )
    module = (
        lb.lesson_module(obj, 0)
        if obj.get("verdict") == "lesson" and not writer.schema_problems(obj)
        else None
    )
    g = gates.gate_version(
        obj, module, corpus, writer.schema_problems, band_gates=band_gates
    )
    return obj, g, len(mended or []), len(edited or [])


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument(
        "--data",
        default=os.environ.get(
            "LESSON_BUILDER_DATA", "/volume1/PoeTech/lesson-builder"
        ),
    )
    ap.add_argument(
        "--build", default="", help="a stored build id, or the start of one"
    )
    ap.add_argument("--newest", action="store_true")
    ap.add_argument(
        "--repo",
        default=gates.REPO_DEFAULT,
        help="the checkout whose KJV and gates judge the draft",
    )
    ap.add_argument(
        "--hold", default="", help="the streaming hold file (default: the writer's own)"
    )
    ap.add_argument("--node", default="node")
    ap.add_argument(
        "--tower",
        default="tower-left",
        help="never the RIGHT tower: it feeds the stream",
    )
    ap.add_argument(
        "--faults",
        action="store_true",
        help="also print each gate's fault lines (they may quote the draft)",
    )
    a = ap.parse_args(argv)
    if a.tower != "tower-left":
        print("refused: only the LEFT tower is asked (DR-0012)")
        return 2
    bid, prompt = stored_prompt(a.data, a.build, a.newest)
    if not bid:
        print("no stored record holds a teaching for that id")
        return 2
    teaching, rules = teaching_and_rules(prompt)
    env = dict(os.environ, LESSON_BUILDER_DATA=a.data)
    ws, _ = writer.writers_from_configs(writer.load_writer_configs(env=env), env=env)
    tower = next(
        (
            w
            for w in ws
            if w.name == a.tower and callable(getattr(w, "write_in_parts", None))
        ),
        None,
    )
    if tower is None:
        print(f"no writer named {a.tower} is configured as a tower")
        return 2
    if a.hold:
        tower.cfg["hold_file"] = a.hold
    tower.patient = True  # this trial waits its turn behind a live build
    corpus = gates.Corpus(a.repo)
    print(
        f"build {bid}  teaching {len(teaching)} characters  rules {len(rules)} characters"
    )
    t0 = time.time()
    results, tried = writer.staged_out(
        tower,
        prompt,
        writer.TOWER_WAIT_SECONDS,
        {
            "teaching": teaching,
            "rules": rules,
            "corpus": corpus,
            "emailed": "ARRIVED BY EMAIL" in rules,
            "bg_message": "BISHOP GWIN'S OWN MESSAGE" in rules,
        },
    )
    print("tower: {}".format(tried[0]["why"] if tried else "not asked"))
    if not results:
        return 1
    rec = results[0]
    rep = (rec.get("usage") or {}).get("staged") or {}
    print(
        "\n{:<12} {:>5} {:>7} {:>7} {:>8}  {}".format(
            "part", "tries", "in", "out", "seconds", "faults"
        )
    )
    for r in rep.get("parts") or []:
        print(
            "{:<12} {:>5} {:>7} {:>7} {:>8}  {}".format(
                r["part"],
                r["attempts"],
                r["input_tokens"],
                r["output_tokens"],
                r["seconds"],
                "MISSING " * bool(r.get("missing")) + "; ".join(r.get("problems") or [])
                or "sound",
            )
        )
    print(
        "\n{} calls, {} tokens in, {} tokens out, {} s in calls, {} s on the clock (window {})".format(
            rep.get("calls"),
            rep.get("input_tokens"),
            rep.get("output_tokens"),
            rep.get("seconds"),
            int(time.time() - t0),
            rep.get("num_ctx"),
        )
    )
    print(
        "parts that failed their check: {}".format(
            ", ".join(rep.get("failed") or []) or "none"
        )
    )
    print("parts missing: {}".format(", ".join(rep.get("missing") or []) or "none"))
    if rep.get("measured"):
        print("measured: {}".format(json.dumps(rep["measured"], sort_keys=True)))
    out_dir = os.path.join(a.data, "trials")
    os.makedirs(out_dir, exist_ok=True)
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    kept = {
        "build_id": bid,
        "at": stamp,
        "writer": rec["writer"],
        "model_label": rec.get("model_label"),
        "staged": rep,
        "error": rec.get("error"),
        "elapsed_ms": rec.get("elapsed_ms"),
    }
    if rec["ok"]:
        band = lambda m: gates.node_band_gates(m, repo=a.repo, node=a.node)
        obj, g, mended, edited = judge(rec["text"], teaching, corpus, band_gates=band)
        kept.update(body=obj, gate_results=g)
        print(
            "\nverdict: {}  placement: {}".format(
                obj.get("verdict"), obj.get("placement")
            )
        )
        print(f"the editor: {mended} quote(s) mended, {edited} edit(s)")
        print(
            "\n".join(gate_lines(g))
            if obj.get("verdict") == "lesson"
            else "not a lesson: no gate has anything to judge"
        )
        if a.faults:
            import lesson_builder as lb

            print("\n".join("  - " + ln for ln in lb.failure_lines(g, limit=60)))
    else:
        print("\nno draft: {}".format(rec.get("error")))
    path = os.path.join(out_dir, f"{bid[:8]}-{stamp}.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(kept, fh, indent=1)
    print(f"\nkept at {path}")
    return 0 if rec["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
