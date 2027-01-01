"""The live eye, against a real line: a computer that takes its time, and a stream that starts in the middle (DR-2653)."""

import base64
import hashlib
import http.server
import json
import os
import re
import socketserver
import struct
import tempfile
import threading
import time
import types
import unittest

import live_eye

HERE = os.path.dirname(os.path.abspath(__file__))
INFRA = os.path.dirname(HERE)


class SlowComputer(http.server.BaseHTTPRequestHandler):
    """Writes a word a tenth of a second for 30 seconds, as a model does, unless the line is cut."""

    def log_message(self, *a):
        pass

    def do_POST(self):
        self.server.asked += 1
        self.rfile.read(int(self.headers.get("Content-Length") or 0))
        if self.path == "/quick":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b'{"ok": true}')
            return
        self.connection.settimeout(0.1)
        for _ in range(300):
            try:
                if self.connection.recv(1) == b"":
                    self.server.let_go_at = time.monotonic()
                    return
            except OSError:
                continue


class PretendObs(socketserver.BaseRequestHandler):
    """Speaks OBS's own language: hello, identified, and its stream status."""

    def handle(self):
        srv, head = self.server, b""
        while b"\r\n\r\n" not in head:
            head += self.request.recv(1)
        key = re.search(rb"Sec-WebSocket-Key: (\S+)", head).group(1)
        proof = base64.b64encode(
            hashlib.sha1(key + b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest()
        )
        self.request.sendall(
            b"HTTP/1.1 101 Switching Protocols\r\nSec-WebSocket-Accept: "
            + proof
            + b"\r\n\r\n"
        )
        lock = {"authentication": {"salt": "s", "challenge": "c"}} if srv.word else {}
        self.say({"op": 0, "d": dict(rpcVersion=1, **lock)})
        me = self.hear()["d"]
        if srv.word and me.get("authentication") != live_eye.obs_answer(
            srv.word, "s", "c"
        ):
            return
        self.say({"op": 2, "d": {}})
        srv.requests.append(self.hear()["d"]["requestType"])
        self.say(
            {
                "op": 7,
                "d": {
                    "responseData": {
                        "outputActive": srv.streaming,
                        "outputReconnecting": False,
                        "pad": "x" * 200,
                    }
                },
            }
        )

    def say(self, what):
        body = json.dumps(what).encode()
        self.request.sendall(
            b"\x81"
            + (
                bytes([len(body)])
                if len(body) < 126
                else b"\x7e" + struct.pack(">H", len(body))
            )
            + body
        )

    def hear(self):
        size = self.request.recv(2)[1] & 127
        if size == 126:
            size = struct.unpack(">H", self.request.recv(2))[0]
        mask, body = self.request.recv(4), b""
        while len(body) < size:
            body += self.request.recv(size - len(body))
        return json.loads(bytes(c ^ mask[i % 4] for i, c in enumerate(body)))


class ObsSaysSo(unittest.TestCase):
    def setUp(self):
        self.srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), PretendObs)
        self.srv.streaming, self.srv.word, self.srv.requests = False, "", []
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.at = self.srv.server_address

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()

    def test_PROVEN_TO_CATCH_obs_open_is_not_a_stream_and_obs_streaming_is(self):
        self.assertIs(live_eye.look_obs(self.at), False)
        self.srv.streaming = True
        self.assertIs(live_eye.look_obs(self.at), True)
        self.assertEqual(
            set(self.srv.requests), {"GetStreamStatus"}, "it only ever asks"
        )

    def test_a_password_in_obs_is_answered_from_the_house_and_a_missing_one_is_not_a_no(
        self,
    ):
        self.srv.word = "said only here"
        self.assertIsNone(live_eye.look_obs(self.at, word_file="/nonexistent"))
        path = os.path.join(tempfile.mkdtemp(), "w")
        with open(path, "w", encoding="utf-8") as f:
            f.write("said only here\n")
        self.assertIs(live_eye.look_obs(self.at, word_file=path), False)

    def test_obs_closed_is_no_stream(self):
        self.srv.shutdown()
        self.srv.server_close()
        self.assertIs(live_eye.look_obs(self.at), False)


class TheLine(unittest.TestCase):
    def setUp(self):
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), SlowComputer)
        self.srv.asked, self.srv.let_go_at = 0, None
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.base = f"http://127.0.0.1:{self.srv.server_port}"
        self.was, live_eye.place = live_eye.place, lambda url: True
        self.streaming = False
        self.eye = live_eye.Eye(
            lambda: False, lambda: self.streaming, tempfile.mkdtemp(), every=(0, 0)
        )

    def tearDown(self):
        live_eye.place = self.was
        self.srv.shutdown()
        self.srv.server_close()

    def ask(self, path, timeout=40):
        req = live_eye.urllib.request.Request(
            self.base + path, data=b"{}", method="POST"
        )
        with live_eye.urlopen(req, timeout=timeout, eye=self.eye) as res:
            return json.loads(res.read().decode("utf-8"))

    def test_with_no_stream_our_work_gets_its_answer(self):
        self.assertEqual(self.ask("/quick"), {"ok": True})

    def test_PROVEN_TO_CATCH_a_stream_already_out_means_the_computer_is_not_asked(self):
        self.streaming = True
        with self.assertRaises(live_eye.LiveSession):
            self.ask("/quick")
        self.assertEqual(self.srv.asked, 0)

    def test_PROVEN_TO_CATCH_a_stream_that_starts_in_the_middle_cuts_our_work_off_in_seconds(
        self,
    ):
        # New Year's Eve: one reply ran on and on while the service went out. Nobody flips a switch here.
        began = []

        def start_the_stream():
            began.append(time.monotonic())
            self.streaming = True

        threading.Timer(1.0, start_the_stream).start()
        with self.assertRaises(live_eye.LiveSession) as got:
            self.ask("/slow")
        self.assertIn("transient: ", str(got.exception))
        self.assertLess(time.monotonic() - began[0], 4)
        for _ in range(30):
            if self.srv.let_go_at:
                break
            time.sleep(0.1)
        self.assertIsNotNone(self.srv.let_go_at, "the computer was told to stop")
        self.assertLess(self.srv.let_go_at - began[0], 4)

    def test_a_dark_computer_still_reads_as_dark_and_not_as_a_stream(self):
        self.srv.shutdown()
        self.srv.server_close()
        with self.assertRaises(OSError) as got:
            self.ask("/quick")
        self.assertNotIsInstance(got.exception, live_eye.LiveSession)


class EveryRoad(unittest.TestCase):
    """No road may reach a church computer without the eye. A new one that forgets fails here."""

    # These name a church computer and never ask it for work, each with why.
    NO_WORK = types.MappingProxyType(
        {
            "gpu-scheduler/live_eye.py": "the eye itself",
            "nas-research/install.sh": "asks which address answers; the forwarder does the work, through the eye",
            "voice-studio/install.sh": "asks which address answers; the forwarder does the work, through the eye",
            "nas-lesson-voice/install.sh": "says where the words are made; the python does it, through the eye",
            "nas-loops/loops/scribe-transcribe.sh": "hands the address to the consumer, which goes through the eye",
        }
    )

    def test_PROVEN_TO_CATCH_every_road_that_names_a_church_computer_goes_through_the_eye(
        self,
    ):
        names = re.compile("|".join(re.escape(n) for n in live_eye.COMPUTERS))
        found, missed = [], []
        for folder, _, files in os.walk(INFRA):
            for f in files:
                if (
                    not f.endswith((".py", ".sh"))
                    or f.startswith("test_")
                    or "/." in folder
                ):
                    continue
                path = os.path.join(folder, f)
                with open(path, encoding="utf-8", errors="replace") as fh:
                    text = fh.read()
                code = "\n".join(
                    ln for ln in text.split("\n") if not ln.lstrip().startswith("#")
                )
                if not names.search(code):
                    continue
                rel = os.path.relpath(path, INFRA).replace(os.sep, "/")
                found.append(rel)
                if rel not in self.NO_WORK and "live_eye.urlopen" not in text:
                    missed.append(rel)
        self.assertEqual(missed, [])
        self.assertGreaterEqual(len(found), 8, "the search still finds the roads")


if __name__ == "__main__":
    unittest.main()
