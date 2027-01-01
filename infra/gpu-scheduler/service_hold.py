#!/usr/bin/env python3
"""
service_hold.py -- the church's computers belong to the service, and the house
knows when one is (DR-2633, DR-0012).

Darrell, 2027-01-01: "we were never to impact the live stream... figure out what
happened and make sure that never happens again."

WHAT HAPPENED. The switch every one of our jobs obeys, state/STREAMING_HOLD, was
a file a person had to remember. It was left on for a month in July, cleared in
August, and never put on again. Nothing read the calendar.

WHAT THIS DOES, on the house's own 15-minute clock, with no AI in it:
  1. reads the church's own calendar (community_calendar, 0488) from the box;
  2. puts the switch on from three hours before anything at the church until
     four hours after it starts (or two after it ends), and a thing with no
     hour holds nothing, since a stream is seen by itself (live_eye.py, DR-2653); Sunday and Wednesday are always held, calendar or none;
  3. takes off only what it put on, or a person's that is a day old, so a
     forgotten switch can never again teach everybody to ignore it;
  4. leaves a stamp. A stamp that is old or says the calendar was not read means
     HELD to whoever asks: not knowing is never a yes.

    python3 service_hold.py            # one look
    python3 service_hold.py --selftest
"""

import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, "state")
HOLD = "STREAMING_HOLD"
STAMP = "SERVICE_CALENDAR.json"
BY_CALENDAR = "calendar: "
STALE_SECONDS = 2 * 3600
PERSON_SECONDS = 24 * 3600
BEFORE, AFTER_START, AFTER_END = (
    timedelta(hours=3),
    timedelta(hours=4),
    timedelta(hours=2),
)
# A day the office is closed has nothing on at the church: nothing to hold for (DR-2653).
CLOSED = re.compile(r"\bclosed\b|\bcancell?ed\b", re.I)
# Monday is 0. The services that are always on, whatever the calendar says or fails to say.
WEEKLY = {
    6: [("08:00", "15:00", "Sunday service")],
    2: [("16:00", "22:30", "Wednesday Bible study")],
}


def chicago(utc):
    """Wall time at the church for an aware UTC time; the house's Python may have no zone files."""

    def nth(y, m, n):
        first = datetime(y, m, 1)
        return 1 + (6 - first.weekday()) % 7 + 7 * (n - 1)

    naive = utc.astimezone(timezone.utc).replace(tzinfo=None)
    on = datetime(naive.year, 3, nth(naive.year, 3, 2), 8)
    off = datetime(naive.year, 11, nth(naive.year, 11, 1), 7)
    return naive - timedelta(hours=5 if on <= naive < off else 6)


def clock_of(words):
    """'10:30 PM' or '22:30' -> (22, 30); None when it is not a time."""
    m = re.match(
        r"\s*(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([AaPp])?\.?[Mm]?", words or ""
    )
    if not m or (not m.group(2) and not m.group(3)):
        return None
    h, mi = int(m.group(1)), int(m.group(2) or 0)
    if m.group(3):
        h = h % 12 + (12 if m.group(3).lower() == "p" else 0)
    return (h, mi) if h < 24 and mi < 60 else None


def falls_on(thing, day):
    """Is this on `day`? Repeats and runs of days included."""
    try:
        first = datetime.strptime(thing["day"], "%Y-%m-%d").date()
    except (KeyError, TypeError, ValueError):
        return False
    if day < first or day.isoformat() in (thing.get("skips") or []):
        return False
    rep = thing.get("repeats") or "none"
    if rep == "none":
        m = re.search(r"Through: (\d{4}-\d{2}-\d{2})", thing.get("detail") or "")
        return first <= day and day.isoformat() <= (
            m.group(1) if m else first.isoformat()
        )
    if thing.get("until") and day.isoformat() > thing["until"]:
        return False
    if rep in ("weekly", "biweekly"):
        return (day - first).days % (7 if rep == "weekly" else 14) == 0
    if rep == "monthly":
        return day.day == first.day
    return (day.month, day.day) == (first.month, first.day)


def spans(things, now):
    """[(from, to, name)] in church time, for yesterday, today and tomorrow."""
    out = []
    for back in (-1, 0, 1):
        day = (now + timedelta(days=back)).date()
        at = lambda c, d=day: datetime(d.year, d.month, d.day, c[0], c[1])
        for a, b, name in WEEKLY.get(day.weekday(), []):
            out.append((at(clock_of(a)), at(clock_of(b)), name))
        for t in things:
            if t.get("off") or CLOSED.search(t.get("title") or ""):
                continue
            starts = t.get("starts_at")
            if starts:
                # The house runs an older Python, which does not read a trailing Z.
                begin = chicago(datetime.fromisoformat(starts.replace("Z", "+00:00")))  # noqa: FURB162
                if begin.date() != day:
                    continue
                end = begin + timedelta(minutes=t.get("minutes") or 0)
            elif falls_on(t, day):
                m = re.search(r"Time: ([^\n]+)", t.get("detail") or "")
                said = re.split(
                    r"\s*[\u2013-]\s*", t.get("clock") or (m.group(1) if m else "")
                )
                c, e = clock_of(said[0]), clock_of(said[1]) if len(said) > 1 else None
                if c is None:
                    continue  # a holiday or a day with no hour: a stream on it is seen by live_eye.py (DR-2653)
                begin, end = at(c), at(e) if e else at(c)
                if end < begin:
                    end += timedelta(days=1)
            else:
                continue
            out.append(
                (
                    begin - BEFORE,
                    max(begin + AFTER_START, end + AFTER_END),
                    t.get("title") or "an event",
                )
            )
    return out


def why_held(things, now):
    for a, b, name in spans(things or [], now):
        if a <= now <= b:
            return f"{name}, until {b:%Y-%m-%d %H:%M}"
    return "" if things is not None else "the church's calendar could not be read"


def settle(state, things, utc):
    """Put the switch where it belongs. Returns (held, words)."""
    path, now = os.path.join(state, HOLD), chicago(utc)
    os.makedirs(state, exist_ok=True)
    said = ""
    if os.path.exists(path):
        with open(path, encoding="utf-8", errors="replace") as f:
            said = f.read(400)
    mine = said.startswith(BY_CALENDAR)
    why = why_held(things, now)
    old = (
        os.path.exists(path)
        and not mine
        and utc.timestamp() - os.path.getmtime(path) > PERSON_SECONDS
    )
    if why and (mine or not said or old):
        with open(path, "w", encoding="utf-8") as f:
            f.write(f"{BY_CALENDAR}{why}. Written {now:%Y-%m-%d %H:%M}.\n")
    elif not why and (mine or old):
        os.remove(path)
    held = os.path.exists(path)
    stamp = {
        "at": utc.timestamp(),
        "read": things is not None,
        "held": held,
        "why": why or (said.strip() if held else ""),
    }
    tmp = os.path.join(state, STAMP + ".new")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(stamp, f)
    os.replace(tmp, os.path.join(state, STAMP))
    return held, stamp["why"] or "nothing at the church now"


def held_for_service(state=STATE, now=None, hold_file=None):
    """'' when our work may use a church computer, else why not. Every road asks this; not knowing is a no."""
    hold = hold_file or os.path.join(state, HOLD)
    if os.path.exists(hold):
        return "the streaming hold is engaged: the towers are the stream's (DR-0012)"
    try:
        with open(os.path.join(os.path.dirname(hold), STAMP), encoding="utf-8") as f:
            stamp = json.load(f)
        age = (now if now is not None else datetime.now(timezone.utc).timestamp()) - float(
            stamp["at"]
        )
    except (OSError, ValueError, KeyError, TypeError):
        return "the streaming hold stands: nobody has looked at the church's calendar (DR-2633)"
    if age > STALE_SECONDS:
        return "the streaming hold stands: the church's calendar was last looked at too long ago (DR-2633)"
    return ""


def read_calendar(now):
    """What is at the church from yesterday to tomorrow, or None when it could not be read."""
    sys.path.insert(0, os.path.join(HERE, "..", "nas-church-archive"))
    from church_archive_keep import SUPA_ENV, call, env_value

    try:
        with open(SUPA_ENV, encoding="utf-8") as f:
            key = env_value(f.read(), "SERVICE_ROLE_KEY")
    except OSError:
        return None
    day = lambda n: (now + timedelta(days=n)).date().isoformat()
    status, body = call(
        "POST",
        "/rest/v1/rpc/community_calendar",
        key,
        {"p_slug": "colg", "p_from": day(-1), "p_to": day(1)},
    )
    try:
        got = json.loads(body) if status == 200 else None
    except ValueError:
        got = None
    return got if isinstance(got, list) else None


def stream_for_calendar(stream, things):
    """What to put on the calendar for a stream nobody put there, or None (DR-2653). A funeral, a concert, anything we send
    out is on its day, by its own name. Ari's own rules stand (calendar_gather, 0486): taken off by a person, it stays off."""
    try:
        begin = chicago(datetime.fromisoformat(stream["start"].replace("Z", "+00:00")))  # noqa: FURB162
    except (TypeError, KeyError, ValueError, AttributeError):
        return None
    if things is None or why_held(things, begin):
        return None  # something is on the calendar at that hour already, or the calendar could not be read
    return {
        "key": "stream-" + stream["id"],
        "title": stream["title"][:200],
        "day": begin.date().isoformat(),
        "time": begin.strftime("%I:%M %p").lstrip("0"),
        "note": "Streamed to the community.",
        "found_in": "our own channel",
    }


def keep_stream(things):
    """Look at our channel; file what the calendar does not have. Words safe for a public log."""
    import live_eye

    thing = stream_for_calendar(live_eye.stream_on(live_eye.channel_page()), things)
    if not thing:
        return "no stream the calendar does not have"
    sys.path.insert(0, os.path.join(HERE, "..", "nas-church-archive"))
    from church_archive_keep import SUPA_ENV, call, env_value

    with open(SUPA_ENV, encoding="utf-8") as f:
        key = env_value(f.read(), "SERVICE_ROLE_KEY")
    status, _ = call("POST", "/rest/v1/rpc/calendar_gather", key, {"p_slug": "colg", "p_things": [thing]})
    return "a stream was put on the calendar" if status in (200, 204) else "a stream could NOT be put on the calendar"


def main():
    utc = datetime.now(timezone.utc)
    things = read_calendar(chicago(utc))
    try:
        print("service-hold: " + keep_stream(things))
    except (OSError, ValueError, ImportError) as e:
        print("service-hold: a stream could NOT be looked for: " + type(e).__name__)
    held, _ = settle(STATE, things, utc)
    # Its reason stays in the stamp on the NAS: this line is read in public.
    print(
        "service-hold: {} (calendar {})".format(
            "HELD" if held else "free",
            "read" if things is not None else "NOT READ",
        )
    )
    return 0 if things is not None else 1


def selftest():
    import tempfile

    utc = lambda s: datetime.fromisoformat(s + "-06:00").astimezone(timezone.utc)
    eve = [
        {
            "title": "New Year's Eve service",
            "day": "2026-12-31",
            "detail": "Time: 10:30 PM",
        }
    ]
    held = lambda things, at: why_held(things, chicago(utc(at)))
    # The night it happened: a Thursday. Held from 7:30 PM, through midnight, free by 3 AM.
    assert not held(eve, "2026-12-31T18:00")
    assert held(eve, "2026-12-31T19:45") and held(eve, "2026-12-31T23:08")
    assert held(eve, "2027-01-01T01:30") and not held(eve, "2027-01-01T03:00")
    assert held([], "2027-01-03T10:45") and held([], "2027-01-06T19:00"), (
        "the weekly services need no calendar"
    )
    assert not held([], "2027-01-05T19:00") and held(None, "2027-01-05T19:00"), (
        "not read is held"
    )
    weekly = [
        {
            "title": "Choir",
            "day": "2027-01-01",
            "detail": "Time: 6:00 PM",
            "repeats": "weekly",
        }
    ]
    assert held(weekly, "2027-01-08T18:10") and not held(weekly, "2027-01-07T18:10")
    assert not held([{"title": "New Year's Day", "day": "2027-01-01"}], "2027-01-01T12:00"), (
        "a holiday with no hour holds nothing: a stream on it is seen by itself"
    )
    assert held(
        [{"title": "Movie", "starts_at": "2027-01-09T01:00:00+00:00", "minutes": 120}],
        "2027-01-08T20:00",
    )
    assert not held(
        [{"title": "Movie", "starts_at": "2027-01-09T01:00:00+00:00", "off": True}],
        "2027-01-08T20:00",
    )
    assert not held([{"title": "Office closed", "day": "2027-01-01"}], "2027-01-01T12:00"), (
        "a closed office is not a service"
    )
    funeral = {"id": "abcdefghijk", "title": "Homegoing Service", "start": "2027-01-08T17:00:12+00:00", "live": True}
    assert stream_for_calendar(funeral, []) == {
        "key": "stream-abcdefghijk",
        "title": "Homegoing Service",
        "day": "2027-01-08",
        "time": "11:00 AM",
        "note": "Streamed to the community.",
        "found_in": "our own channel",
    }, "a funeral nobody put on the calendar goes on its day"
    assert not stream_for_calendar({**funeral, "start": "2027-01-03T17:00:00+00:00"}, []), "Sunday service is there already"
    assert not stream_for_calendar(funeral, None) and not stream_for_calendar(None, [])
    with tempfile.TemporaryDirectory() as d:
        now = utc("2026-12-31T23:08")
        assert held_for_service(d, now.timestamp()), "nobody has looked: held"
        assert settle(d, eve, now)[0] and held_for_service(d, now.timestamp())
        later = utc("2027-01-01T04:00")
        assert not settle(d, eve, later)[0] and not held_for_service(
            d, later.timestamp()
        )
        assert held_for_service(d, later.timestamp() + STALE_SECONDS + 1), (
            "an old look is held"
        )
        path = os.path.join(d, HOLD)
        with open(path, "w") as f:
            f.write("a person, by hand\n")
        os.utime(path, (later.timestamp(), later.timestamp()))
        assert settle(d, eve, later + timedelta(hours=5))[0], "a person's switch stands"
        assert not settle(d, [], later + timedelta(hours=26))[0], (
            "and is not left on for a month"
        )
    print("service-hold: SELFTEST PASS")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest()
    else:
        sys.exit(main())
