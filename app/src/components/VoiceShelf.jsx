// =============================================================================
// VoiceShelf — our voices, each one downloaded once and kept on this phone (DR-2533)
// =============================================================================
// Darrell 2026-12-29: "give us an option to download a voice that's permanent, so we don't have to keep downloading
// it... you could pick whatever and it's like there because you put it on your phone." One row a voice: hear it,
// download it, read in it, take it off. A kept voice reads with no internet and goes on when the app is off the screen.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DEVICE_VOICES, checkDeviceVoice, mb, removeDeviceVoice } from '../lib/device-voice.js';
import { forgetDeviceVoice, keepDeviceVoice } from '../lib/device-voice-piece.js';
import { HOUSE_MAN_ID, HOUSE_WOMAN_ID, houseVoiceId, isSystemVoiceId } from '../lib/reading-voice.js';
import { voiceKeyOfPick } from '../lib/whose-voice.js';
import FamilyVoiceRows from './FamilyVoiceRows.jsx';

/** Measured 2026-12-29: each voice is 63 MB, and the first one brings the 14 MB that every one of them runs on. */
export const VOICE_BYTES = 63.2e6;
export const ENGINE_BYTES = 14.2e6;
// The side reader is sized in em, so large print never bursts it; a page is sized in rem.
const SIZES = {
  page: { name: 'text-[0.9375rem]', small: 'text-[0.8125rem]' },
  panel: { name: 'text-[0.8125em]', small: 'text-[0.6875em]' },
};
const BTN =
  'min-h-[44px] px-3 rounded-full border-2 font-semibold focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] disabled:opacity-60';

/** The pick that means this voice. The first man and woman keep the ids they have always had. Pure. */
export const pickFor = (key) => (key === 'male' ? HOUSE_MAN_ID : key === 'female' ? HOUSE_WOMAN_ID : houseVoiceId(key));

/** What a row says about its voice. Pure. */
export function shelfLine({ state, pct, error, engineHere }) {
  if (pct != null) return `Downloading: ${pct}%. You can go on reading.`;
  if (state === 'ready') return 'On this phone. Reads with no internet.';
  if (state === 'unsupported') return 'This browser cannot keep a voice.';
  if (error) return 'It did not finish. Try again when the connection is good.';
  return `${mb(VOICE_BYTES + (engineHere ? 0 : ENGINE_BYTES))}, one time. Wi-Fi is best.`;
}

export default function VoiceShelf({
  inPanel = false,
  voiceId,
  onPick,
  className = '',
  check = checkDeviceVoice,
  keep = keepDeviceVoice,
  remove = removeDeviceVoice,
  AudioCtor,
}) {
  const { name, small } = SIZES[inPanel ? 'panel' : 'page'];
  const [states, setStates] = useState({});
  const [engineHere, setEngineHere] = useState(false);
  const [progress, setProgress] = useState({});
  const [errors, setErrors] = useState({});
  const [hearing, setHearing] = useState('');
  const alive = useRef(true);
  const sound = useRef(null);
  const now = isSystemVoiceId(voiceId) ? voiceKeyOfPick(voiceId) : '';

  const look = useCallback(async () => {
    const got = {};
    let engine = false;
    for (const key of Object.keys(DEVICE_VOICES)) {
      const s = await check({ voice: key }).catch(() => null);
      got[key] = (s && s.state) || 'unsupported';
      if (s && s.cached && s.cached.runtime) engine = true;
    }
    if (!alive.current) return;
    setStates(got);
    setEngineHere(engine);
  }, [check]);

  useEffect(() => {
    alive.current = true;
    look();
    return () => {
      alive.current = false;
      if (sound.current) sound.current.pause();
    };
  }, [look]);

  const hear = (key) => {
    const Ctor = AudioCtor || (typeof Audio !== 'undefined' ? Audio : null);
    if (sound.current) sound.current.pause();
    if (hearing === key || !Ctor) {
      setHearing('');
      return;
    }
    const a = new Ctor(`${import.meta.env.BASE_URL || '/'}voice-samples/${DEVICE_VOICES[key].person.toLowerCase()}.mp3`);
    sound.current = a;
    a.onended = () => setHearing('');
    setHearing(key);
    Promise.resolve(a.play()).catch(() => setHearing(''));
  };

  const download = async (key) => {
    const whole = VOICE_BYTES + (engineHere ? 0 : ENGINE_BYTES);
    const at = (n) => alive.current && setProgress((p) => ({ ...p, [key]: n }));
    setErrors((e) => ({ ...e, [key]: '' }));
    at(0);
    const r = await keep(key, { expectedBytes: whole, onProgress: (p) => at(Math.min(99, Math.floor(((p.loaded || 0) / whole) * 100))) });
    if (!alive.current) return;
    at(null);
    if (!r || !r.ok) setErrors((e) => ({ ...e, [key]: (r && r.error) || 'no-answer' }));
    look();
  };

  const takeOff = async (key) => {
    await remove({ voice: key });
    forgetDeviceVoice(key);
    if (alive.current) look();
  };

  return (
    <section className={`text-[#1A1815] ${className}`} aria-label="Voices to keep on this phone" data-testid="voice-shelf">
      <FamilyVoiceRows now={now} onPick={onPick} name={name} small={small} btn={BTN} />
      <h3 className={`${name} font-bold`}>Voices to keep on this phone</h3>
      <p className={`${small} leading-snug mb-2`}>Download a voice once and it stays. It reads with no internet, and goes on reading when you leave the app.</p>
      <ul className="grid gap-2">
        {Object.entries(DEVICE_VOICES).map(([key, v]) => {
          const state = states[key];
          const pct = progress[key] ?? null;
          const inUse = now === key;
          return (
            <li key={key} className="border border-[#E8E4DC] bg-white rounded-xl p-3" data-testid={`shelf-${key}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className={`${name} font-semibold`}>
                  {v.person} <span className="font-normal">({v.kind === 'female' ? 'woman' : 'man'})</span>
                </span>
                {inUse && <span className={`${small} font-semibold`}>✓ Reading in this voice</span>}
              </div>
              <p className={`${small} leading-snug`} role="status">
                {state ? shelfLine({ state, pct, error: errors[key], engineHere }) : 'Looking…'}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <button
                  type="button"
                  className={`${BTN} ${small} border-[#1A1815] bg-white text-[#1A1815]`}
                  onClick={() => hear(key)}
                  aria-pressed={hearing === key}
                  aria-label={`${hearing === key ? 'Stop' : 'Hear'} ${v.person}`}
                >
                  {hearing === key ? 'Stop' : 'Hear it'}
                </button>
                {state === 'downloadable' && (
                  <button
                    type="button"
                    className={`${BTN} ${small} border-[#1A1815] bg-[#1A1815] text-white`}
                    onClick={() => download(key)}
                    disabled={pct != null}
                    aria-label={`Download ${v.person}`}
                  >
                    {pct != null ? `${pct}%` : 'Download'}
                  </button>
                )}
                {!inUse && (
                  <button
                    type="button"
                    className={`${BTN} ${small} border-[#1A1815] ${state === 'ready' ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'}`}
                    onClick={() => onPick(pickFor(key))}
                    aria-label={`Read in ${v.person}`}
                  >
                    Read in this voice
                  </button>
                )}
                {state === 'ready' && (
                  <button
                    type="button"
                    className={`${BTN} ${small} border-[#E8E4DC] bg-white text-[#1A1815]`}
                    onClick={() => takeOff(key)}
                    aria-label={`Take ${v.person} off this phone`}
                  >
                    Take off this phone
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
