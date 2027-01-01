#!/usr/bin/env python3
"""
church_days_file.py -- what Ari read, put on its days by the house (DR-2630).

Runs ON THE NAS. Takes the list read_days.py printed and hands it to the
database the app reads, through kong on 127.0.0.1 with the box's own service
key: calendar_gather() for the days, study_sheet_put() for the week's study.
Those two decide the rest: what a person changed is left alone, and what a
person took off is never put back. Stdlib only.

    python3 church_days_file.py days.json
    python3 church_days_file.py --selftest
"""
import json
import sys

from church_archive_keep import SUPA_ENV, call, env_value

MOST = 2000


def calls_for(got):
    """The calls to make, [(name, body)], or a ValueError that says why not."""
    things = got.get("things") if isinstance(got, dict) else None
    if not isinstance(things, list) or not things:
        raise ValueError("nothing was read, so nothing is filed")
    if len(things) > MOST:
        raise ValueError("more events than a church has")
    out = [("calendar_gather", {"p_slug": "colg", "p_things": things})]
    for sheet in got.get("sheets") or []:
        out.append(("study_sheet_put", {"p_church": "colg", "p_sheet": sheet}))
    return out


def main(path):
    with open(path, encoding="utf-8") as f:
        got = json.load(f)
    with open(SUPA_ENV, encoding="utf-8") as f:
        key = env_value(f.read(), "SERVICE_ROLE_KEY")
    if not key:
        print("NOT READ: no service key on this box")
        return 1
    bad = 0
    for name, body in calls_for(got):
        status, answer = call("POST", "/rest/v1/rpc/" + name, key, body)
        text = answer.decode("utf-8", "replace")[:200]
        if status in (200, 204):
            print("filed: {} {}".format(name, text))
        else:
            bad += 1
            print("NOT READ: {} answered {} {}".format(name, status, text))
    for n in (got.get("not_dated") or [])[:20]:
        print("not read: no day on it that could be read: {}".format(n))
    for n in (got.get("trouble") or [])[:20]:
        print("not read: {}".format(n))
    return 1 if bad else 0


def selftest():
    made = calls_for({"things": [{"key": "k"}], "sheets": [{"day": "2026-12-30"}]})
    assert [m[0] for m in made] == ["calendar_gather", "study_sheet_put"]
    assert made[0][1]["p_slug"] == "colg"
    for wrong in ({}, {"things": []}, {"things": [1] * (MOST + 1)}):
        try:
            calls_for(wrong)
        except ValueError:
            continue
        raise AssertionError("an empty reading was filed")
    print("church-days-file: SELFTEST PASS")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest()
    else:
        sys.exit(main(sys.argv[1]))
