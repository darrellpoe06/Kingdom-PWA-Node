#!/usr/bin/env python3
"""roads_router.py -- every road the Funnel carries, behind ONE loopback door.

WHY (DR-1863). On 2026-12-08 at 7:33 PM Central the Funnel went dark and by
the next morning its public name no longer resolved at all. The second road
out of the house (the Cloudflare Tunnel, DR-1653) carried one hostname to one
service, the database gateway, so sign-in and data lived while cameras,
photos, the phone bell, the voices, Scribe, the tax upload and Ari's road were
all dark with nothing wrong on this machine. Each would have needed its own
hostname on a tunnel whose routes only a person can set in a dashboard.

This is the other shape: ONE door on loopback that routes by the path prefix
the Funnel uses, to the same loopback service the Funnel mounts there, with
the prefix stripped exactly as the Funnel strips it. The tunnel then needs one
hostname for every road the house has, now and later.

WHAT IT IS NOT. It adds no reach: every service behind it is already public
through the Funnel and keeps its own lock (a bearer, a ticket, the gateway's
keys). It holds no secret, reads no body, logs no query string and no header.
It does not carry a WebSocket upgrade; the roads that ride it are plain HTTP.

Stdlib only. One thread per request, a bounded body, a bounded wait.
"""

import http.client
import json
import os
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = os.environ.get("ROADS_HOST", "127.0.0.1")
PORT = int(os.environ.get("ROADS_PORT", "8806"))
# The largest body any road carries is a phone-backup chunk of 6 MB
# (app/src/lib/media-backup.js); the Pages proxy in front buffers the same.
MAX_BODY = int(os.environ.get("ROADS_MAX_BODY", str(16 * 1024 * 1024)))
UPSTREAM_TIMEOUT = float(os.environ.get("ROADS_UPSTREAM_TIMEOUT", "120"))
SIGN = ("x-poetech-road-second", "nas-roads-router")

# THE SAME ROWS THE FUNNEL CARRIES (infra/nas-transport/RECORDED-STATE.md, and
# SOVEREIGN_MOUNTS in infra/nas-loops/loops/funnel_watchdog.py). Pinned equal
# to that list by test_roads_router.py, so a road mounted on one door and
# forgotten on the other fails the build instead of failing a family member.
ROUTES = (
    ("/mcp", 8795),
    ("/nas-photos", 8099),
    ("/taxes", 8790),
    ("/research", 8797),
    ("/photo-backup", 8803),
    ("/libraries", 8802),
    ("/sb", 8800),
    ("/announce", 8796),
    ("/cams", 8773),
    ("/voice", 8771),
    ("/voice-lite", 8772),
    ("/scribe", 8791),
    ("/llm", 8804),
)

# Never forwarded in either direction: they describe ONE hop, not the request.
HOP = frozenset(
    (
        "connection",
        "keep-alive",
        "proxy-authenticate",
        "proxy-authorization",
        "te",
        "trailers",
        "transfer-encoding",
        "upgrade",
        "host",
        "content-length",
    )
)


def route_of(path):
    """(port, upstream path) for a request path, or (None, None).

    The longest prefix wins, so /voice-lite is never read as /voice. A prefix
    matches only at a path boundary: /sbx is not /sb. The prefix is stripped,
    as the Funnel strips its mount point, and the query string rides along."""
    bare, sep, query = path.partition("?")
    for prefix, port in sorted(ROUTES, key=lambda r: -len(r[0])):
        if bare == prefix or bare.startswith(prefix + "/"):
            rest = bare[len(prefix) :] or "/"
            return port, rest + (sep + query if sep else "")
    return None, None


class Door(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "poetech-roads"
    sys_version = ""

    def log_message(self, fmt, *args):
        # The method, the prefix and the status only: never a query string
        # (a ticket can ride one) and never a header.
        return

    def _say(self, status, body):
        raw = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header(*SIGN)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    def _handle(self):
        if self.path.split("?", 1)[0] in ("/health", "/healthz"):
            return self._say(
                200,
                {
                    "ok": True,
                    "reason": "the roads door is up",
                    "roads": [p for p, _ in ROUTES],
                },
            )
        port, rest = route_of(self.path)
        if port is None:
            return self._say(
                404, {"reason": "no road is mounted at this path", "code": "no-road"}
            )
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self._say(
                400,
                {
                    "reason": "the content-length could not be read",
                    "code": "bad-length",
                },
            )
        if length > MAX_BODY:
            return self._say(
                413,
                {
                    "reason": "the body is larger than this door carries",
                    "code": "too-large",
                },
            )
        body = self.rfile.read(length) if length else None
        headers = {k: v for k, v in self.headers.items() if k.lower() not in HOP}
        started = time.time()
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=UPSTREAM_TIMEOUT)
        try:
            conn.request(self.command, rest, body=body, headers=headers)
            up = conn.getresponse()
        except (OSError, http.client.HTTPException) as e:
            conn.close()
            print(
                "roads: {} {} -> port {} DID NOT ANSWER ({}) after {:.1f}s".format(
                    self.command,
                    self.path.split("?", 1)[0],
                    port,
                    type(e).__name__,
                    time.time() - started,
                ),
                file=sys.stderr,
                flush=True,
            )
            return self._say(
                502,
                {
                    "reason": "the service behind this road did not answer",
                    "code": "upstream-unreachable",
                },
            )
        try:
            self.send_response(up.status)
            for k, v in up.getheaders():
                if k.lower() not in HOP:
                    self.send_header(k, v)
            self.send_header(*SIGN)
            # The upstream's length is not trusted to survive the hop; the body
            # is streamed and the connection closed, which is always correct.
            self.send_header("Connection", "close")
            self.end_headers()
            self.close_connection = True
            if self.command != "HEAD":
                while True:
                    chunk = up.read(64 * 1024)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    self.wfile.flush()
        except OSError:
            pass  # the caller went away mid-stream; nothing to report
        finally:
            conn.close()

    do_GET = do_HEAD = do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = _handle


def main():
    srv = ThreadingHTTPServer((HOST, PORT), Door)
    srv.daemon_threads = True
    print(
        f"roads: listening on {HOST}:{PORT} for {len(ROUTES)} roads",
        flush=True,
    )
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
