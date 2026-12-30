// The family's voices, first on the shelf (DR-2539). Darrell 2026-12-30: "more Black voices should obviously be the first thing."
// Our own machine at the house speaks them, so they need the internet; a phone cannot keep one yet. Shown only when the house has them.
import React, { useEffect, useRef, useState } from 'react';
import { FAMILY_VOICES } from '../lib/our-voices.js';
import { familyVoicesHere } from '../lib/family-voices-here.js';
import { FAMILY_FIRST_TIMEOUT_MS, synthesizeLite } from '../lib/voice-service.js';
import { houseVoiceId } from '../lib/reading-voice.js';

const LINE = 'The LORD is my shepherd; I shall not want.';

export default function FamilyVoiceRows({ now = '', onPick, name, small, btn, here = familyVoicesHere, speak = synthesizeLite, AudioCtor }) {
  const [keys, setKeys] = useState([]);
  const [busy, setBusy] = useState(''); // the voice being made ready
  const [playing, setPlaying] = useState('');
  const [missed, setMissed] = useState('');
  const sound = useRef(null);
  const asked = useRef(0);
  useEffect(() => {
    let over = false;
    here().then((k) => !over && setKeys(k));
    return () => {
      over = true;
      asked.current += 1;
      sound.current?.pause();
    };
  }, [here]);
  if (!keys.length) return null;

  const hear = async (key) => {
    const mine = (asked.current += 1);
    sound.current?.pause();
    setMissed('');
    setPlaying('');
    if (playing === key || busy === key) return setBusy('');
    setBusy(key);
    const got = await speak({ text: LINE, voice: key, timeoutMs: FAMILY_FIRST_TIMEOUT_MS }).catch(() => null);
    if (mine !== asked.current) return undefined;
    setBusy('');
    const Ctor = AudioCtor || (typeof Audio !== 'undefined' ? Audio : null);
    if (!got?.url || !Ctor) return setMissed(key);
    const a = new Ctor(got.url);
    a.onended = () => setPlaying('');
    sound.current = a;
    setPlaying(key);
    return a.play().catch(() => setPlaying(''));
  };
  return (
    <div className="mb-4" data-testid="family-voices">
      <h3 className={`${name} font-bold`}>Our family</h3>
      <p className={`${small} leading-snug mb-2`}>Spoken by our own machine at the house. These need the internet.</p>
      <ul className="grid gap-2">
        {keys.map((key) => {
          const v = FAMILY_VOICES[key];
          return (
            <li key={key} className="border border-[#E8E4DC] bg-white rounded-xl p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`${name} font-semibold`}>
                  {v.person} <span className="font-normal">({v.kind === 'female' ? 'woman' : 'man'})</span>
                </span>
                <span className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`${btn} ${small} border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2`}
                    aria-label={`${playing === key ? 'Stop' : 'Hear'} ${v.person}`}
                    onClick={() => hear(key)}
                  >
                    {busy === key ? 'Getting it ready…' : playing === key ? 'Stop' : 'Hear it'}
                  </button>
                  {onPick && (
                    <button
                      type="button"
                      disabled={now === key}
                      className={`${btn} ${small} border-[#1A1815] bg-[#1A1815] text-white focus:outline focus:outline-2`}
                      aria-label={`Read in ${v.person}’s voice`}
                      onClick={() => onPick(houseVoiceId(key))}
                    >
                      {now === key ? '✓ Reading in this voice' : 'Read in this voice'}
                    </button>
                  )}
                </span>
              </div>
              <p className={`${small} leading-snug`} role="status">
                {missed === key ? 'The house did not answer just now. Try again in a minute.' : ''}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
