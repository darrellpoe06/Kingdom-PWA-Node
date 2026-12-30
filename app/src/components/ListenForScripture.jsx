// Listens while somebody speaks, and when a scripture is said it is here, one tap away, or goes up by itself (DR-2545).
import React, { useEffect, useRef, useState } from 'react';
import { fetchHearing, hearingHere, listen } from '../lib/listen-for-scripture.js';
import { nameOf } from '../lib/word-lineup.js';

const TAP = 'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const OFF = `${TAP} bg-white text-[#1A1815]`;
const ON = `${TAP} bg-[#1A1815] text-white`;
const WHY = {
  'not-allowed': 'The microphone is not allowed here. Allow it for this site, then tap again.',
  'audio-capture': 'No microphone was found on this device.',
};

export default function ListenForScripture({ onShow, able = hearingHere, get = fetchHearing, hear = listen }) {
  const [can, setCan] = useState('');
  const [on, setOn] = useState(false);
  const [itself, setItself] = useState(false);
  const [heard, setHeard] = useState([]);
  const [said, setSaid] = useState('');
  const stop = useRef(null);
  const now = useRef({});
  now.current = { itself, onShow };
  useEffect(() => {
    let over = false;
    able().then((c) => !over && setCan(c));
    return () => {
      over = true;
      stop.current?.();
    };
  }, [able]);
  const begin = () => {
    setSaid('');
    stop.current = hear({
      onScripture: (place) => {
        setHeard((l) => [place, ...l.filter((x) => nameOf(x) !== nameOf(place))].slice(0, 5));
        if (now.current.itself) now.current.onShow(place);
      },
      onState: (s) => {
        setOn(s === 'on');
        if (s !== 'on' && s !== 'off') setSaid(WHY[s] || 'Listening stopped. Tap to start again.');
      },
    });
  };
  const toggle = async () => {
    if (on) {
      stop.current?.();
      stop.current = null;
      return;
    }
    if (can === 'download') {
      setSaid('Getting this browser’s own hearing, one time. It stays on this device.');
      if (!(await get())) {
        setSaid('It did not finish. Try again when the connection is good.');
        return;
      }
      setCan('ready');
    }
    begin();
  };
  if (!can) return null;
  if (can === 'no')
    return (
      <p className="mt-2 text-sm text-[#1A1815]" data-testid="listen">
        This browser cannot listen without sending speech away, so listening is off here. Chrome on a computer can.
      </p>
    );
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2" data-testid="listen" role="group" aria-label="Listening for scriptures">
      <button type="button" aria-pressed={on} className={`${on ? ON : OFF} focus:outline focus:outline-2`} onClick={toggle}>
        {on ? '● Listening (tap to stop)' : 'Listen for scriptures'}
      </button>
      {on && (
        <button type="button" aria-pressed={itself} className={`${itself ? ON : OFF} focus:outline focus:outline-2`} onClick={() => setItself(!itself)}>
          {itself ? '✓ Goes up by itself' : 'Put it up by itself'}
        </button>
      )}
      {heard.map((x) => (
        <button key={nameOf(x)} type="button" className={OFF} onClick={() => onShow(x)}>
          {nameOf(x)}
        </button>
      ))}
      <span role="status" className="text-sm text-[#1A1815]">
        {said}
      </span>
    </div>
  );
}
