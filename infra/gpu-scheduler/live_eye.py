#!/usr/bin/env python3
"""
live_eye.py -- the house sees a stream going out, and our AI gives way to it (DR-0012, DR-2653).

Darrell, 2027-01-01: "no matter what we had, we could tell when... and never let anything override a live
session, even if nobody was there." Then: "We're only measuring when the stream is happening specifically, using OBS."

ONE QUESTION: is a stream going out to the community right now? Two looks answer it, and a yes from either is a yes:
  1. OBS itself, on the livestream computer. It says whether it is streaming, in a few thousandths of a second.
  2. our own channel. YouTube's public page says a stream of ours is live, whatever machine or program sent it.
OBS left open, a full card, a presentation on the wall, or our own work is not a stream.

NO SWITCH, NO LIST OF DAYS, NO AI. Every road of ours that asks a church computer for work goes through urlopen()
here. It looks before it asks, keeps looking every second while the computer works, and cuts the line when a stream
starts. Our model lets go of the card when its line is cut. When the stream is over, our work comes back by itself.
If neither look can be made, the answer is no.

    python3 live_eye.py            # one look, in words safe for a public log
    python3 live_eye.py --selftest
"""

import base64
import contextlib
import hashlib
import http.client
import json
import os
import re
import socket
import struct
import sys
import threading
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, "state")
SEEN = "STREAM_SEEN.json"

CHANNEL_LIVE = "https://www.youtube.com/channel/UC821pJh7YR5llBNnWUJj-ZA/live"
OBS = ("100.72.5.90", 4455)
# When a password is set in OBS, it is put in this file on the house server, by a person, and is never in the repository.
OBS_WORD_FILE = os.path.join(STATE, "obs-word")
COMPUTERS = frozenset(
    (
        "192.168.1.73",
        "100.72.5.90",
        "livestream-main-pc",
        "192.168.1.75",
        "100.69.19.13",
        "tlcmediadpt",
    )
)
OBS_EVERY, CHANNEL_EVERY = 1.0, 20.0
# A stream that drops for a moment is still a stream: nothing of ours comes back until it has been quiet this long.
QUIET_SECONDS = 600


class LiveSession(OSError):
    """A stream is going out, or nobody could look. An OSError, so each road falls back as it does for a dark computer."""


def place(url):
    """True when this address is one of the church's computers."""
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    return (host if re.match(r"[\d.]+$", host) else host.split(".")[0]) in COMPUTERS


def channel_says(page):
    """True when the channel's page shows a stream live now, False when it shows none, None when it is not that page."""
    if not page or (
        "ytInitialData" not in page and "ytInitialPlayerResponse" not in page
    ):
        return None
    return bool(re.search(r'"isLiveNow"\s*:\s*true', page))


def stream_on(page):
    """The stream the channel's page shows, live now or set to come: {id, title, start, live}; None when it shows none."""
    told = re.search(r'"liveBroadcastDetails"\s*:\s*\{[^}]*\}', page or "")
    who = re.search(r'"videoDetails"\s*:\s*\{\s*"videoId"\s*:\s*"([\w-]{11})"\s*,\s*"title"\s*:\s*("(?:[^"\\]|\\.)*")', page or "")
    start = re.search(r'"startTimestamp"\s*:\s*"([^"]+)"', told.group(0)) if told else None
    if not (who and start) or '"endTimestamp"' in told.group(0):
        return None
    return {"id": who.group(1), "title": json.loads(who.group(2)).strip(), "start": start.group(1), "live": bool(re.search(r'"isLiveNow"\s*:\s*true', told.group(0)))}


def channel_page(opener=urllib.request.urlopen):
    req = urllib.request.Request(
        CHANNEL_LIVE,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/131 Safari/537.36",
            "Accept-Language": "en-US",
            "Cookie": "SOCS=CAI",
        },
    )
    try:
        with opener(req, timeout=10) as r:
            return r.read().decode("utf-8", "replace")
    except (OSError, ValueError, http.client.HTTPException):
        return ""


def look_channel(opener=urllib.request.urlopen):
    return channel_says(channel_page(opener))


class _Obs:
    """The few words of OBS's own remote language we need: hello, and is a stream going out. It asks; it never tells."""

    def __init__(self, at, timeout):
        self.s = socket.create_connection(at, timeout)
        self.s.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(
            (
                "GET / HTTP/1.1\r\nHost: {}:{}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n".format(
                    *at
                )
                + f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
            ).encode()
        )
        head = b""
        while b"\r\n\r\n" not in head and len(head) < 4096:
            head += self._take(1)
        if b" 101 " not in head.split(b"\r\n")[0]:
            raise ValueError("not OBS")

    def _take(self, n):
        got = b""
        while len(got) < n:
            more = self.s.recv(n - len(got))
            if not more:
                raise OSError("closed")
            got += more
        return got

    def hear(self):
        while True:
            first, size = self._take(2)
            size &= 127
            if size == 126:
                size = struct.unpack(">H", self._take(2))[0]
            elif size == 127:
                size = struct.unpack(">Q", self._take(8))[0]
            if size > 1 << 20:
                raise ValueError("not OBS")
            body = self._take(size)
            if first & 15 == 1:
                return json.loads(body.decode("utf-8"))
            if first & 15 == 8:
                raise OSError("closed")

    def say(self, what):
        body, mask = json.dumps(what).encode("utf-8"), os.urandom(4)
        size = (
            bytes([128 | len(body)])
            if len(body) < 126
            else bytes([254]) + struct.pack(">H", len(body))
        )
        self.s.sendall(
            b"\x81" + size + mask + bytes(c ^ mask[i % 4] for i, c in enumerate(body))
        )


def obs_answer(word, salt, challenge):
    """OBS's own way of proving a password without sending it."""
    mix = lambda a, b: base64.b64encode(
        hashlib.sha256((a + b).encode("utf-8")).digest()
    ).decode()
    return mix(mix(word, salt), challenge)


def look_obs(at=OBS, timeout=4, word_file=OBS_WORD_FILE):
    """True when OBS says it is streaming, False when it says it is not or is closed, None when it could not be asked."""
    obs = None
    try:
        obs = _Obs(at, timeout)
        hello = obs.hear()["d"]
        me = {"rpcVersion": 1, "eventSubscriptions": 0}
        if "authentication" in hello:
            with open(word_file, encoding="utf-8") as f:
                me["authentication"] = obs_answer(
                    f.read().strip(),
                    hello["authentication"]["salt"],
                    hello["authentication"]["challenge"],
                )
        obs.say({"op": 1, "d": me})
        if obs.hear().get("op") != 2:
            return None
        obs.say({"op": 6, "d": {"requestType": "GetStreamStatus", "requestId": "live"}})
        said = obs.hear()["d"]["responseData"]
        return bool(said["outputActive"] or said.get("outputReconnecting"))
    except ConnectionRefusedError:
        return False  # the computer answered, and no OBS is open on it
    except (OSError, ValueError, KeyError, TypeError):
        return None
    finally:
        if obs is not None:
            obs.s.close()


class Eye:
    """Both looks, each remembered for a moment so many roads asking at once make one look."""

    def __init__(
        self,
        channel=look_channel,
        obs=look_obs,
        state=STATE,
        clock=time.time,
        every=(CHANNEL_EVERY, OBS_EVERY),
    ):
        self.looks = {"channel": channel, "obs": obs}
        self.every = dict(zip(("channel", "obs"), every))
        self.state, self.clock = state, clock
        self.had, self.lock = {}, threading.Lock()

    def _look(self, which):
        with self.lock:
            at, said = self.had.get(which, (None, None))
            if at is None or self.clock() - at >= self.every[which]:
                said = self.looks[which]()
                if said is None:
                    said = self.looks[which]()  # one missed look is not a dark road
                self.had[which] = (self.clock(), said)
            return said

    def _last(self):
        try:
            with open(os.path.join(self.state, SEEN), encoding="utf-8") as f:
                return float(json.load(f)["at"])
        except (OSError, ValueError, KeyError, TypeError):
            return 0.0

    def _keep(self):
        with contextlib.suppress(OSError):
            tmp = os.path.join(
                self.state, f"{SEEN}.{os.getpid()}.{threading.get_ident()}"
            )
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump({"at": self.clock()}, f)
            os.replace(tmp, os.path.join(self.state, SEEN))

    def why_not(self):
        """'' when our work may ask a church computer now, else why not."""
        obs = self._look("obs")
        channel = True if obs else self._look("channel")
        if obs or channel:
            self._keep()
            return (
                "a stream is going out to the community: our work gives way (DR-0012)"
            )
        if channel is None and obs is None:
            return "nobody could see whether a stream is going out, and not knowing is a no (DR-0012)"
        if 0 <= self.clock() - self._last() < QUIET_SECONDS:
            return (
                "a stream just ended: our work waits until it has been quiet (DR-0012)"
            )
        return ""


EYE = Eye()


class _Line(http.client.HTTPConnection):
    """A connection we can cut from another thread."""

    box = None

    def connect(self):
        super().connect()
        self.box.append(self.sock)


class _Watched:
    """The answer, still watched until it is closed."""

    def __init__(self, res, watch):
        self._res, self._watch = res, watch

    def read(self, *a):
        try:
            got = self._res.read(*a)
        except (OSError, http.client.HTTPException):
            self._watch.raise_if_cut()
            raise
        self._watch.raise_if_cut()
        return got

    def close(self):
        self._watch.stop()
        self._res.close()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.close()

    def __iter__(self):
        return iter(self._res)

    def __getattr__(self, name):
        return getattr(self._res, name)


class _Watch:
    def __init__(self, eye):
        self.eye, self.socks, self.cut = eye, [], ""
        self.over = threading.Event()
        threading.Thread(target=self._go, daemon=True).start()

    def _go(self):
        while not self.over.wait(OBS_EVERY):
            why = self.eye.why_not()
            if why and not self.over.is_set():
                self.cut = why
                while not self.over.is_set():
                    for s in list(self.socks):
                        with contextlib.suppress(OSError):
                            s.shutdown(2)
                    self.over.wait(0.2)

    def stop(self):
        self.over.set()

    def raise_if_cut(self):
        if self.cut:
            self.stop()
            raise LiveSession("transient: " + self.cut)


def urlopen(req, timeout=60, eye=None):
    """urllib's urlopen, for a church computer: it looks first, and it cuts the line when a stream appears."""
    url = req if isinstance(req, str) else req.full_url
    if not place(url):
        return urllib.request.urlopen(req, timeout=timeout)
    eye = eye or EYE
    why = eye.why_not()
    if why:
        raise LiveSession("transient: " + why)
    watch = _Watch(eye)

    class Handler(urllib.request.HTTPHandler):
        def http_open(self, r):
            return self.do_open(type("Line", (_Line,), {"box": watch.socks}), r)

    try:
        res = urllib.request.build_opener(
            urllib.request.ProxyHandler({}), Handler
        ).open(req, timeout=timeout)
    except Exception:
        watch.raise_if_cut()
        watch.stop()
        raise
    return _Watched(res, watch)


def main():
    obs, channel = look_obs(), look_channel()
    say = lambda x: (
        "could not be asked"
        if x is None
        else "says A STREAM IS GOING OUT"
        if x
        else "says no stream"
    )
    print(f"live-eye: OBS {say(obs)}; our channel {say(channel)}")
    why = EYE.why_not()
    print(
        "live-eye: our work "
        + ("keeps off: " + why if why else "may use the church's computers")
    )
    return 0 if obs is not None and channel is not None else 1


def selftest():
    import tempfile

    page = lambda live: (
        'var ytInitialData = {"x":1};"isLiveNow":' + ("true" if live else "false")
    )
    assert channel_says(page(True)) is True and channel_says(page(False)) is False, (
        "the channel's own word"
    )
    assert (
        channel_says("") is None
        and channel_says("<html>Before you continue</html>") is None
    ), "another page is not a no"
    told = '"videoDetails":{"videoId":"abcdefghijk","title":"A Homegoing \\"Service\\"","x":1},"liveBroadcastDetails":{"isLiveNow":true,"startTimestamp":"2027-01-08T17:00:12+00:00"}'
    assert stream_on(told) == {"id": "abcdefghijk", "title": 'A Homegoing "Service"', "start": "2027-01-08T17:00:12+00:00", "live": True}
    assert stream_on(page(False)) is None and stream_on(told.replace('"isLiveNow":true', '"isLiveNow":false,"endTimestamp":"x"')) is None
    # The worked example of OBS's own protocol book.
    assert (
        obs_answer(
            "supersecretpassword",
            "lM1GncleQOaCu9lT1yeUZhFYnqhsLLP1G5lAGo3ixaI=",
            "+IxH4CnCiqpX1rM9scsNynZzbOe4KhDeYcTNS3PDaeY=",
        )
        == "1Ct943GAT+6YQUUX47Ia/ncufilbe6+oD6lY+5kaCu4="
    )
    assert all(
        place("http://" + h + ":11434")
        for h in (
            "100.72.5.90",
            "livestream-main-pc.tail5a2f35.ts.net",
            "100.69.19.13",
            "tlcmediadpt",
        )
    )
    assert not any(
        place("http://" + h)
        for h in ("127.0.0.1:11434", "api.github.com", "100.70.190.47:8772")
    )
    with tempfile.TemporaryDirectory() as d:
        now, says = [1000000.0], {"channel": False, "obs": False}
        eye = Eye(lambda: says["channel"], lambda: says["obs"], d, lambda: now[0])
        assert eye.why_not() == "", (
            "nothing is streaming: our work runs, whatever else is open"
        )
        # New Year's Eve: a Thursday night, no switch set, nobody told the house. OBS was streaming, and says so.
        says["obs"] = True
        now[0] += 1
        assert "stream is going out" in eye.why_not()
        says["obs"] = False
        now[0] += 1
        assert "just ended" in eye.why_not(), (
            "a stream that dropped for a moment does not let us back in"
        )
        now[0] += QUIET_SECONDS
        assert eye.why_not() == "", "and we come back by ourselves"
        says["channel"] = True  # a funeral, sent from somebody's phone, on no calendar
        now[0] += 21
        assert "stream is going out" in eye.why_not()
        says.update(channel=None, obs=None)
        now[0] += QUIET_SECONDS * 2
        assert "nobody could see" in eye.why_not(), "blind is a no"
    print("live-eye: SELFTEST PASS")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest()
    else:
        sys.exit(main())
