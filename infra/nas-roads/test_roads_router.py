#!/usr/bin/env python3
"""The roads router: one door, the Funnel's own rows, the prefix stripped (DR-1863)."""

import http.client
import importlib.util
import json
import os
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


R = _load("roads_router", os.path.join(HERE, "roads_router.py"))


class Echo(BaseHTTPRequestHandler):
    def log_message(self, *a):
        return

    def _do(self):
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n) if n else b""
        out = json.dumps(
            {
                "method": self.command,
                "path": self.path,
                "len": len(body),
                "auth": self.headers.get("Authorization"),
                "host": self.headers.get("Host"),
            }
        ).encode()
        self.send_response(201 if self.command == "POST" else 200)
        self.send_header("Content-Type", "application/json")
        self.send_header("X-From-Upstream", "yes")
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    do_GET = do_POST = _do


def serve(handler):
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


class Routing(unittest.TestCase):
    def test_the_prefix_is_stripped_as_the_funnel_strips_it(self):
        self.assertEqual(R.route_of("/cams/list"), (8773, "/list"))
        self.assertEqual(R.route_of("/sb/auth/v1/health"), (8800, "/auth/v1/health"))
        self.assertEqual(R.route_of("/cams"), (8773, "/"))

    def test_the_query_string_rides_along(self):
        self.assertEqual(
            R.route_of("/cams/stream?ticket=abc&x=1"), (8773, "/stream?ticket=abc&x=1")
        )

    def test_the_longest_prefix_wins(self):
        self.assertEqual(R.route_of("/voice-lite/speak"), (8772, "/speak"))
        self.assertEqual(R.route_of("/voice/speak"), (8771, "/speak"))

    def test_a_prefix_matches_only_at_a_path_boundary(self):
        self.assertEqual(R.route_of("/sbx/auth"), (None, None))
        self.assertEqual(R.route_of("/"), (None, None))
        self.assertEqual(R.route_of("/camsx"), (None, None))

    def test_the_rows_are_the_funnels_own_rows(self):
        wd = _load(
            "funnel_watchdog_for_roads",
            os.path.join(HERE, "..", "nas-loops", "loops", "funnel_watchdog.py"),
        )
        funnel = sorted((p, int(b.rsplit(":", 1)[1])) for p, b in wd.SOVEREIGN_MOUNTS)
        self.assertEqual(
            sorted(R.ROUTES),
            funnel,
            "a road mounted on the Funnel and missing here is dark the day the Funnel is",
        )
        for _, backend in wd.SOVEREIGN_MOUNTS:
            self.assertTrue(backend.startswith("http://127.0.0.1:"), backend)


class ThroughTheDoor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.up = serve(Echo)
        cls.saved = R.ROUTES
        R.ROUTES = (("/cams", cls.up.server_address[1]), ("/dead", 1))
        cls.door = serve(R.Door)
        cls.port = cls.door.server_address[1]

    @classmethod
    def tearDownClass(cls):
        R.ROUTES = cls.saved
        cls.door.shutdown()
        cls.up.shutdown()

    def ask(self, method, path, body=None, headers=None):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        c.request(method, path, body=body, headers=headers or {})
        r = c.getresponse()
        raw = r.read()
        c.close()
        return r, raw

    def test_a_get_reaches_the_service_with_its_bearer_and_comes_back_signed(self):
        r, raw = self.ask(
            "GET",
            "/cams/list?a=1",
            headers={"Authorization": "Bearer t", "Host": "roads.example"},
        )
        said = json.loads(raw)
        self.assertEqual(r.status, 200)
        self.assertEqual(said["path"], "/list?a=1")
        self.assertEqual(said["auth"], "Bearer t")
        self.assertNotEqual(
            said["host"], "roads.example"
        )  # Host is one hop's, never forwarded
        self.assertEqual(r.getheader("X-From-Upstream"), "yes")
        self.assertEqual(r.getheader(R.SIGN[0]), R.SIGN[1])

    def test_a_post_carries_its_body_and_the_services_own_status(self):
        r, raw = self.ask(
            "POST",
            "/cams/ticket",
            body=b"x" * 5000,
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(r.status, 201)
        self.assertEqual(json.loads(raw)["len"], 5000)

    def test_a_service_that_is_down_is_a_502_in_json_never_a_hang(self):
        r, raw = self.ask("GET", "/dead/x")
        self.assertEqual(r.status, 502)
        self.assertEqual(json.loads(raw)["code"], "upstream-unreachable")

    def test_an_unknown_road_is_a_404_and_reaches_nothing(self):
        r, raw = self.ask("GET", "/nope")
        self.assertEqual(r.status, 404)
        self.assertEqual(json.loads(raw)["code"], "no-road")

    def test_a_body_over_the_limit_is_refused_before_it_is_read(self):
        old = R.MAX_BODY
        R.MAX_BODY = 10
        try:
            r, _ = self.ask("POST", "/cams/ticket", body=b"x" * 11)
            self.assertEqual(r.status, 413)
        finally:
            R.MAX_BODY = old

    def test_the_doors_own_health_names_its_roads(self):
        for path in ("/health", "/healthz"):
            r, raw = self.ask("GET", path)
            self.assertEqual(r.status, 200)
            body = json.loads(raw)
            self.assertTrue(body["ok"])
            self.assertIn("/cams", body["roads"])

    def test_every_refusal_says_why_in_words(self):
        r, raw = self.ask("GET", "/nowhere")
        self.assertEqual(r.status, 404)
        self.assertIn("reason", json.loads(raw))


if __name__ == "__main__":
    unittest.main()
