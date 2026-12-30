// =============================================================================
// voice-pitch-clip — Deepest to Highest, on a RECORDED voice (DR-2568)
// =============================================================================
// Darrell 2026-12-30, the reader's panel, his own voice picked: "The voice does
// not change when you click on high, low, or medium... None of that works."
//
// MEASURED: he was right. The pitch reached one place, the phone's own speech
// engine (tts.js, u.pitch). His voice, the family's voices and the house's man
// and woman are recordings played on an <audio> element, and no line on that
// road ever read the setting. The chip lit up and the sound was the same.
//
// A recording is changed here, on the device, before it is played: the sound is
// stretched without changing its pitch (WSOLA: short overlapping windows, each
// laid down where it best matches the one before), then read back faster or
// slower by the same amount. The words take exactly the time they took, so the
// highlight, the joined file and the lock screen are untouched, and a lesson
// saved on the phone changes with no signal.
//
// The steps are smaller than the phone engine's own numbers on purpose: a
// recording moved by 1.6 is a cartoon. These are plainly heard and still a person.
// =============================================================================
import { decodeToPcm, parseWav, pcmToWav } from './joined-clip.js';

const STEPS = [
  [0.6, 0.8],
  [0.8, 0.9],
  [1, 1],
  [1.3, 1.12],
  [1.6, 1.25],
];

/** How far a recording's pitch moves for a pitch kept in voice-shape.js: 1 is as recorded. Pure. */
export function clipRatio(pitch) {
  const p = Number(pitch);
  if (!Number.isFinite(p) || Math.abs(p - 1) < 0.001) return 1;
  if (p <= STEPS[0][0]) return STEPS[0][1];
  for (let i = 1; i < STEPS.length; i += 1) {
    const [a, x] = STEPS[i - 1];
    const [b, y] = STEPS[i];
    if (p <= b) return x + ((p - a) / (b - a)) * (y - x);
  }
  return STEPS[STEPS.length - 1][1];
}

/** The same words over `factor` times as long, at the same pitch. Pure. */
export function stretchSamples(input, factor, sampleRate) {
  const size = Math.max(64, Math.round(sampleRate * 0.03) & ~1);
  const half = size / 2;
  if (Math.abs(factor - 1) < 0.001 || input.length < size * 3) return input;
  const seek = Math.round(sampleRate * 0.012); // far enough to find the last pitch period of the deepest voice
  const skip = Math.max(1, Math.round(sampleRate / 6000)); // the match is judged on every few samples: speech has room
  const out = new Float32Array(Math.ceil(input.length * factor) + size);
  const win = new Float32Array(size);
  for (let i = 0; i < size; i += 1) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size);
  for (let i = 0; i < size; i += 1) out[i] = input[i] * (i < half ? 1 : win[i]);
  let from = 0;
  for (let k = 1; ; k += 1) {
    const put = k * half;
    const ideal = Math.round(put / factor);
    if (ideal + seek + size >= input.length || put + size > out.length) break;
    const next = from + half; // what would have followed naturally
    let best = -Infinity;
    let at = ideal;
    for (let d = -seek; d <= seek; d += 2) {
      const s = ideal + d;
      if (s < 0) continue;
      let dot = 0;
      let power = 1e-9;
      for (let i = 0; i < half; i += skip) {
        const b = input[s + i];
        dot += input[next + i] * b;
        power += b * b;
      }
      const score = dot / Math.sqrt(power);
      if (score > best) {
        best = score;
        at = s;
      }
    }
    for (let i = 0; i < size; i += 1) out[put + i] += input[at + i] * win[i];
    from = at;
  }
  // The tail, laid down as it was, so the last word is never cut.
  const end = Math.round(input.length * factor);
  const tail = Math.min(size, end);
  for (let i = 0; i < tail; i += 1) {
    const o = end - tail + i;
    const mix = i < half ? i / half : 1;
    out[o] = out[o] * (1 - mix) + input[input.length - tail + i] * mix;
  }
  return out.subarray(0, end);
}

/** The samples with their pitch moved by `ratio` and their length kept. Pure. */
export function shiftSamples(input, ratio, sampleRate) {
  if (Math.abs(ratio - 1) < 0.001) return input;
  const long = stretchSamples(input, ratio, sampleRate);
  // Read back faster, a sound above half the rate would fold over into a hiss: averaged out first.
  let src = long;
  if (ratio > 1) {
    src = new Float32Array(long.length);
    for (let i = 0; i < long.length; i += 1) src[i] = 0.25 * (long[i - 1] || 0) + 0.5 * long[i] + 0.25 * (long[i + 1] || 0);
  }
  const out = new Float32Array(input.length);
  const step = src.length / input.length;
  for (let i = 0; i < out.length; i += 1) {
    const x = i * step;
    const a = Math.floor(x);
    const f = x - a;
    out[i] = src[a] * (1 - f) + (src[a + 1] || 0) * f;
  }
  return out;
}

/** 16-bit PCM bytes as one channel of samples. Pure. */
function samplesOf(wav) {
  if (wav.bits !== 16) return null;
  const { data, channels } = wav;
  const n = Math.floor(data.length / 2 / channels);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    let sum = 0;
    for (let c = 0; c < channels; c += 1) {
      const at = (i * channels + c) * 2;
      const v = data[at] | (data[at + 1] << 8);
      sum += v > 32767 ? v - 65536 : v;
    }
    out[i] = sum / channels / 32768;
  }
  return out;
}

/** A recorded piece at the pitch that was picked. A piece that cannot be read comes back as it was: never silence. */
export async function shapeBlob(blob, pitch, { decode = decodeToPcm } = {}) {
  const ratio = clipRatio(pitch);
  if (!blob || ratio === 1) return blob;
  try {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const wav = parseWav(bytes);
    const own = wav && samplesOf(wav);
    const pcm = own ? { samples: own, sampleRate: wav.sampleRate } : await decode(bytes.buffer);
    if (!pcm || !pcm.samples.length) return blob;
    return new Blob([pcmToWav({ sampleRate: pcm.sampleRate, samples: shiftSamples(pcm.samples, ratio, pcm.sampleRate) })], { type: 'audio/wav' });
  } catch {
    return blob;
  }
}

/** The old copy may still be on the element while the new one is made, so it is let go a moment later. */
const freeSoon = (u) => setTimeout(() => URL.revokeObjectURL(u), 5000);

/** Is there anything to change? A voice left Natural goes straight through, with nothing added on its road. */
export const needsShape = (got, pitch) => Boolean(got && got.url && !got.error && (got.raw || clipRatio(pitch) !== 1));

/**
 * What the player is handed ({ url, blob? }), at the pitch that was picked. The
 * recording itself is kept beside it (`raw`), so another pitch is made from
 * it and nothing is fetched twice.
 */
export async function shapeGot(got, pitch, { makeUrl = (b) => URL.createObjectURL(b), revoke = freeSoon, read = (u) => fetch(u).then((r) => r.blob()) } = {}) {
  if (!needsShape(got, pitch)) return got;
  let raw = got.raw || got.blob;
  try {
    if (!raw) raw = await read(got.url);
  } catch {
    return got;
  }
  const blob = await shapeBlob(raw, pitch);
  const url = makeUrl(blob);
  try {
    revoke(got.url);
  } catch {
    /* nothing to free */
  }
  return { ...got, url, blob, raw };
}

/** One long clip already on its element: the same word goes on at another pitch, at the speed it had. */
export async function swapOnElement(audio, clip, pitch) {
  const next = await shapeGot(clip, pitch);
  if (next.url === clip.url || audio.src !== clip.url) return next;
  const at = audio.currentTime;
  const { paused } = audio;
  audio.defaultPlaybackRate = audio.playbackRate;
  audio.src = next.url;
  audio.currentTime = at;
  if (!paused) await audio.play();
  return next;
}
