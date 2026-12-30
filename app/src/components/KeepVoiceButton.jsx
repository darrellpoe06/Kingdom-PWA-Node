// =============================================================================
// KeepVoiceButton — keep the picked voice on this phone, so it reads with no internet (DR-2428)
// =============================================================================
// Darrell 2026-12-27: will people have the man's voice or the woman's on their own phone with no internet, and will
// it be easy? One button, beside the voice they picked, that says its size before it spends anyone's data. When the
// voice is kept it says so. A phone that cannot keep one is told nothing, and reads as it did before.
import React, { useEffect, useRef, useState } from 'react';
import { DEVICE_VOICES, checkDeviceVoice, measureDownloadSize, mb } from '../lib/device-voice.js';
import { deviceVoiceReady, keepDeviceVoice } from '../lib/device-voice-piece.js';
import { voiceKeyOfPick } from '../lib/whose-voice.js';
import { loadReadingVoiceId, isSystemVoiceId } from '../lib/reading-voice.js';

const WHO = { male: 'man’s', female: 'woman’s' };

/** What the button says. Pure. */
export function keepVoiceWords({ gender, state, size, progress, error }) {
  const who = WHO[gender] || (DEVICE_VOICES[gender] ? `${DEVICE_VOICES[gender].person}’s` : WHO.male);
  if (state === 'ready') return { line: `${WHO[gender] || !DEVICE_VOICES[gender] ? 'The ' : ''}${who} voice is kept on this device. It reads with no internet.` };
  if (progress) {
    // A percentage only against a size the hosts gave (device-voice.js: a total still growing is not a total).
    const pct = size ? Math.min(100, Math.floor((progress.loaded / size) * 100)) : null;
    return { line: `Keeping ${WHO[gender] ? 'the ' : ''}${who} voice${pct === null ? '…' : `: ${pct}%`} You can go on reading while it finishes.` };
  }
  return {
    button: `Keep ${WHO[gender] ? 'the ' : ''}${who} voice on this device`,
    line: error
      ? 'It did not finish, and nothing half-kept was left behind. Try again when the connection is good.'
      : `${size ? mb(size) : 'About 80 MB'}, one time. After that it reads with no internet. Wi-Fi is best.`,
  };
}

export default function KeepVoiceButton({ voiceId, className = '', check = checkDeviceVoice, measure = measureDownloadSize, keep = keepDeviceVoice }) {
  const pick = voiceId === undefined ? loadReadingVoiceId() : voiceId;
  const gender = voiceKeyOfPick(pick);
  const ours = isSystemVoiceId(pick) && !!DEVICE_VOICES[gender]; // a family voice is spoken at the house and cannot be kept yet
  const [state, setState] = useState('');
  const [size, setSize] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const asked = useRef(0);

  useEffect(() => {
    const mine = ++asked.current;
    const still = () => asked.current === mine;
    setState('');
    setError('');
    setProgress(null);
    if (ours) {
      (async () => {
        const s = await check({ voice: gender });
        if (!still()) return;
        setState((s && s.state) || '');
        if (s && s.state === 'ready') deviceVoiceReady(gender);
        if (s && s.state === 'downloadable') {
          const n = await measure({ voice: gender });
          if (still()) setSize(n || null);
        }
      })().catch(() => {});
    }
    return () => {
      asked.current += 1;
    };
  }, [gender, ours, check, measure]);

  if (!ours || (state !== 'ready' && state !== 'downloadable')) return null;

  const start = async () => {
    const mine = asked.current;
    const still = () => asked.current === mine;
    setError('');
    setProgress({ loaded: 0 });
    const r = await keep(gender, { expectedBytes: size || undefined, onProgress: (p) => still() && setProgress({ loaded: p.loaded || 0 }) });
    if (!still()) return;
    setProgress(null);
    if (r && r.ok) setState('ready');
    else setError((r && r.error) || 'no-answer');
  };

  const words = keepVoiceWords({ gender, state, size, progress, error });
  return (
    <div className={`text-[0.8125rem] leading-snug ${className}`} data-testid="keep-voice">
      {words.button && (
        <button
          type="button"
          onClick={start}
          className="min-h-[44px] px-3 border border-current rounded-md focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]"
        >
          {words.button}
        </button>
      )}
      <p role="status" className={words.button ? 'mt-1' : ''}>
        {words.line}
      </p>
    </div>
  );
}
