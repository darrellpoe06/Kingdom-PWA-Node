// One Speak button for whatever box a person is in, in every app (DR-2649). Typing stays just as it was; this only adds speaking.
import React, { useEffect, useRef, useState } from 'react';
import { useVoiceDictation } from '../lib/voice-dictation.js';
import { boxName, mayBeSpoken, putWords, staysHere } from '../lib/speak-anywhere.js';
import UiIcon from './UiIcon.jsx';

/** How far the bottom of what can be seen is from the bottom of the page: the height of the keyboard. */
function useKeyboard() {
  const [up, setUp] = useState(0);
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return undefined;
    const look = () => setUp(Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop)));
    look();
    v.addEventListener('resize', look);
    v.addEventListener('scroll', look);
    return () => {
      v.removeEventListener('resize', look);
      v.removeEventListener('scroll', look);
    };
  }, []);
  return up;
}

export default function SpeakAnywhere() {
  const [box, setBox] = useState(null);
  const target = useRef(null);
  const up = useKeyboard();
  const mic = useVoiceDictation({ onTranscript: (t) => target.current && putWords(target.current, t), hereOnly: staysHere });
  const live = useRef(mic);
  live.current = mic;
  useEffect(() => {
    const into = (e) => {
      if (e.target.closest?.('#pt-speak')) return;
      const el = mayBeSpoken(e.target) ? e.target : null;
      if (el !== target.current && live.current.listening) live.current.stop();
      target.current = el;
      setBox(el);
    };
    const out = () => {
      // The button goes with the box, unless it is listening for it.
      setTimeout(() => {
        const at = document.activeElement;
        if (at === target.current || at?.closest?.('#pt-speak') || live.current.listening) return;
        target.current = null;
        setBox(null);
      }, 150);
    };
    if (document.activeElement) into({ target: document.activeElement });
    document.addEventListener('focusin', into);
    document.addEventListener('focusout', out);
    return () => {
      document.removeEventListener('focusin', into);
      document.removeEventListener('focusout', out);
    };
  }, []);
  if (!mic.supported || !box || (!box.isConnected && !mic.listening)) return null;
  const name = boxName(box).replace(/\s+/g, ' ').trim().slice(0, 60);
  const words = mic.listening ? mic.interim || (mic.nothingHeard ? 'Nothing heard yet' : 'Listening') : mic.error;
  return (
    <div className="fixed right-3 z-[2147483000] flex flex-col items-end gap-1 pointer-events-none" style={{ bottom: up + 64 }}>
      {words && (
        <p role="status" className="max-w-[75vw] bg-white text-[#1A1815] border border-[#1A1815] px-3 py-2 text-sm">
          {words.slice(-120)}
        </p>
      )}
      <button
        type="button"
        onPointerDown={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        onClick={mic.toggle}
        aria-pressed={mic.listening}
        aria-label={mic.listening ? 'Stop listening' : `Speak${name ? ` for ${name}` : ''}, or keep typing`}
        className={`pointer-events-auto min-h-[48px] px-4 inline-flex items-center gap-2 text-sm font-bold border-2 shadow-lg focus:outline focus:outline-2 focus:outline-offset-2 ${
          mic.listening ? 'bg-[#1A1815] text-white border-white' : 'bg-white text-[#1A1815] border-[#1A1815]'
        }`}
      >
        <UiIcon name={mic.listening ? 'stop' : 'mic'} /> {mic.listening ? 'Stop' : 'Speak'}
      </button>
    </div>
  );
}
