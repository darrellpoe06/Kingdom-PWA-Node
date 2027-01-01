// Reads a lesson in the device's own offline voice. Offline only, so paid lesson text never leaves the device.
import React, { useEffect, useState } from 'react';
import { toSpokenForm } from '../../lib/speech-text.js';

const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined);

/** Sentence-sized pieces: long utterances are cut off by some browsers. */
export const pieces = (text) =>
  String(text || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

export const offlineVoice = (voices) => (voices || []).find((v) => v.localService && /^en/i.test(v.lang)) || null;

export default function ReadAloud({ text }) {
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => () => synth()?.cancel(), []);
  if (!synth() || !pieces(text).length) return null;
  const start = () => {
    const voice = offlineVoice(synth().getVoices());
    if (!voice) return setNote('This device has no offline voice ready. Try again in a moment.');
    setNote('');
    synth().cancel();
    const all = pieces(text);
    all.forEach((part, i) => {
      const u = new window.SpeechSynthesisUtterance(toSpokenForm(part));
      u.voice = voice;
      u.lang = voice.lang;
      if (i === all.length - 1) u.onend = () => setReading(false);
      u.onerror = () => setReading(false);
      synth().speak(u);
    });
    return setReading(true);
  };
  const stop = () => {
    synth().cancel();
    setReading(false);
  };
  return (
    <p>
      <button type="button" className="pa-btn pa-btn-line focus:outline focus:outline-2" onClick={reading ? stop : start}>
        {reading ? 'Stop reading' : 'Read this lesson aloud'}
      </button>
      <span role="status" className="pa-said">
        {note}
      </span>
    </p>
  );
}
