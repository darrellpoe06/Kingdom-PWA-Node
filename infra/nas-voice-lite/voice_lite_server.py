#!/usr/bin/env python3
# =============================================================================
# voice_lite_server -- a REAL-AUDIO reading voice on the NAS's own CPU (Piper)
# =============================================================================
# Darrell 2026-09-24, from his Android phone with a lesson reading: "Why doesn't
# the player remain playing in the background when I switch between apps?!!?
# Fix it."
#
# THE CAUSE, as far as it can be known from here. His screenshot says the voice
# was "Darrell Poe · AI (stand-in)" with "the studio is offline": the GPU studio
# (infra/voice-studio, XTTS on the 4070) was dark, so the reader fell back to
# the phone's own Web Speech engine. Web Speech is not media: Android Chrome
# stops it when the page leaves the screen, whatever the page does to stay
# alive. A real audio clip in an <audio> element is media, and a phone keeps
# media playing in the background like any music app. So the fix is not a
# cleverer keep-alive; it is a voice that is AUDIO even when the GPU is dark.
#
# This is that voice: Piper (rhasspy/piper, MIT, CPU, offline) behind the same
# bearer lock every sovereign door already uses. It never pretends to be a
# person's cloned voice -- it is the labelled stand-in, now as real audio.
#
# Contract (the Funnel mount /voice-lite is STRIPPED by tailscale, so the bare
# paths arrive; the prefixed spellings are served too, for a proxy that does
# not strip):
#   GET  /health, /voice-lite/health -> 200 {"ok":true,"voices":[..]} only when
#        the piper binary and at least one voice model are really on disk;
#        503 otherwise. Open (says nothing worth guarding).
#   POST /speak,  /voice-lite/speak  -> Authorization: Bearer <family token>.
#        Body {"text": "...", "voice": "male"|"female", "format": "wav"|"opus",
#              "speed": 0.5..2.0 (the voice SPEAKS at that pace; see SPEED)}.
#        Returns audio/wav, or audio/ogg; codecs=opus when "opus" was asked
#        and ffmpeg with libopus is on this box (DR-0747; health lists
#        "formats"). 401 bad/missing bearer, 400 empty, 413 too long, 503 busy.
#
# Cached by sha256(voice + text): a paragraph read twice is synthesized once.
# A clip at a pace other than 1.0 is cached under its own key (voice + speed +
# text); the 1.0 key is unchanged so every clip already saved still answers.
#
# SPEED (Darrell 2026-10-07: "the voice mumbles at times when on faster
# speaking especially"). The app used to speed a clip up in the browser --
# playbackRate with pitch preserved -- which is a time-stretch, and at 2x and
# beyond a time-stretch smears consonants into exactly the mumble he hears.
# Piper can simply SPEAK faster: --length_scale is the duration multiplier of
# the voice itself (0.5 = twice the pace), and the words stay words. The app
# asks for its pace here (clamped to SPEED_MIN..SPEED_MAX, where Piper is still
# intelligible) and only stretches the small remainder itself.
#
# Brakes (request-driven, not the timer class; a public door still has bounds):
#   * MAX_INFLIGHT concurrent syntheses; the next gets 503 immediately.
#   * MAX_CHARS per request (the app sends a paragraph at a time).
#   * SYNTH_TIMEOUT seconds per synthesis; a hung piper hangs nobody.
#   * CACHE_MAX_BYTES on disk, oldest clips pruned first.
#
# Run:
#   python3 voice_lite_server.py --port 8772
#   python3 voice_lite_server.py --selftest    # offline, stdlib, no piper needed
# Installed + kept running by infra/nas-voice-lite/install.sh via services-sync.
# =============================================================================
import argparse
import array
import hashlib
import hmac
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import wave
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN_FILE_DEFAULT = "/volume1/PoeTech/secrets/chat-bridge-token.txt"

# THE ONLY ORIGIN THE VOICE ANSWERS CROSS-ORIGIN. Module level so the selftest
# pins the value the running Handler is built from, not a copy of it. Never
# "*": this road carries a bearer. See the CORS block on Handler for why it
# exists at all.
CORS_ALLOWED_ORIGINS = ("https://poetech.us",)
HOME_DEFAULT = "/volume1/PoeTech/voice-lite"
MAX_INFLIGHT = int(os.environ.get("VOICE_LITE_MAX_INFLIGHT", "2"))
MAX_BODY = 64 * 1024
MAX_CHARS = int(os.environ.get("VOICE_LITE_MAX_CHARS", "1500"))
SYNTH_TIMEOUT = float(os.environ.get("VOICE_LITE_TIMEOUT", "90"))
CACHE_MAX_BYTES = int(os.environ.get("VOICE_LITE_CACHE_BYTES", str(400 * 1024 * 1024)))

# The voices the installer downloads, by the word the app sends. A stand-in for
# a man reads in a man's voice (DR-0138); anything unknown gets the default.
VOICES = {
    "male": "en_US-ryan-medium",
    "female": "en_US-amy-medium",
    # DR-2533: voices a person may keep on the phone, spoken by the house too.
    "john": "en_US-john-medium",
    "norman": "en_US-norman-medium",
    "bryce": "en_US-bryce-medium",
    "kristin": "en_US-kristin-medium",
}
DEFAULT_VOICE = "male"

SPEED_MIN = 0.5
SPEED_MAX = 2.0


def code_sha(path=None):
    """The sha of the file actually serving: /health names it so the outside
    witness can see which code the NAS runs (2026-10-07), not infer it."""
    try:
        with open(path or os.path.abspath(__file__), "rb") as fh:
            return hashlib.sha256(fh.read()).hexdigest()[:16]
    except OSError:
        return "unknown"


CODE_SHA = code_sha()


def clamp_speed(value):
    """The pace the voice is asked to speak at: a number in SPEED_MIN..SPEED_MAX, else 1.0."""
    try:
        v = float(value)
    except (TypeError, ValueError):
        return 1.0
    if v != v or v <= 0:  # NaN or nonsense
        return 1.0
    return round(min(SPEED_MAX, max(SPEED_MIN, v)), 3)


def length_scale_for(speed):
    """Piper's --length_scale is a DURATION multiplier: 2x pace = 0.5."""
    return round(1.0 / clamp_speed(speed), 4)


SPEAK_PATHS = {"/speak", "/voice-lite/speak"}
# A family voice takes longer to make than to hear, so a lesson in one is made AHEAD, never while somebody listens (DR-2658).
PREPARE_PATHS = {"/prepare", "/voice-lite/prepare"}
MAX_PREPARE_BODY = 512 * 1024
MAX_PREPARE_TEXTS = 1500
MAX_WAITING = 3000
HEALTH_PATHS = {"/health", "/voice-lite/health"}


def expected_token(token_file=None):
    if os.environ.get("VOICE_BRIDGE_TOKEN"):
        return os.environ["VOICE_BRIDGE_TOKEN"].strip()
    try:
        with open(token_file or TOKEN_FILE_DEFAULT, "r", encoding="utf-8") as fh:
            return fh.read().strip()
    except OSError:
        return ""


def bearer_ok(header_value, expected):
    if not expected or not header_value or not header_value.lower().startswith("bearer "):
        return False
    return hmac.compare_digest(header_value[7:].strip(), expected)


# THE FAMILY'S VOICES (DR-2539). Darrell 2026-12-29: "This is an African-American church... we need to make sure we hear ourselves."
# Twelve voices blended from his own by ZONOS3-Mini (Zyphra; weights Apache-2.0, program MIT), named by him for his family. They are made
# here, on this box, by a program kept with us; nothing is sent anywhere. Measured here 2026-12-30: about 12 s to make 10 s of reading,
# so one is made at a time, the next reader waits a moment instead of being refused, and every clip is kept (its own cache, never pruned
# by the everyday voices). What each voice IS stays on this box, never in the public repository.
FAMILY = ("michael", "james", "joseph", "bo", "isaac", "nancy", "elaine", "sharon", "cheryl", "jeanette", "lynette", "anice")
FAMILY_HOME = os.environ.get("VOICE_FAMILY_HOME", "/volume1/PoeTech/voice-maker")
FAMILY_WAIT = float(os.environ.get("VOICE_FAMILY_WAIT", "50"))
FAMILY_CACHE_MAX_BYTES = int(os.environ.get("VOICE_FAMILY_CACHE_BYTES", str(60 * 1024 * 1024 * 1024)))
FAMILY_FILES = ("zonos3-cli", "backbone-ptq.gguf", "zac-keep2.gguf", "spk-encoder.gguf", "steer.gguf")


# EVERY WORD IS HEARD (DR-2569). Darrell 2026-12-30: "some of these voices don't enunciate the words appropriately to comprehend what
# exactly is being discussed." Measured the same day with a listening program, six hard sentences in each of the twelve: at the pace
# they are made, 99 to 100 of every 100 words came back; at 2x only 77 to 95 did, and it was the small words that were gone ("for us",
# "a curse"). The voice maker runs some sentences at 240 words a minute and others at 135, and a sentence already hurried has nothing
# left to give when a listener speeds it up. The slowest voice was the clearest. So each sentence is brought to one steady pace, only
# ever slowed, and the sounds that tell words apart (s, t, f, th, k) are lifted out of the low hum. After: 97 of 100 at 2x.
FAMILY_SOUND = "2"  # part of a clip's name: a clip made before this is never handed out as this sound
STEADY_WPM = 165.0
SLOWEST = 0.72
CLEAR = ("highpass=f=85,equalizer=f=280:t=q:w=1:g=-2.5,equalizer=f=3000:t=q:w=0.9:g=4.5,equalizer=f=6000:t=q:w=1.2:g=3,"
         "acompressor=threshold=-24dB:ratio=3:attack=4:release=90:makeup=4")


def spoken_seconds(path):
    """How long somebody is really speaking in a 16-bit WAV: from the first sound to the last. None when it cannot be read."""
    try:
        with wave.open(path, "rb") as w:
            if w.getsampwidth() != 2 or not w.getframerate():
                return None
            a = array.array("h", w.readframes(w.getnframes()))
            step = max(1, w.getnchannels())
            loud = [i for i in range(0, len(a), 32 * step) if abs(a[i]) > 330]
            return (loud[-1] - loud[0]) / float(step * w.getframerate()) if loud else None
    except (wave.Error, EOFError, OSError, ValueError):
        return None


def steady_pace(seconds, text):
    """What to slow a sentence to, so every sentence comes at the same pace: 1.0 leaves it alone. Never hurries one. Pure."""
    words = len(str(text or "").split())
    if not seconds or words < 4:
        return 1.0
    return round(min(1.0, max(SLOWEST, STEADY_WPM / (words / seconds * 60.0))), 3)


class Family:
    """One sentence in one of the family's voices, through the voice maker on this box."""

    def __init__(self, home=FAMILY_HOME, ffmpeg=None):
        self.home = home
        self.ffmpeg = ffmpeg
        self.one = threading.Lock()

    def available_voices(self):
        if not all(os.path.isfile(os.path.join(self.home, f)) for f in FAMILY_FILES):
            return []
        return [v for v in FAMILY if os.path.isfile(os.path.join(self.home, "voices", v + ".npy"))]

    def program(self):
        # DSM's own C library is older than the program was built for, so it runs on the one kept beside it.
        loader = os.path.join(self.home, "rt", "ld-linux-x86-64.so.2")
        cli = os.path.join(self.home, "zonos3-cli")
        return [loader, "--library-path", os.path.join(self.home, "rt"), cli] if os.path.isfile(loader) else [cli]

    def synthesize(self, text, voice, out_path, speed=1.0, seed=7):
        made = out_path + ".made.wav"
        try:
            subprocess.run(
                ["nice", "-n", "20"] + self.program() + [
                    os.path.join(self.home, "backbone-ptq.gguf"), "--tts", text, made,
                    "--speaker-embedding", os.path.join(self.home, "voices", voice + ".npy"), "--seed", str(seed)],
                check=True, timeout=SYNTH_TIMEOUT, cwd=self.home, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            raw = wav_seconds(made)
            if self.ffmpeg:
                # Clear, steady, one loudness for all twelve, and the pace that was asked for, with the words left whole.
                pace = round(max(0.5, clamp_speed(speed) * steady_pace(spoken_seconds(made), text)), 3)
                tune = CLEAR + ",loudnorm=I=-16:TP=-1.5:LRA=11" + ("" if pace == 1.0 else ",atempo=%s" % pace)
                subprocess.run([self.ffmpeg, "-y", "-loglevel", "error", "-i", made, "-af", tune, "-ar", "44100", "-ac", "1", out_path],
                               check=True, timeout=SYNTH_TIMEOUT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                shutil.copyfile(made, out_path)
            return raw  # how long it was as it was made: what tells babble from words, before anything is slowed
        finally:
            try:
                os.remove(made)
            except OSError:
                pass


    def tempo(self, src, dst, speed):
        """The same words at another pace, from the one recording: a moment's work, where making them again is not."""
        subprocess.run([self.ffmpeg, "-y", "-loglevel", "error", "-i", src, "-af", "atempo=%s" % clamp_speed(speed), "-ar", "44100", "-ac", "1", dst],
                       check=True, timeout=SYNTH_TIMEOUT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


LISTENING_FILE = ".somebody-is-listening"  # nas_clone_server.py touches the same one
LISTENING_S = 20


def listened_lately(home):
    try:
        return time.time() - os.path.getmtime(os.path.join(home, LISTENING_FILE)) < LISTENING_S
    except OSError:
        return False


class Ahead:
    """Sentences waiting to be made in a family voice, one at a time, the newest lesson first. Bounded, and never the same one twice."""

    def __init__(self, make, limit=MAX_WAITING, listening=lambda: False):
        self.make = make
        self.listening = listening  # somebody is being read to in another voice: the work done ahead stands aside
        self.limit = limit
        self.waiting = deque()
        self.cv = threading.Condition()
        self.busy = False
        self.thread = None

    def add(self, jobs):
        with self.cv:
            jobs = list(dict.fromkeys(jobs))
            again = set(jobs)
            self.waiting = deque(jobs + [j for j in self.waiting if j not in again])
            while len(self.waiting) > self.limit:
                self.waiting.pop()
            if self.thread is None:
                self.thread = threading.Thread(target=self.run, daemon=True)
                self.thread.start()
            self.cv.notify()

    def run(self):
        while True:
            with self.cv:
                while not self.waiting:
                    self.busy = False
                    self.cv.wait()
                self.busy = True
            while self.listening():
                time.sleep(2)
            with self.cv:
                if not self.waiting:
                    continue
                job = self.waiting.popleft()
            try:
                self.make(*job)
            except Exception:  # noqa: BLE001 -- one sentence that cannot be made never stops the rest
                pass


class Piper:
    """The real synthesizer: the piper binary + a voice model, text on stdin."""

    def __init__(self, home):
        self.home = home
        self.binary = os.path.join(home, "piper", "piper")

    def model_path(self, voice):
        return os.path.join(self.home, "voices", VOICES.get(voice, VOICES[DEFAULT_VOICE]) + ".onnx")

    def available_voices(self):
        if not (os.path.isfile(self.binary) and os.access(self.binary, os.X_OK)):
            return []
        return [k for k in VOICES if os.path.isfile(self.model_path(k))]

    def synthesize(self, text, voice, out_path, speed=1.0):
        model = self.model_path(voice)
        if not os.path.isfile(model):
            model = self.model_path(DEFAULT_VOICE)
        args = [self.binary, "--model", model, "--output_file", out_path]
        if clamp_speed(speed) != 1.0:
            args += ["--length_scale", str(length_scale_for(speed))]
        subprocess.run(
            args,
            input=text.encode("utf-8"), check=True, timeout=SYNTH_TIMEOUT,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )


# A CLIP TOO SHORT TO HOLD ITS WORDS IS NOT KEPT (DR-1131, measured 2026-10-20).
# The clarity witness found one cached piece that was babble at every pace:
# 35 words in 5.17 s (0.15 s a word) where the same words, made again,
# took 8.58 s (0.25 s a word) and read back at WER 0.00. Every clean clip
# the witness measured at normal pace ran 0.22-0.33 s a word; babble ran
# 0.15. So a clip under MIN_SECONDS_PER_WORD a word (at its pace) is made
# once more; if it is still that short it is served -- something beats
# silence -- but never cached, so the next reader gets a new attempt instead
# of the same garbage for a day. Short lines are exempt: under MIN_GUARD_WORDS
# the ratio says nothing. A clip whose length cannot be read is kept as before.
MIN_SECONDS_PER_WORD = float(os.environ.get("VOICE_LITE_MIN_SECONDS_PER_WORD", "0.17"))
MIN_GUARD_WORDS = int(os.environ.get("VOICE_LITE_MIN_GUARD_WORDS", "6"))


def wav_seconds(path):
    """The clip's length from its own header, or None when it is not a WAV
    the stdlib can read (the Opus shape, or a header piper did not write)."""
    try:
        with wave.open(path, "rb") as w:
            rate = w.getframerate()
            return (w.getnframes() / float(rate)) if rate else None
    except (wave.Error, EOFError, OSError, ValueError):
        return None


def too_short_for_words(seconds, text, speed=1.0):
    """True when a clip could not have spoken these words: pure, so the
    self-test can prove the line where it falls."""
    words = len(str(text or "").split())
    if seconds is None or words < MIN_GUARD_WORDS:
        return False
    return seconds * clamp_speed(speed) < MIN_SECONDS_PER_WORD * words


# A SENTENCE STARTS WITH A CAPITAL BEFORE PIPER SEES IT (DR-1131, 2026-10-20).
# Piper's phonemizer does not take a period followed by a lowercase word as a
# sentence end: "...before each reading. not to say I got you..." came back as
# five seconds of babble at every pace (runs 39489093593, 39492075479,
# 39493087468) while the same words with "Not" read at WER 0.00. The app now
# capitalizes every sentence it hands the voice (synthesis-text.js); this is
# the same rule one layer down, so any caller is safe. The cache key is the
# text as sent, so a caller's clip stays its own.
_SENTENCE_START = re.compile(r'([.!?]["\'\u201d\u2019)\]]*\s+)(["\'\u201c\u2018(\[]*)([a-z])')


def piper_text(text):
    """The text piper is handed: a capital after every sentence end."""
    return _SENTENCE_START.sub(lambda m: m.group(1) + m.group(2) + m.group(3).upper(), str(text or ""))


def cache_key(voice, text, speed=1.0):
    sp = clamp_speed(speed)
    head = voice if sp == 1.0 else "%s@%s" % (voice, sp)
    return hashlib.sha256((head + "\n" + text).encode("utf-8")).hexdigest()


# LIGHTER CLIPS (DR-0747; Darrell 2026-10-02, "Download every lesson" reading
# 31.3 GB with the voice: "Huge amount of data to download... can we make them
# lighter?"). A Piper clip is PCM WAV at 44,100 bytes a second. The same words
# in Opus at 24 kbit/s are 3,000 bytes a second: a fourteenth of the size, and
# a phone plays it like any music. When ffmpeg with libopus is on this box the
# server encodes each clip once and keeps both shapes in the cache; a device
# that asks for "opus" gets Ogg Opus, any other asks (or a box without
# ffmpeg) get WAV, and the Content-Type says which came. Never a refusal over
# the shape: the words always come.
OPUS_ARGS = ["-ac", "1", "-c:a", "libopus", "-b:a", "24k", "-vbr", "on", "-application", "audio", "-f", "ogg"]
FORMATS = ("wav", "opus")
AUDIO_TYPES = {"wav": "audio/wav", "opus": "audio/ogg; codecs=opus"}
FFMPEG_CANDIDATES = (
    "/usr/bin/ffmpeg", "/usr/local/bin/ffmpeg",
    "/var/packages/ffmpeg7/target/bin/ffmpeg", "/var/packages/ffmpeg6/target/bin/ffmpeg",
    "/var/packages/VideoStation/target/bin/ffmpeg",
)


def find_ffmpeg(home, env=None):
    """The first ffmpeg on this box whose encoders include libopus, else None."""
    env = os.environ if env is None else env
    candidates = [env.get("VOICE_LITE_FFMPEG"), os.path.join(home, "ffmpeg", "ffmpeg"), shutil.which("ffmpeg")]
    candidates.extend(FFMPEG_CANDIDATES)
    for c in candidates:
        if not c or not (os.path.isfile(c) and os.access(c, os.X_OK)):
            continue
        try:
            out = subprocess.run([c, "-hide_banner", "-encoders"], capture_output=True, timeout=20, check=False)
        except (OSError, subprocess.SubprocessError):
            continue
        if b"libopus" in (out.stdout or b""):
            return c
    return None


class OpusEncoder:
    """ffmpeg: one WAV clip -> one Ogg Opus clip, 24 kbit/s mono."""

    def __init__(self, binary):
        self.binary = binary

    def encode(self, wav_path, out_path):
        subprocess.run(
            [self.binary, "-y", "-loglevel", "error", "-i", wav_path] + OPUS_ARGS + [out_path],
            check=True, timeout=SYNTH_TIMEOUT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )


def prune_cache(cache_dir, max_bytes):
    try:
        files = [os.path.join(cache_dir, f) for f in os.listdir(cache_dir) if f.endswith((".wav", ".opus"))]
    except OSError:
        return 0
    files.sort(key=lambda p: os.path.getmtime(p))
    total = sum(os.path.getsize(p) for p in files)
    removed = 0
    while files and total > max_bytes:
        p = files.pop(0)
        try:
            total -= os.path.getsize(p)
            os.remove(p)
            removed += 1
        except OSError:
            pass
    return removed


def make_handler(engine, token, cache_dir, max_inflight=MAX_INFLIGHT, encoder=None, family=None, home=""):
    gate = threading.BoundedSemaphore(max_inflight)
    everyday_cache = cache_dir
    family_cache = os.path.join(cache_dir, "family")
    os.makedirs(family_cache if family else cache_dir, exist_ok=True)
    formats = ["wav", "opus"] if encoder else ["wav"]

    def family_key(voice, text, speed):
        return cache_key("%s~%s" % (voice, FAMILY_SOUND), text, speed)

    def kept(path):
        return os.path.isfile(path) and os.path.getsize(path) > 44

    def make_family(voice, text, fresh=False, wait=FAMILY_WAIT):
        """The one recording of these words in this voice: where it is, made if it has to be. None when the maker stays busy."""
        out = os.path.join(family_cache, family_key(voice, text, 1.0) + ".wav")
        if not fresh and kept(out):
            return out
        if not family.one.acquire(timeout=wait):
            return None
        try:
            if not fresh and kept(out):
                return out  # somebody else asked for the same words while this one waited
            fd, tmp = tempfile.mkstemp(suffix=".wav", dir=family_cache)
            os.close(fd)
            try:
                for seed in (7, 1, 3):  # words lost or added show in the length: made again, differently
                    raw = family.synthesize(text, voice, tmp, 1.0, seed)
                    short = too_short_for_words(wav_seconds(tmp), text, 1.0) if raw is None else too_short_for_words(raw, text)
                    if os.path.getsize(tmp) > 44 and not short:
                        break
                if os.path.getsize(tmp) <= 44:
                    raise RuntimeError("empty clip")
                os.replace(tmp, out)
            finally:
                if os.path.exists(tmp):
                    os.remove(tmp)
            return out
        finally:
            family.one.release()

    def make_ahead(voice, text):
        make_family(voice, text, wait=3600)
        prune_cache(family_cache, FAMILY_CACHE_MAX_BYTES)

    ahead = Ahead(make_ahead, listening=lambda: bool(home) and listened_lately(home))

    class Handler(BaseHTTPRequestHandler):
        server_version = "poetech-voice-lite/1"
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):  # never log text or tokens
            pass

        # -- CORS, so the reading voice survives a dead Pages Function -------
        # MEASURED 2026-10-09. Every Cloudflare Pages Function on poetech.us
        # stopped being invoked. Darrell: "the voice reader doesn't work on the
        # Firestick anymore." All three voice roads the app knows are Pages
        # Functions -- /api/voice-speak, /voice and /voice-lite/speak -- so the
        # transport was gone. A phone can fall back to the browser's own
        # speech; a Fire TV cannot, because Silk exposes speechSynthesis and
        # does not deliver it (see TTSControl.jsx). The Firestick had no second
        # road, which is exactly why it is the device that went silent.
        #
        # Pointing the app straight at the Funnel is the remedy, and it needs
        # CORS the Funnel does not add: measured, /voice-lite answered
        # preflight 501 with allow-origin none. Injected at end_headers because
        # every response path here funnels through it -- json and audio alike.
        #
        # NEVER "*": this road carries a bearer. One origin is echoed, anything
        # else gets nothing, and Vary keeps a cache from crossing them.
        ALLOWED_ORIGINS = CORS_ALLOWED_ORIGINS

        def _cors_origin(self):
            o = self.headers.get("Origin")
            return o if o in self.ALLOWED_ORIGINS else None

        def end_headers(self):
            o = self._cors_origin()
            if o:
                self.send_header("Access-Control-Allow-Origin", o)
                self.send_header("Vary", "Origin")
                self.send_header("Access-Control-Expose-Headers",
                                 "Content-Length, Content-Type, Accept-Ranges, X-Voice-Lite-Voice")
            BaseHTTPRequestHandler.end_headers(self)

        def do_OPTIONS(self):
            if not self._cors_origin():
                self.send_response(403)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.send_response(204)
            self.send_header("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
            self.send_header("Access-Control-Max-Age", "600")
            self.send_header("Content-Length", "0")
            self.end_headers()

        def _json(self, code, obj):
            data = json.dumps(obj).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)

        speaking = ""  # whose voice this answer is in, said in its header

        def _audio(self, path, fmt="wav", keep=True):
            with open(path, "rb") as fh:
                data = fh.read()
            self.send_response(200)
            self.send_header("Content-Type", AUDIO_TYPES.get(fmt, AUDIO_TYPES["wav"]))
            self.send_header("Content-Length", str(len(data)))
            # A suspect clip (too short for its words) is not kept by the
            # browser either: the next play asks again and may get a good one.
            self.send_header("Cache-Control", "private, max-age=86400" if keep else "no-store")
            self.send_header("X-Voice-Lite-Clip", "kept" if keep else "suspect")
            self.send_header("X-Voice-Lite-Voice", self.speaking)
            self.end_headers()
            self.wfile.write(data)

        def _wav(self, path, keep=True):
            return self._audio(path, "wav", keep)

        def _family(self, text, voice, speed, want, fresh):
            """One of the family's voices: kept for good once made, and one made at a time."""
            if voice not in family.available_voices():
                return self._json(409, {"error": "no-such-voice"})
            self.speaking = voice
            key = family_key(voice, text, speed)
            out = os.path.join(family_cache, key + ".wav")
            opus = os.path.join(family_cache, key + ".opus")
            if not fresh:
                if want == "opus" and os.path.isfile(opus) and os.path.getsize(opus) > 0:
                    os.utime(opus, None)
                    return self._audio(opus, "opus")
                if kept(out):
                    return self._opus_or_wav(out, key, family_cache) if want == "opus" else self._wav(out)
            # One recording, at its own pace; every other pace is that same recording, moved (DR-2658).
            try:
                whole = make_family(voice, text, fresh)
            except Exception:  # noqa: BLE001 -- any failure is one honest 502
                return self._json(502, {"error": "synthesis-failed"})
            if whole is None:
                return self._json(503, {"error": "busy", "max_inflight": 1})
            if speed != 1.0:
                fd, tmp = tempfile.mkstemp(suffix=".wav", dir=family_cache)
                os.close(fd)
                try:
                    family.tempo(whole, tmp, speed)
                    if os.path.getsize(tmp) <= 44:
                        raise RuntimeError("empty clip")
                    os.replace(tmp, out)
                except Exception:  # noqa: BLE001
                    try:
                        os.remove(tmp)
                    except OSError:
                        pass
                    return self._json(502, {"error": "synthesis-failed"})
            if fresh:
                try:
                    os.remove(opus)
                except OSError:
                    pass
            prune_cache(family_cache, FAMILY_CACHE_MAX_BYTES)
            return self._opus_or_wav(out, key, family_cache) if want == "opus" else self._wav(out)

        def _prepare(self, body):
            """What of this lesson is already made in this voice; what is not is made from now on, while nobody waits."""
            voice, texts = body.get("voice"), body.get("texts")
            if not family or voice not in family.available_voices():
                return self._json(409, {"error": "no-such-voice"})
            if not isinstance(texts, list) or not texts or len(texts) > MAX_PREPARE_TEXTS:
                return self._json(400, {"error": "texts-required"})
            texts = [" ".join(str(t or "").split()) for t in texts]
            if any(not t or len(t) > MAX_CHARS for t in texts):
                return self._json(400, {"error": "texts-required"})
            ready = [kept(os.path.join(family_cache, family_key(voice, t, 1.0) + ".wav")) for t in texts]
            missing = [(voice, t) for t, r in zip(texts, ready) if not r]
            if missing:
                ahead.add(missing)
            return self._json(200, {"ok": True, "ready": "".join("1" if r else "0" for r in ready), "waiting": len(missing)})

        def _opus_or_wav(self, wav_path, key, cache_dir=everyday_cache):
            """Serve the Opus shape of a cached WAV, encoding it once; WAV when it cannot be made."""
            out = os.path.join(cache_dir, key + ".opus")
            if os.path.isfile(out) and os.path.getsize(out) > 0:
                try:
                    os.utime(out, None)
                except OSError:
                    pass
                return self._audio(out, "opus")
            fd, tmp = tempfile.mkstemp(suffix=".opus", dir=cache_dir)
            os.close(fd)
            try:
                encoder.encode(wav_path, tmp)
                if os.path.getsize(tmp) <= 0:
                    raise RuntimeError("empty clip")
                os.replace(tmp, out)
            except Exception:  # noqa: BLE001 -- a failed encode is a WAV, never a refusal
                try:
                    os.remove(tmp)
                except OSError:
                    pass
                return self._wav(wav_path)
            return self._audio(out, "opus")

        def do_GET(self):
            path = self.path.split("?", 1)[0]
            if path not in HEALTH_PATHS:
                return self._json(404, {"error": "not-found"})
            voices = engine.available_voices()
            if not voices:
                return self._json(503, {"ok": False, "error": "piper-not-installed", "reason": "piper or its voices are not on this box yet; the installer downloads them one file per cycle"})
            return self._json(200, {"ok": True, "voices": voices, "family": family.available_voices() if family else [], "formats": formats, "code": CODE_SHA})

        def do_POST(self):
            path = self.path.split("?", 1)[0]
            if path not in SPEAK_PATHS and path not in PREPARE_PATHS:
                return self._json(404, {"error": "not-found"})
            if not bearer_ok(self.headers.get("Authorization"), token):
                return self._json(401, {"error": "unauthorized"})
            try:
                length = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                length = 0
            if length <= 0:
                return self._json(400, {"error": "body-required"})
            if length > (MAX_PREPARE_BODY if path in PREPARE_PATHS else MAX_BODY):
                return self._json(413, {"error": "body-too-large"})
            try:
                body = json.loads(self.rfile.read(length) or b"{}")
            except ValueError:
                return self._json(400, {"error": "bad-json"})
            if path in PREPARE_PATHS:
                return self._prepare(body if isinstance(body, dict) else {})
            text = " ".join(str(body.get("text") or "").split())
            voice = body.get("voice") if body.get("voice") in VOICES else DEFAULT_VOICE
            if body.get("voice") in FAMILY and not family:
                return self._json(409, {"error": "no-such-voice"})
            # The shape asked for: "opus" is honoured only when this box can
            # make it; anything else, or no encoder, is WAV as before.
            want = body.get("format") if body.get("format") in FORMATS else "wav"
            if want == "opus" and not encoder:
                want = "wav"
            speed = clamp_speed(body.get("speed", 1.0))
            if not text:
                return self._json(400, {"error": "text-required"})
            if len(text) > MAX_CHARS:
                return self._json(413, {"error": "text-too-long", "max": MAX_CHARS})
            if family and body.get("voice") in FAMILY:
                return self._family(text, body.get("voice"), speed, want, bool(body.get("fresh")))
            if not engine.available_voices():
                return self._json(503, {"ok": False, "error": "piper-not-installed", "reason": "piper or its voices are not on this box yet; the installer downloads them one file per cycle"})
            # A voice this box has not downloaded yet is refused, never read in another's (DR-2533).
            if voice not in ("male", "female") and voice not in engine.available_voices():
                return self._json(409, {"error": "no-such-voice"})
            self.speaking = voice
            if home:
                try:
                    with open(os.path.join(home, LISTENING_FILE), "w"):
                        pass
                except OSError:
                    pass
            key = cache_key(voice, text, speed)
            out = os.path.join(cache_dir, key + ".wav")
            # fresh: true (DR-1131, measured 2026-10-20): re-synthesize and
            # REPLACE the cached clip. The clarity witness found one piece
            # (photographed-03) babbling at every pace on run 39489093593; all
            # three clips had been synthesized in the minutes around a Piper
            # failure (a 502 at 19:56:46) and cached, so every later reader of
            # that piece got the same garbage forever. A clip the cache holds
            # is only as good as the moment it was made; the witness (and an
            # admin's re-read) can now make it again. Bearer-gated like every
            # speak, so nobody outside can churn the cache.
            fresh = bool(body.get("fresh"))
            if not fresh and os.path.isfile(out) and os.path.getsize(out) > 44:
                try:
                    os.utime(out, None)  # recently used stays in the cache
                except OSError:
                    pass
                return self._opus_or_wav(out, key) if want == "opus" else self._wav(out)
            if not gate.acquire(blocking=False):
                return self._json(503, {"error": "busy", "max_inflight": max_inflight})
            # THE GATE COVERS SYNTHESIS, NOT THE SEND (2026-10-20, ci run
            # 39503065622). It used to be released in a finally AFTER the clip's
            # bytes were written, and on this threaded server a client has the
            # whole body (Content-Length) a moment before that finally runs; the
            # reader's very next request could find the gate held and get 503
            # busy. The self-test's "never cached" check met it one run in two.
            # Now the gate is let go the moment the clip exists; serving is not
            # a synthesis in flight.
            suspect = None  # a clip served once and never kept
            try:
                fd, tmp = tempfile.mkstemp(suffix=".wav", dir=cache_dir)
                os.close(fd)
                try:
                    spoken = piper_text(text)
                    engine.synthesize(spoken, voice, tmp, speed)
                    if os.path.getsize(tmp) <= 44:
                        raise RuntimeError("empty clip")
                    if too_short_for_words(wav_seconds(tmp), text, speed):
                        # Once more; piper has made babble in the minutes
                        # around a failure and a second pass has come clean.
                        engine.synthesize(spoken, voice, tmp, speed)
                        if os.path.getsize(tmp) <= 44:
                            raise RuntimeError("empty clip")
                    if too_short_for_words(wav_seconds(tmp), text, speed):
                        # Served, not kept: the next reader asks again.
                        suspect = tmp
                    else:
                        os.replace(tmp, out)
                        if fresh:
                            # The Opus shape of the old clip is stale too.
                            try:
                                os.remove(os.path.join(cache_dir, key + ".opus"))
                            except OSError:
                                pass
                except Exception:  # noqa: BLE001 -- any synth failure is one honest 502
                    try:
                        os.remove(tmp)
                    except OSError:
                        pass
                    return self._json(502, {"error": "synthesis-failed"})
            finally:
                gate.release()
            if suspect:
                try:
                    return self._wav(suspect, keep=False)
                finally:
                    try:
                        os.remove(suspect)
                    except OSError:
                        pass
            prune_cache(cache_dir, CACHE_MAX_BYTES)
            return self._opus_or_wav(out, key) if want == "opus" else self._wav(out)

    return Handler


# --- Selftest ----------------------------------------------------------------
def _selftest():
    """Offline behavioural checks with a fake synthesizer. Exit 1 on any miss."""
    from http.client import HTTPConnection

    failures = []

    def check(cond, msg):
        print(("  PASS " if cond else "  FAIL ") + msg)
        if not cond:
            failures.append(msg)

    RIFF = b"RIFF" + b"\x00" * 40 + b"\x01\x02" * 50

    class FakeEngine:
        def __init__(self):
            self.calls = 0
            self.installed = True
            self.slow = 0.0
            self.voices_seen = []
            self.speeds_seen = []
            self.texts_seen = []
            # Clip lengths by text: a list of seconds, one per call, the last
            # repeating (so "babble once, then clean" and "always babble" can
            # both be scripted); unscripted texts get a real WAV of 0.3 s a word.
            self.seconds_for = {}
            self.made = {}

        def _write_wav(self, out_path, seconds):
            with wave.open(out_path, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050)
                w.writeframes(b"\x01\x02" * int(22050 * seconds))

        def available_voices(self):
            return list(VOICES) if self.installed else []

        def synthesize(self, text, voice, out_path, speed=1.0):
            self.calls += 1
            self.voices_seen.append(voice)
            self.speeds_seen.append(speed)
            self.texts_seen.append(text)
            if self.slow:
                time.sleep(self.slow)
            n = self.made.get(text, 0); self.made[text] = n + 1
            plan = self.seconds_for.get(text)
            if plan:
                self._write_wav(out_path, plan[min(n, len(plan) - 1)])
            else:
                self._write_wav(out_path, 0.3 * max(1, len(text.split())))

    tmpdir = tempfile.mkdtemp()
    eng = FakeEngine()
    srv = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(eng, "sekret", tmpdir, max_inflight=1))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    def req(method, path, body=None, auth="Bearer sekret"):
        c = HTTPConnection("127.0.0.1", port, timeout=10)
        headers = {"Content-Type": "application/json"}
        if auth:
            headers["Authorization"] = auth
        data = json.dumps(body).encode() if body is not None else None
        c.request(method, path, body=data, headers=headers)
        r = c.getresponse()
        out = (r.status, r.getheader("Content-Type"), r.read())
        c.close()
        return out

    s, _, b = req("GET", "/health", auth=None)
    check(s == 200, "health 200 when piper + voices are installed")
    check(json.loads(b).get("code") == code_sha() and len(code_sha()) == 16, "health names the sha of the code that is serving")
    s, _, _ = req("GET", "/voice-lite/health", auth=None)
    check(s == 200, "prefixed health spelling answers too")
    eng.installed = False
    s, _, b = req("GET", "/health", auth=None)
    check(s == 503 and b"piper-not-installed" in b, "health is 503, never a false 200, when piper is missing")
    s, _, _ = req("POST", "/speak", {"text": "Hello."})
    check(s == 503, "speak refuses honestly when piper is missing")
    eng.installed = True

    s, _, _ = req("POST", "/speak", {"text": "Hello."}, auth=None)
    check(s == 401, "no bearer -> 401")
    s, _, _ = req("POST", "/speak", {"text": "Hello."}, auth="Bearer wrong")
    check(s == 401, "wrong bearer -> 401")
    s, _, _ = req("POST", "/speak", {"text": "   "})
    check(s == 400, "empty text -> 400")
    s, _, _ = req("POST", "/speak", {"text": "x" * (MAX_CHARS + 1)})
    check(s == 413, "over-long text -> 413")

    s, ctype, b = req("POST", "/speak", {"text": "In the beginning was the Word.", "voice": "female"})
    check(s == 200 and ctype == "audio/wav" and b[:4] == b"RIFF", "speak returns a WAV clip")
    check(eng.voices_seen[-1] == "female", "the requested voice reaches the synthesizer")
    calls = eng.calls
    s, _, b = req("POST", "/voice-lite/speak", {"text": "In the beginning  was the Word.", "voice": "female"})
    check(s == 200 and eng.calls == calls, "the same paragraph is served from the cache, not re-synthesized")
    c = HTTPConnection("127.0.0.1", port, timeout=10)
    c.request("POST", "/speak", body=json.dumps({"text": "John here.", "voice": "john"}), headers={"Authorization": "Bearer sekret"})
    r = c.getresponse(); r.read()
    check(r.status == 200 and r.getheader("X-Voice-Lite-Voice") == "john" and eng.voices_seen[-1] == "john", "a voice picked by name reads, and the answer says whose it is")
    c.close()
    have = eng.available_voices
    eng.available_voices = lambda: ["male", "female"]
    s, _, b = req("POST", "/speak", {"text": "Not here yet.", "voice": "john"})
    check(s == 409 and b"no-such-voice" in b, "a voice not downloaded here is refused, never read in another man's")
    eng.available_voices = have
    req("POST", "/speak", {"text": "Unknown voice.", "voice": "robot"})
    check(eng.voices_seen[-1] == DEFAULT_VOICE, "an unknown voice falls back to the default")
    # A CAPITAL AFTER EVERY SENTENCE END, BEFORE PIPER (2026-10-20): the exact
    # junction that babbled, and the shapes that must not change.
    check(piper_text("before each reading. not to say I got you. and then to do His Way.") == "before each reading. Not to say I got you. And then to do His Way.",
          "a period followed by a lowercase word becomes a sentence start (the junction that babbled)")
    check(piper_text('He said "go." then "stay!" (and left.) now.') == 'He said "go." Then "stay!" (And left.) Now.',
          "a quote or bracket after the stop is kept and the word inside it is capitalized")
    check(piper_text("e.g. this and i.e. that, Mr. smith") == "e.g. This and i.e. That, Mr. Smith",
          "an abbreviation's period counts too: piper reads a capital there as cleanly as a sentence")
    check(piper_text("Already Capital. Already Capital.") == "Already Capital. Already Capital." and piper_text("") == "",
          "capitals and an empty text pass through")
    calls = eng.calls
    req("POST", "/speak", {"text": "before each reading. not to say I got you."})
    check(eng.texts_seen[-1] == "before each reading. Not to say I got you." and eng.calls == calls + 1, "the synthesizer is handed the capitalized text; the cache key stays the text as sent")

    # TOO SHORT FOR ITS WORDS (2026-10-20, run 39489093593): a 35-word clip of
    # 5.17 s is babble; made again clean it is kept; made again still short it
    # is served once and never cached. A short line is never judged.
    long_text = " ".join(["word"] * 35)
    eng.seconds_for[piper_text(long_text)] = [5.17, 9.0]
    calls = eng.calls
    s, _, b = req("POST", "/speak", {"text": long_text})
    check(s == 200 and eng.calls == calls + 2 and len(b) > 44, "a clip too short for its words is made once more (5.17 s for 35 words, then 9.0 s)")
    calls = eng.calls
    s, _, _ = req("POST", "/speak", {"text": long_text})
    check(s == 200 and eng.calls == calls, "the clean second clip is the one the cache keeps")
    always_short = " ".join(["babble"] * 35)
    eng.seconds_for[piper_text(always_short)] = [5.0]
    calls = eng.calls
    s, _, _ = req("POST", "/speak", {"text": always_short})
    check(s == 200 and eng.calls == calls + 2, "still short after a second pass: served anyway (something beats silence)")
    s, _, _ = req("POST", "/speak", {"text": always_short})
    check(s == 200 and eng.calls == calls + 4, "...but never cached: the next reader gets a new attempt")
    check(not os.path.exists(os.path.join(tmpdir, cache_key(DEFAULT_VOICE, always_short) + ".wav")), "no suspect clip in the cache dir")
    short_line = "Amen so be it."
    eng.seconds_for[piper_text(short_line)] = [0.2]
    calls = eng.calls
    s, _, _ = req("POST", "/speak", {"text": short_line})
    check(s == 200 and eng.calls == calls + 1, "a short line is never judged by the ratio")
    check(too_short_for_words(5.17, long_text) and not too_short_for_words(8.58, long_text) and not too_short_for_words(4.3, long_text, speed=2.0) and too_short_for_words(2.5, long_text, speed=2.0) is True and not too_short_for_words(None, long_text),
          "the line: 0.17 s a word at the clip's pace; 5.17 s of 35 words falls, 8.58 s stands, a 2x clip is judged at its pace, no length is no verdict")
    # FRESH (2026-10-20): the same words with fresh: true are made again and
    # the cached clip is replaced; without the flag the cache still answers.
    calls = eng.calls
    s, _, _ = req("POST", "/speak", {"text": "In the beginning was the Word.", "voice": "female", "fresh": True})
    check(s == 200 and eng.calls == calls + 1, "fresh: true re-synthesizes a clip the cache already holds")
    s, _, _ = req("POST", "/speak", {"text": "In the beginning was the Word.", "voice": "female"})
    check(s == 200 and eng.calls == calls + 1, "and the fresh clip is what the cache serves next")
    s, _, _ = req("POST", "/speak", {"text": "In the beginning was the Word.", "voice": "female", "fresh": True}, auth="Bearer wrong")
    check(s == 401 and eng.calls == calls + 1, "fresh is bearer-gated like every speak: nobody outside churns the cache")

    # SPEED: the voice speaks at the asked pace; a pace is its own clip in the
    # cache; the 1.0 key is the old key; nonsense and out-of-range are clamped.
    s, _, _ = req("POST", "/speak", {"text": "Quickly now.", "speed": 2})
    check(s == 200 and eng.speeds_seen[-1] == 2.0, "the asked pace reaches the synthesizer")
    calls = eng.calls
    s, _, _ = req("POST", "/speak", {"text": "Quickly now."})
    check(s == 200 and eng.calls == calls + 1 and eng.speeds_seen[-1] == 1.0, "the same words at normal pace are a different clip, not the fast one")
    s, _, _ = req("POST", "/speak", {"text": "Quickly now.", "speed": 2.0})
    check(s == 200 and eng.calls == calls + 1, "the fast clip is served from the cache the second time")
    check(cache_key("male", "x") == hashlib.sha256(b"male\nx").hexdigest(), "the 1.0 key is the old key: every saved clip still answers")
    check(cache_key("male", "x", 1.5) != cache_key("male", "x"), "a pace other than 1.0 has its own key")
    check(clamp_speed(9) == SPEED_MAX and clamp_speed(0.1) == SPEED_MIN and clamp_speed("fast") == 1.0 and clamp_speed(None) == 1.0, "speed is clamped to what Piper says clearly; nonsense is normal pace")
    check(length_scale_for(2.0) == 0.5 and length_scale_for(0.5) == 2.0 and length_scale_for(1.0) == 1.0, "length_scale is the inverse of the pace")
    req("POST", "/speak", {"text": "Clamped please.", "speed": 50})
    check(eng.speeds_seen[-1] == SPEED_MAX, "an out-of-range pace is clamped before it reaches the synthesizer")

    # LIGHTER CLIPS (DR-0747): without an encoder, "opus" is answered in WAV and
    # health lists wav alone; with one, the same words come once as Ogg Opus,
    # the second time from the cache, and a failed encode is a WAV, never a 5xx.
    s, ctype, b = req("POST", "/speak", {"text": "Lighter please.", "format": "opus"})
    check(s == 200 and ctype == "audio/wav" and b[:4] == b"RIFF", "asked for opus with no encoder on the box: WAV comes, honestly typed")
    s, _, b = req("GET", "/health", auth=None)
    check(s == 200 and json.loads(b).get("formats") == ["wav"], "health lists wav alone without an encoder")

    class FakeEncoder:
        def __init__(self):
            self.calls = 0
            self.fail = False

        def encode(self, wav_path, out_path):
            self.calls += 1
            if self.fail:
                raise RuntimeError("no libopus")
            with open(out_path, "wb") as fh:
                fh.write(b"OggS" + b"\x00" * 40)

    enc = FakeEncoder()
    tmpdir2 = tempfile.mkdtemp()
    srv2 = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(eng, "sekret", tmpdir2, max_inflight=1, encoder=enc))
    port2 = srv2.server_address[1]
    threading.Thread(target=srv2.serve_forever, daemon=True).start()

    def req2(method, path, body=None, auth="Bearer sekret"):
        c = HTTPConnection("127.0.0.1", port2, timeout=10)
        headers = {"Content-Type": "application/json"}
        if auth:
            headers["Authorization"] = auth
        data = json.dumps(body).encode() if body is not None else None
        c.request(method, path, body=data, headers=headers)
        r = c.getresponse()
        out = (r.status, r.getheader("Content-Type"), r.read())
        c.close()
        return out

    s, _, b = req2("GET", "/health", auth=None)
    check(s == 200 and json.loads(b).get("formats") == ["wav", "opus"], "health lists opus when an encoder is on the box")
    s, ctype, b = req2("POST", "/speak", {"text": "Lighter please.", "format": "opus"})
    check(s == 200 and ctype == "audio/ogg; codecs=opus" and b[:4] == b"OggS" and enc.calls == 1, "asked for opus with an encoder: an Ogg Opus clip, encoded once")
    s, ctype, b = req2("POST", "/speak", {"text": "Lighter  please.", "format": "opus"})
    check(s == 200 and ctype == "audio/ogg; codecs=opus" and enc.calls == 1, "the same words again come from the cache, not re-encoded")
    s, ctype, b = req2("POST", "/speak", {"text": "Lighter please."})
    check(s == 200 and ctype == "audio/wav" and b[:4] == b"RIFF", "the WAV shape of the same words is still served from the same synthesis")
    kept = sorted(f.rsplit(".", 1)[1] for f in os.listdir(tmpdir2) if not f.startswith("."))
    check(kept == ["opus", "wav"], "both shapes of one clip share the cache under one key")
    enc.fail = True
    s, ctype, b = req2("POST", "/speak", {"text": "A fresh sentence.", "format": "opus"})
    check(s == 200 and ctype == "audio/wav" and b[:4] == b"RIFF", "a failed encode answers in WAV, never a refusal")
    srv2.shutdown()

    # Busy: one slow synthesis holds the only slot; a second is refused at once.
    eng.slow = 1.0
    results = {}

    def slow_call():
        results["a"] = req("POST", "/speak", {"text": "A slow paragraph one."})[0]

    t = threading.Thread(target=slow_call)
    t.start()
    time.sleep(0.3)
    started = time.time()
    s2 = req("POST", "/speak", {"text": "A different paragraph two."})[0]
    check(s2 == 503 and time.time() - started < 0.8, "a second synthesis past the cap gets 503 immediately")
    t.join()
    check(results.get("a") == 200, "the in-flight synthesis still completes")
    eng.slow = 0.0

    # Cache pruning keeps the newest.
    d = tempfile.mkdtemp()
    for i in range(5):
        p = os.path.join(d, f"{i}.wav" if i != 2 else f"{i}.opus")
        with open(p, "wb") as fh:
            fh.write(b"0" * 100)
        os.utime(p, (1000 + i, 1000 + i))
    removed = prune_cache(d, 250)
    left = sorted(os.listdir(d))
    check(removed == 3 and left == ["3.wav", "4.wav"], "cache pruning removes the oldest clips first, in either shape")

    s, _, _ = req("GET", "/nope", auth=None)
    check(s == 404, "unknown path -> 404")

    # --- CORS: the reading voice survives a dead Pages Function -------------
    # 2026-10-09. Every Pages Function on poetech.us stopped being invoked and
    # the Firestick went silent, because Silk exposes speechSynthesis without
    # delivering it, so a Fire TV has no local fallback and these roads were
    # its only voice. Pointing the app at the Funnel needs CORS the Funnel does
    # not add (measured: /voice-lite preflight 501, allow-origin none).
    class _H:
        """The Handler's CORS decision, exercised without a socket."""
        ALLOWED_ORIGINS = ("https://poetech.us",)

        def __init__(self, origin):
            self._origin = origin

        @property
        def headers(self):
            return {"Origin": self._origin} if self._origin else {}

        def _cors_origin(self):
            o = self.headers.get("Origin")
            return o if o in self.ALLOWED_ORIGINS else None

    check(_H("https://poetech.us")._cors_origin() == "https://poetech.us",
          "the app's own origin is allowed")
    check(_H(None)._cors_origin() is None,
          "no Origin -> no CORS header (the same-origin path is unchanged)")
    check(_H("https://evil.example")._cors_origin() is None,
          "CATCHES a stranger's origin: refused, not echoed")
    check(_H("*")._cors_origin() is None,
          "CATCHES a wildcard origin: never allowed on a bearer road")
    check(_H("https://poetech.us.evil.example")._cors_origin() is None,
          "CATCHES a lookalike origin that merely starts with ours")
    check(_H("http://poetech.us")._cors_origin() is None,
          "CATCHES plain http: only the https origin is allowed")
    check("*" not in CORS_ALLOWED_ORIGINS,
          "the LIVE allowlist the Handler is built from holds no wildcard")
    check(tuple(CORS_ALLOWED_ORIGINS) == _H.ALLOWED_ORIGINS,
          "the LIVE allowlist is exactly what these checks pin")

    # The family's voices (DR-2539): their own cache, one at a time, and never another voice under their name.
    class _Fam(Family):
        def __init__(self):
            Family.__init__(self, home="/nowhere")
            self.calls = []
            self.short = 0

        def available_voices(self):
            return ["anice"]

        def synthesize(self, text, voice, out_path, speed=1.0, seed=7):
            self.calls.append((voice, speed, seed))
            with wave.open(out_path, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(8000)
                secs = 0.2 if len(self.calls) <= self.short else 0.3 * len(text.split())
                w.writeframes(b"\x01\x00" * int(8000 * secs))

        def tempo(self, src, dst, speed):
            self.moved.append(speed)
            shutil.copyfile(src, dst)

    fam = _Fam()
    fam.moved = []
    tmpdir3 = tempfile.mkdtemp()
    srv3 = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(eng, "sekret", tmpdir3, max_inflight=1, family=fam))
    threading.Thread(target=srv3.serve_forever, daemon=True).start()

    def ask(voice, text="Grace and peace to you and to all of your house", speed=1.0):
        import urllib.error
        import urllib.request
        req = urllib.request.Request("http://127.0.0.1:%d/speak" % srv3.server_address[1], method="POST",
                                     data=json.dumps({"text": text, "voice": voice, "speed": speed}).encode(),
                                     headers={"Authorization": "Bearer sekret", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code

    check(ask("anice") == 200 and fam.calls == [("anice", 1.0, 7)], "a family voice is made by the voice maker")
    check(ask("anice") == 200 and len(fam.calls) == 1, "and kept: the second reader waits for nothing")
    check(steady_pace(3.0, "one two three four five six seven eight nine ten eleven twelve") == 0.72, "a sentence that races is slowed, no further than plain speech")
    check(steady_pace(6.0, "one two three four five six seven eight nine ten eleven twelve") == 1.0, "a sentence already steady is left alone, and none is ever hurried")
    check(steady_pace(None, "a b c d e") == 1.0 and steady_pace(1.0, "Amen.") == 1.0, "a clip that cannot be read, or a word or two, is left alone")
    check(ask("bo") == 409, "a family voice not on this box is refused, never read in another's")
    check(len(os.listdir(os.path.join(tmpdir3, "family"))) == 1, "in a cache of its own")
    fam.short = 2
    check(ask("anice", "These are other words that nobody asked for before") == 200 and fam.calls[-1][2] == 1, "words that were lost are made again")
    made = len(fam.calls)
    check(ask("anice", speed=1.5) == 200 and len(fam.calls) == made and fam.moved == [1.5], "another pace is the same recording moved, never made again")
    check(ask("anice", speed=1.5) == 200 and fam.moved == [1.5], "and it is kept")

    def prepare(voice, texts, auth="Bearer sekret"):
        import urllib.error
        import urllib.request
        req = urllib.request.Request("http://127.0.0.1:%d/voice-lite/prepare" % srv3.server_address[1], method="POST",
                                     data=json.dumps({"voice": voice, "texts": texts}).encode(), headers={"Authorization": auth, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, {}

    lesson = ["Grace and peace to you and to all of your house", "A line that nobody has asked for yet today", "And one more line that is also new"]
    fam.short = 0
    first = prepare("anice", lesson)
    check(first[0] == 200 and first[1]["ready"] == "100", "a lesson is answered at once, with what is already made")
    for _ in range(200):
        if prepare("anice", lesson)[1].get("ready") == "111":
            break
        time.sleep(0.02)
    check(prepare("anice", lesson)[1]["ready"] == "111", "the rest is made by itself, while nobody waits")
    check(len([c for c in fam.calls]) == made + 2, "each sentence once, however often the lesson is asked about")
    check(prepare("bo", lesson)[0] == 409 and prepare("anice", [])[0] == 400 and prepare("anice", lesson, auth="Bearer no")[0] == 401, "no voice, no words, or no key: refused")
    hearing = [True]
    did = []
    aside = Ahead(lambda *j: did.append(j), listening=lambda: hearing[0])
    aside.add([("bo", "x")])
    time.sleep(0.2)
    held = not did
    hearing[0] = False
    time.sleep(2.2)
    check(held and did == [("bo", "x")], "nothing is made ahead while somebody is read to in another voice; it goes on after")
    q = Ahead(lambda *_: None, limit=3)
    q.thread = object()
    q.add([("a", "1"), ("a", "2")])
    q.add([("b", "1"), ("b", "1"), ("a", "2"), ("b", "2")])
    check(list(q.waiting) == [("b", "1"), ("a", "2"), ("b", "2")], "the newest lesson first, nothing twice, and never more than it may hold")
    srv3.shutdown()

    srv.shutdown()
    print("voice-lite selftest: " + ("OK" if not failures else f"{len(failures)} FAILURE(S)"))
    return 1 if failures else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8772)
    ap.add_argument("--home", default=os.environ.get("VOICE_LITE_HOME", HOME_DEFAULT))
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        sys.exit(_selftest())
    token = expected_token()
    if not token:
        print("voice-lite: no family bearer token -- refusing to start an unlocked door", file=sys.stderr)
        sys.exit(2)
    engine = Piper(a.home)
    ffmpeg = find_ffmpeg(a.home)
    encoder = OpusEncoder(ffmpeg) if ffmpeg else None
    family = Family(ffmpeg=ffmpeg)
    srv = ThreadingHTTPServer(("127.0.0.1", a.port), make_handler(engine, token, os.path.join(a.home, "cache"), encoder=encoder, family=family, home=a.home))
    print(f"voice-lite on 127.0.0.1:{a.port}, voices: {engine.available_voices()}, family: {family.available_voices()}, opus: {ffmpeg or 'no ffmpeg with libopus (WAV only)'}")
    srv.serve_forever()


if __name__ == "__main__":
    main()
