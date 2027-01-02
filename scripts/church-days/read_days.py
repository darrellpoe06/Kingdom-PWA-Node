#!/usr/bin/env python3
"""
read_days.py -- what the church has printed, read onto its days (DR-2630).

The office's month is one picture with a square for each day, and its events
are flyers. This reads both with Tesseract, on the machine it runs on: no
outside service, no cost. The month is read one square at a time, so the day
comes from where the square stands and never from a digit misread.

  read_days.py --site               read the church's website, print the list
  read_days.py --selftest           the rules below, on words already read
  read_days.py --month FILE Y M     one calendar picture

What a flyer's picture cannot say plainly is in known.json, read by eye, by the
picture's own name. A flyer nobody can date is named and left off: a day is
never guessed.

A flyer is a plan (DR-2698). The office may make one only to have it ready. So
what comes from a flyer alone, for a day still to come, goes out marked
"sure": false, and waits for the office to agree to it. What the church prints
on its own month is agreed already. What is past is only what the flyer said.
"""

import argparse
import calendar
import datetime as dt
import difflib
import io
import itertools
import json
import os
import re
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
# What a page, a picture or a reading can fail with. Anything else is a fault in this file, and stops the run.
FAULTS = (OSError, ValueError, IndexError, subprocess.SubprocessError)
SITE = "https://www.thechurchofthelivinggod.com"
AGENT = {"User-Agent": "PoeTech-LoveCorner-Archive/1.0 (+https://poetech.us)"}
MONTHS = [m.lower() for m in calendar.month_name]
TIME = r"\d{1,2}:\d{2}\s?[AP]M"
# The weekly services are on the calendar already, from the church's own record.
STANDING = re.compile(
    r"^(worship|(the )?love corner worship|rap bible study|bible study|rap)$",
    re.IGNORECASE,
)
KEEP = {"na", "tlc", "rap", "ed", "bg", "ii", "iii", "ymca", "emeg", "e-meg", "cogic"}
SMALL = {"of", "the", "and", "a", "an", "in", "at", "to", "for", "with"}
WORDS = [
    "baptism",
    "communion",
    "anniversary",
    "fellowship",
    "ensemble",
    "meeting",
    "meetings",
    "classes",
    "nursery",
    "youth",
    "christian",
    "worship",
    "bible",
    "study",
    "office",
    "closed",
    "opens",
    "carle",
    "mobile",
    "national",
    "assembly",
    "staff",
    "women's",
    "men's",
    "service",
    "christmas",
    "easter",
    "sweater",
    "celebration",
    "hospitality",
    "deacons",
    "mission",
    "brothers",
    "bonding",
    "king's",
    "kids",
    "café",
    "zoom",
    "sanctuary",
    "rehearsal",
    "revival",
    "conference",
    "picnic",
]


def clock(words):
    """'40:30 PM' is a 1 read as a 4. An hour no clock has is put right only that way, else dropped."""
    m = re.match(r"(\d{1,2}):(\d{2})\s?([AP])M", words, re.IGNORECASE)
    if not m:
        return ""
    hour, minute = int(m.group(1)), int(m.group(2))
    if 40 <= hour <= 42:
        hour -= 30
    return (
        f"{hour}:{minute:02d} {m.group(3).upper()}M"
        if 1 <= hour <= 12 and minute < 60
        else ""
    )


def spell(word):
    bare = re.sub(r"[^a-zé'’-]", "", word.lower()).replace("’", "'")
    if len(bare) < 5 or bare in WORDS:
        return word
    near = difflib.get_close_matches(bare, WORDS, 1, 0.85)
    return near[0].upper() if near else word


def titled(text):
    out = []
    for i, w in enumerate(text.split()):
        low = w.lower()
        bare = re.sub(r"[^a-z-]", "", low)
        if bare in KEEP:
            out.append(w.upper())
        elif i and bare in SMALL:
            out.append(low)
        else:
            out.append(
                re.sub(
                    r"(^|[\s(/-])([a-zé])",
                    lambda m: m.group(1) + m.group(2).upper(),
                    low,
                )
            )
    return (
        " ".join(out)
        .replace("’", "'")
        .replace("Ed Classes", "Education classes")
        .replace("Cafe", "Café")
        .replace("Office Closed", "Office closed")
        .replace("Office Opens", "Office opens")
    )


def event(words, when):
    """One line of a square: its name, its time, and the room if it says one."""
    words = re.sub(r"[*~|_<>“”\"]+", " ", words)
    words = " ".join(spell(w) for w in words.split()).strip(" -–—.,:&")
    place = ""
    for room in ("café", "cafe", "zoom", "sanctuary"):
        m = re.search(r"(^|[\s-]+)" + room + r"\b", words, re.IGNORECASE)
        if m:
            place = {
                "cafe": "Café",
                "café": "Café",
                "zoom": "Zoom",
                "sanctuary": "Sanctuary",
            }[room]
            words = (words[: m.start()] + " " + words[m.end() :]).strip(" -–—.,:&")
    words = re.sub(r"\s+", " ", words)
    if len(re.sub(r"[^A-Za-z]", "", words)) < 4 or STANDING.match(words):
        return None
    # A square with a picture in it reads as scraps. Scraps are not a name: three in ten short or strange words, and it is left off.
    bits = words.split()
    odd = [
        w
        for w in bits
        if not re.fullmatch(
            r"[A-Za-zé][A-Za-zé'’.&/-]*|&|\d{1,4}(ST|ND|RD|TH)?", w, re.IGNORECASE
        )
        or (
            len(w) < 3
            and w.lower() not in SMALL | KEEP | {"&", "vs"}
            and not w.isdigit()
        )
    ]
    if len(odd) > len(bits) * 0.3:
        return None
    return {"title": titled(words), "time": when, "place": place}


def square(text, number=None):
    """The words of one square, as its events."""
    lines = [x.strip() for x in text.splitlines() if x.strip()]
    if number is not None and lines and re.fullmatch(r"\W*[\dilIoO]{1,2}\W*", lines[0]):
        lines = lines[1:]
    flat = " ".join(lines)
    flat = re.sub(rf"({TIME})\s*[&-]\s*(?={TIME})", r"\1 ", flat, flags=re.IGNORECASE)
    out = []
    parts = re.split(f"({TIME})", flat, flags=re.IGNORECASE)
    before = parts[0]
    found = [("", before)] if before.strip() else []
    i = 1
    while i < len(parts):
        when, words = clock(parts[i]), parts[i + 1] if i + 1 < len(parts) else ""
        found.append((when, words))
        i += 2
    for when, words in found:
        words = words.strip(" -–—&*")
        # What stands every Sunday is taken by name, and what is left of the square is what is special about that day.
        m = re.search(
            r"CHRISTIAN\s+ED\s+CLASSES(\s*\(ADULTS[^)]*\))?", words, re.IGNORECASE
        )
        if m:
            out.append(
                {
                    "title": "Christian Education classes",
                    "time": when,
                    "place": "",
                    "note": "Adults 1 and 2",
                }
            )
            words = words[: m.start()] + " " + words[m.end() :]
        m = re.search(
            r"(WORSHIP\s+)?NURSERY\s*&?\s*YOUTH\s+CLASSES(\s*\([^)]*\))?",
            words,
            re.IGNORECASE,
        )
        if m:
            out.append(
                {
                    "title": "Nursery and youth classes",
                    "time": when,
                    "place": "",
                    "note": "Kindergarten to teens",
                }
            )
            rest = event(words[: m.start()] + " " + words[m.end() :], "")
        else:
            rest = event(words, when)
        if rest:
            out.append(rest)
    return out


def standing_meetings(text, year, month):
    """'3RD SUNDAY MEETINGS: 12:30 PM -DEACONS -HOSPITALITY' in an empty square: put on that Sunday."""
    flat = " ".join(text.split())
    m = re.match(
        rf"\W*([1-5])\S{{0,3}}\s+SUNDAY\s+MEETINGS?:?\s*({TIME})(.*)",
        flat,
        re.IGNORECASE,
    )
    if not m:
        return []
    sundays = [
        d
        for d in range(1, calendar.monthrange(year, month)[1] + 1)
        if dt.date(year, month, d).weekday() == 6
    ]
    nth = int(m.group(1)) - 1
    if nth >= len(sundays):
        return []
    day = dt.date(year, month, sundays[nth]).isoformat()
    names = [
        event(x, clock(m.group(2)))
        for x in re.split(r"(?:^|\s)[-–]", m.group(3))
        if x.strip()
    ]
    return [dict(e, day=day, title=e["title"] + " meeting") for e in names if e]


def read_words(image):
    b = io.BytesIO()
    image.save(b, "PNG")
    r = subprocess.run(
        ["tesseract", "-", "-", "--psm", "6"],
        input=b.getvalue(),
        capture_output=True,
        timeout=90,
        check=False,
    )
    return r.stdout.decode("utf-8", "replace")


def read_month(data, year, month):
    """The office's month, a square at a time."""
    import numpy as np
    from PIL import Image

    page = Image.open(io.BytesIO(data)).convert("L")
    dark = np.array(page) < 110

    def lines(share, need):
        out, i = [], 0
        while i < len(share):
            if share[i] < need:
                i += 1
                continue
            j = i
            while j < len(share) and share[j] >= need:
                j += 1
            out.append((i + j) // 2)
            i = j
        return out

    rows = lines(dark.mean(1), 0.75)
    weeks = []
    for top, bottom in itertools.pairwise(rows):
        if bottom - top < page.height * 0.05:
            continue
        cols = lines(dark[top + 3 : bottom - 3].mean(0), 0.85)
        if len(cols) == 8:
            weeks.append((top, bottom, cols))
    first = (dt.date(year, month, 1).weekday() + 1) % 7
    days = calendar.monthrange(year, month)[1]
    if len(weeks) < 4 or len(weeks) * 7 < first + days - 7:
        raise ValueError(f"that does not read as a month: {len(weeks)} weeks")
    out = []
    for w, (top, bottom, cols) in enumerate(weeks):
        for c in range(7):
            cell = page.crop((cols[c] + 3, top + 3, cols[c + 1] - 2, bottom - 2))
            scale = max(1, round(560 / max(1, cell.width)))
            text = read_words(
                cell.resize((cell.width * scale, cell.height * scale), Image.LANCZOS)
            )
            n = w * 7 + c - first + 1
            if 1 <= n <= days:
                day = dt.date(year, month, n).isoformat()
                out += [dict(e, day=day) for e in square(text, n)]
            else:
                out += standing_meetings(text, year, month)
                after = dt.date(year, month, 1) + dt.timedelta(days=n - 1)
                if n > days and re.search(r"OFFICE\s+CLOSED", text, re.IGNORECASE):
                    out.append(
                        {
                            "title": "Office closed",
                            "time": "",
                            "place": "",
                            "day": after.isoformat(),
                        }
                    )
    return out


def other_years(day):
    """The other years near it when the same date falls on the same weekday: why a weekday alone proves no year."""
    return [
        y
        for y in range(day.year - 11, day.year)
        if not (day.month == 2 and day.day == 29 and not calendar.isleap(y))
        and dt.date(y, day.month, day.day).weekday() == day.weekday()
    ]


def flyer_day(text, name, today, past=False):
    """The day a flyer is for, when it says one and nothing on it disagrees: (day, time, how we know). (None, '', '') when not.

    `past`: it stands on the page of what has been, so no day of it is still to come.
    """
    when = re.search(TIME, text, re.IGNORECASE)
    when = clock(when.group(0)) if when else ""
    flat = " ".join(text.split())
    hit = re.search(
        r"(?:(SUN|MON|TUES|WEDNES|THURS|FRI|SATUR)DAY\W{0,4})?\b("
        + "|".join(MONTHS[1:])
        + r")\W{1,4}(\d{1,2})(?:ST|ND|RD|TH)?\b(?:\W{1,3}(20\d{2}))?",
        flat,
        re.IGNORECASE,
    )
    week = ["MON", "TUES", "WEDNES", "THURS", "FRI", "SATUR", "SUN"]

    def agrees(d):
        """What is printed on it says the same day."""
        return not hit or (
            (MONTHS.index(hit.group(2).lower()), int(hit.group(3))) == (d.month, d.day)
            and (not hit.group(1) or week[d.weekday()] == hit.group(1).upper())
            and (not hit.group(4) or int(hit.group(4)) == d.year)
        )

    m = re.search(r"(?:^|[-_])(\d{2})(\d{2})(20\d{2})(?=[-_.]|$)", name)
    if m and 1 <= int(m.group(1)) <= 12:
        try:
            d = dt.date(int(m.group(3)), int(m.group(1)), int(m.group(2)))
        except ValueError:
            d = None
        if d and agrees(d):
            return d.isoformat(), when, "The picture's own name has the whole date."
        if d:
            return None, when, ""  # its name and its words say two different days
    if not hit:
        return None, when, ""
    month, number = MONTHS.index(hit.group(2).lower()), int(hit.group(3))
    if hit.group(4):
        try:
            d = dt.date(int(hit.group(4)), month, number)
        except ValueError:
            return None, when, ""
        return (
            (d.isoformat(), when, "The year is printed on it.")
            if agrees(d)
            else (None, when, "")
        )
    # With no year printed, the weekday has to say which one it is, and it is the one nearest to now.
    fits = []
    for y in range(today.year - 3, today.year + 2):
        try:
            d = dt.date(y, month, number)
        except ValueError:
            continue
        if (
            hit.group(1)
            and agrees(d)
            and (d < today if past else d <= today + dt.timedelta(days=300))
        ):
            fits.append(d)
    if not fits:
        return None, when, ""
    d = min(fits, key=lambda x: abs((x - today).days))
    same = [str(y) for y in other_years(d)]
    return (
        d.isoformat(),
        when,
        f"No year is printed on it. {calendar.month_name[month]} {number} is a {calendar.day_name[d.weekday()]} in {d.year}"
        + (f", and was in {' and '.join(same)} too." if same else "."),
    )


def flyer_name(path):
    name = re.sub(
        r"(_orig|_\d)?\.[a-z]+$", "", path.split("/")[-1], flags=re.IGNORECASE
    )
    name = re.sub(
        r"[-_](\d{6,8}|\d{1,2}|x|in|landscaped|flyer|final|copy|orig|image|web)(?=[-_]|$)",
        "",
        name,
        flags=re.IGNORECASE,
    )
    return titled(re.sub(r"[-_]+", " ", name).replace(" s ", "'s ").strip())


def study_sheet(text, path):
    """The week's Bible study points, as words: { day, title, passage, points }, or None when it does not read as one."""
    lines = [re.sub(r"[_—=~]{2,}|[|]", " ", x).strip() for x in text.splitlines()]
    lines = [x for x in lines if len(re.sub(r"[^A-Za-z0-9]", "", x)) > 1]
    m = re.search(r"(\d{1,2})-(\d{1,2})-(20\d{2})", path.split("/")[-1])
    if not m:
        return None
    day = dt.date(int(m.group(3)), int(m.group(1)), int(m.group(2))).isoformat()
    points, title, passage, preached = [], "Bible Study", "", ""
    for x in lines:
        n = re.match(r"(\d{1,2})\s*[.)]\s+(.{3,})", x)
        if n and int(n.group(1)) == len(points) + 1:
            points.append(n.group(2))
            continue
        if points:
            points[-1] += " " + x  # a point that runs to a second line
            continue
        if re.search(r"BIBLE STUDY", x, re.IGNORECASE):
            title = re.split(r"\s[^\w\s(]{1,2}\s|\s\d", x)[0].strip()
        at = re.search(
            r"((?:[1-3]\s)?[A-Z][a-z]+(?:\s(?:of|the)\s[A-Z][a-z]+)*\s\d{1,3}:\d{1,3}(?:\s?[-–]\s?\d{1,3})?)",
            x,
        )
        if at:
            passage = at.group(1).replace("–", "-")
        was = re.search(r"FROM\s+(\d{1,2})-(\d{1,2})-(20\d{2})", x, re.IGNORECASE)
        if was:
            preached = dt.date(
                int(was.group(3)), int(was.group(1)), int(was.group(2))
            ).isoformat()
    points = [re.sub(r"\s+", " ", p).strip(" -") for p in points]
    if len(points) < 2:
        return None
    points = [p[0].upper() + p[1:].lower() if p.isupper() else p for p in points]
    names = [
        "nehemiah",
        "god",
        "jesus",
        "christ",
        "yahweh",
        "lord",
        "moses",
        "david",
        "paul",
        "peter",
        "john",
        "abraham",
        "jacob",
        "joseph",
        "joshua",
        "elijah",
        "elisha",
        "daniel",
        "esther",
        "ruth",
        "israel",
        "jerusalem",
        "holy",
        "spirit",
        "bible",
        "word",
    ]
    points = [
        p[0]
        + re.sub(
            r"\b(" + "|".join(names) + r")\b", lambda w: w.group(0).capitalize(), p[1:]
        )
        for p in points
    ]
    speaker = "Senior Bishop Lloyd E. Gwin" if re.search(r"Gwin", text) else ""
    return {
        "day": day,
        "title": title,
        "passage": passage,
        "preached_on": preached,
        "speaker": speaker,
        "points": points,
        "picture": path,
    }


def get(url, binary=False):
    with urllib.request.urlopen(
        urllib.request.Request(url, headers=AGENT), timeout=30
    ) as r:
        data = r.read(12 * 1024 * 1024 + 1)
    if len(data) > 12 * 1024 * 1024:
        raise ValueError("too big")
    return data if binary else data.decode("utf-8", "replace")


def pictures(html):
    html = html.replace("\\/", "/")
    out = re.findall(
        r"/uploads/\d/\d/\d/\d/\d+/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|gif|webp)",
        html,
        re.IGNORECASE,
    )
    for show in re.split(r"wSlideshow\.render\(", html)[1:]:
        out += [
            "/uploads/" + p
            for p in re.findall(
                r'"url":"([0-9/]+/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|gif|webp))"',
                show[:60000].split("</script>")[0],
                re.IGNORECASE,
            )
        ]
    skip = re.compile(
        r"/published/icons8|/editor/|/background-images/|na-logo", re.IGNORECASE
    )
    return [p for i, p in enumerate(out) if p not in out[:i] and not skip.search(p)]


def key_of(e):
    words = re.sub(r"[^a-z0-9]+", "-", e["title"].lower()).strip("-")
    return "day:{}:{}".format(e["day"], words)[:200]


def put_together(events, seen=None):
    """One of each: the calendar's line and the flyer for the same event become one, with the flyer on it."""
    common = {
        "the",
        "a",
        "an",
        "and",
        "of",
        "in",
        "at",
        "our",
        "church",
        "service",
        "worship",
        "celebration",
        "praise",
        "annual",
        "day",
        "meeting",
    }

    def telling(s):
        return {
            w
            for w in re.sub(r"['’]", "", s.lower()).replace("-", " ").split()
            if w not in common
        }

    out = []
    for e in events:
        twin = None
        for o in out:
            a, b = telling(o["title"]), telling(e["title"])
            if o["day"] == e["day"] and a and b and (a <= b or b <= a):
                twin = o
                break
        if twin is None:
            out.append(dict(e))
            continue
        for k in ("time", "place", "note", "picture", "last"):
            if e.get(k) and not twin.get(k):
                twin[k] = e[k]
        # Told by the church's own month as well as by a flyer: the month settles it.
        if "sure" in twin and "sure" not in e:
            del twin["sure"]
            twin["proof"] = e.get("proof", "")
            twin["found_in"] = e.get("found_in", twin.get("found_in"))
    for e in out:
        e["key"] = key_of(e)
    return out


def a_plan(e, today):
    """From a flyer alone, for a day still to come: the office has to agree to it first."""
    if e["day"] >= today.isoformat():
        e["sure"] = False
        e["proof"] = (
            "It comes from a flyer, and the church's own month does not have it. "
            + (e.get("proof") or "")
        ).strip()
    return e


def known():
    path = os.path.join(HERE, "known.json")
    return (
        json.load(open(path, encoding="utf-8"))
        if os.path.exists(path)
        else {"flyers": {}, "days": []}
    )


def read_site(today):
    told, events = known(), []
    not_dated, trouble = [], []
    try:
        for p in pictures(get(SITE + "/calendar.html")):
            m = re.search(
                r"(\d{1,2})-(" + "|".join(MONTHS[1:]) + r")-(20\d{2})", p, re.IGNORECASE
            ) or re.search(
                r"()(" + "|".join(MONTHS[1:]) + r")[-_]?(20\d{2})", p, re.IGNORECASE
            )
            if not m:
                continue
            year, month = int(m.group(3)), MONTHS.index(m.group(2).lower())
            found = read_month(get(SITE + p, True), year, month)
            events += [
                dict(
                    e,
                    found_in=f"the church calendar for {calendar.month_name[month]} {year}",
                    proof=f"The church printed it on its own calendar for {calendar.month_name[month]} {year}.",
                )
                for e in found
            ]
    except FAULTS as e:  # the flyers are still read, and the run says what was not
        trouble.append(f"calendar: {e}")
    for page in ("/current-events.html", "/previous-events.html"):
        try:
            paths = pictures(get(SITE + page))
        except FAULTS as e:
            trouble.append(f"{page}: {e}")
            continue
        for p in paths:
            name = re.sub(r"(_orig|_\d)?\.[a-z]+$", "", p.split("/")[-1].lower())
            if name in told["flyers"]:
                continue
            try:
                from PIL import Image

                text = read_words(
                    Image.open(io.BytesIO(get(SITE + p, True))).convert("L")
                )
            except FAULTS as e:
                trouble.append(f"{name}: {e}")
                continue
            day, when, proof = flyer_day(
                text, name, today, past=page.startswith("/previous")
            )
            if day:
                events.append(
                    a_plan(
                        {
                            "title": flyer_name(p),
                            "day": day,
                            "time": when,
                            "place": "",
                            "picture": p,
                            "found_in": "its flyer",
                            "proof": proof,
                        },
                        today,
                    )
                )
            else:
                not_dated.append(name)
    for f in told["flyers"].values():
        if f.get("day"):
            events.append(a_plan(dict(f, found_in="its flyer"), today))
    events += [
        dict(e, found_in=e.get("found_in", "the church calendar")) for e in told["days"]
    ]
    sheets = []
    try:
        from PIL import Image

        for p in pictures(get(SITE + "/bible-study-class-points1.html")):
            if re.search(r"\d{1,2}-\d{1,2}-20\d{2}", p.split("/")[-1]):
                one = study_sheet(
                    read_words(
                        Image.open(io.BytesIO(get(SITE + p, True))).convert("L")
                    ),
                    p,
                )
                if one:
                    sheets.append(one)
                else:
                    trouble.append("the study sheet did not read: " + p.split("/")[-1])
    except FAULTS as e:
        trouble.append(f"study sheet: {e}")
    return {
        "things": put_together(events),
        "sheets": sheets,
        "not_dated": not_dated,
        "trouble": trouble,
    }


def selftest():
    def names(text, n=1):
        return [(e["title"], e["time"], e["place"]) for e in square(text, n)]

    assert names("2\n9:00 AM-\nCARLE\nMOBILE\n1:00 PM &\n6:00 PM RAP\nBIBLE STUDY") == [
        ("Carle Mobile", "9:00 AM", "")
    ]
    assert names("8\n9:00 AM\nNA MEETING -\nCAFE") == [
        ("NA Meeting", "9:00 AM", "Café")
    ]
    sunday = "6\n9:30 AM CHRISTIAN\nED CLASSES\n(ADULTS 1 & 2)\n11:00 AM WORSHIP\nNURSERY & YOUTH\nCLASSES (K-TEENS)\nRAPTISM"
    assert names(sunday) == [
        ("Christian Education classes", "9:30 AM", ""),
        ("Nursery and youth classes", "11:00 AM", ""),
        ("Baptism", "", ""),
    ], names(sunday)
    assert names(
        "31\n7:30 PM\nOFFICE OPENS\n**40:30 PM**\nNEW YEAR’S\nEVE WORSHIP\nCELEBRATION"
    ) == [
        ("Office opens", "7:30 PM", ""),
        ("New Year's Eve Worship Celebration", "10:30 PM", ""),
    ]
    assert names("14\n7:30 PM - ZOOM\nNATIONAL\nASSEMBLY\nMEETING") == [
        ("National Assembly Meeting", "7:30 PM", "Zoom")
    ]
    assert names("5") == [] and names("ii") == [] and names("-") == []
    assert names("25\nMe yew\n. < ~y\nMery,\nChusinas\n“ <\na s —,") == [], (
        "a picture is not an event"
    )
    assert clock("77:10 PM") == "" and clock("12:30 PM") == "12:30 PM"
    third = standing_meetings(
        "3°° SUNDAY MEETINGS:\n12:30 PM\n-DEACONS\n-HOSPITALITY", 2026, 12
    )
    assert [(e["day"], e["title"], e["time"]) for e in third] == [
        ("2026-12-20", "Deacons meeting", "12:30 PM"),
        ("2026-12-20", "Hospitality meeting", "12:30 PM"),
    ], third
    now = dt.date(2026, 12, 31)
    assert flyer_day("THURSDAY, DECEMBER : 31ST 10:30 PM", "new-year-s-eve-2.jpg", now)[
        :2
    ] == ("2026-12-31", "10:30 PM")
    assert flyer_day("JOIN US JULY 4TH", "x.jpg", now)[0] is None, (
        "no year and no weekday is not a day"
    )
    assert flyer_day("FRIDAY, JULY 4TH", "x.jpg", now)[0] == "2025-07-04"
    assert flyer_day("", "battle-cry-sunday-11092025-x.jpg", now)[0] == "2025-11-09"
    # The same weekday comes round again: January 3 was a Sunday in 2021, and is one in 2027. That is said, never taken for proof.
    old = flyer_day("FREE HAIRCUTS SUNDAY, JANUARY 3RD 12:30 PM", "x.jpg", now)
    assert old[0] == "2027-01-03" and "2021" in old[2], old
    assert flyer_day("SUNDAY, JANUARY 3RD", "x.jpg", now, past=True)[0] is None, (
        "what stands with what has been is never still to come"
    )
    assert flyer_day("SUNDAY, NOVEMBER 9TH", "x-11102025-.jpg", now)[0] is None, (
        "its name and its words disagree"
    )
    assert flyer_day("FRIDAY, JULY 4TH, 2026", "x.jpg", now)[0] is None, (
        "July 4, 2026 was a Saturday"
    )
    plan = a_plan(
        {"title": "Chess Night", "day": "2027-01-22", "picture": "/uploads/c.jpg"}, now
    )
    assert plan["sure"] is False, "a flyer alone is a plan"
    assert "sure" not in a_plan({"title": "Was", "day": "2026-12-01"}, now)
    both = put_together(
        [
            dict(plan),
            {"title": "Chess Night", "day": "2027-01-22", "proof": "printed"},
        ]
    )
    assert len(both) == 1 and "sure" not in both[0] and both[0]["picture"], (
        "the church's own month settles it"
    )
    one = put_together(
        [
            {
                "title": "New Year's Eve Worship Celebration",
                "day": "2026-12-31",
                "time": "10:30 PM",
                "place": "",
            },
            {
                "title": "New Year's Eve",
                "day": "2026-12-31",
                "time": "10:30 PM",
                "place": "",
                "picture": "/uploads/x.jpg",
            },
        ]
    )
    assert len(one) == 1 and one[0]["picture"] == "/uploads/x.jpg", one
    sheet = study_sheet(
        "Reflections and Praise (RAP) Bible Study © 12-30-2026\nPoints From 12-27-2026 * Nehemiah 6:1-3 (NKJV)+ Senior Bishop Lloyd E. Gwin\n"
        "1. NEHEMIAH CHOSE PRAYER OVER PERIL\n________\n2. PLAN WHILE YOU PRAY\n4. DON’T LET THE OPPOSITION INTERRUPT YOUR\nMISSION!",
        "/uploads/12-30-2026-rap-bible-study-quiz_orig.jpg",
    )
    assert (
        sheet["points"][0] == "Nehemiah chose prayer over peril"
        and len(sheet["points"]) == 2
    ), sheet
    assert (sheet["title"], sheet["passage"], sheet["preached_on"]) == (
        "Reflections and Praise (RAP) Bible Study",
        "Nehemiah 6:1-3",
        "2026-12-27",
    ), sheet
    assert study_sheet("nothing here", "/uploads/12-30-2026-x.jpg") is None
    print("church-days: SELFTEST PASS")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--site", action="store_true")
    p.add_argument("--selftest", action="store_true")
    p.add_argument("--month", nargs=3)
    a = p.parse_args()
    if a.selftest:
        return selftest()
    if a.month:
        with open(a.month[0], "rb") as f:
            found = read_month(f.read(), int(a.month[1]), int(a.month[2]))
        print(json.dumps(found, indent=1, ensure_ascii=False))
        return None
    if a.site:
        out = read_site(dt.datetime.now(tz=dt.UTC).date())
        print(json.dumps(out, ensure_ascii=False))
        said = [
            "Read {} events, {} with a flyer, and {} study sheet(s).".format(
                len(out["things"]),
                sum(1 for t in out["things"] if t.get("picture")),
                len(out["sheets"]),
            )
        ]
        said += ["No day on it that could be read: " + n for n in out["not_dated"]] + [
            "Did not read: " + n for n in out["trouble"]
        ]
        print("\n".join(said), file=sys.stderr)
        # Nothing read at all is a fault, never an empty church.
        sys.exit(0 if out["things"] else 1)
    p.print_help()
    return None


if __name__ == "__main__":
    main()
