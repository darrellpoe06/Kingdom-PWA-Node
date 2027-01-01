// A small quiet mic beside whatever box a person is in, in every app (DR-2649, DR-2661). It waits to be pressed and never listens by itself.
import React, { useEffect, useRef, useState } from 'react';
import { useVoiceDictation } from '../lib/voice-dictation.js';
import { boxName, mayBeSpoken, putWords, staysHere } from '../lib/speak-anywhere.js';
import UiIcon from './UiIcon.jsx';

/** Where the quiet little mic goes: on the line just above the box, at its right end, off what is being typed (DR-2661). */
function usePlace(box) {
  const [at, setAt] = useState(null);
  useEffect(() => {
    if (!box) return setAt(null);
    const look = () => {
      const r = box.getBoundingClientRect();
      setAt({ top: Math.max(4, Math.round(r.top) - 36), left: Math.max(4, Math.min(window.innerWidth - 44, Math.round(r.right) - 40)) });
    };
    look();
    const views = [window, window.visualViewport].filter(Boolean);
    for (const v of views) for (const e of ['resize', 'scroll']) v.addEventListener(e, look, true);
    return () => {
      for (const v of views) for (const e of ['resize', 'scroll']) v.removeEventListener(e, look, true);
    };
  }, [box]);
  return at;
}

export default function SpeakAnywhere() {
  const [box, setBox] = useState(null);
  const target = useRef(null);
  const at = usePlace(box);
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
  if (!mic.supported || !box || !at || (!box.isConnected && !mic.listening)) return null;
  const name = boxName(box).replace(/\s+/g, ' ').trim().slice(0, 60);
  const words = mic.listening ? mic.interim || (mic.nothingHeard ? 'Nothing heard yet' : 'Listening') : mic.error;
  return (
    <div className="fixed z-[2147483000] pointer-events-none" style={{ top: at.top, left: at.left }}>
      <button
        type="button"
        onPointerDown={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        onClick={mic.toggle}
        aria-pressed={mic.listening}
        aria-label={mic.listening ? 'Stop listening' : `Speak${name ? ` for ${name}` : ''}, or keep typing`}
        className={`pointer-events-auto relative w-9 h-9 inline-flex items-center justify-center rounded-full after:absolute after:-inset-1 focus:outline focus:outline-2 ${
          mic.listening ? 'bg-[#7A1F1F] text-white' : 'bg-white text-[#5A5751] border border-[#E8E4DC]'
        }`}
      >
        <UiIcon name={mic.listening ? 'stop' : 'mic'} />
      </button>
      {words && (
        <p
          role="status"
          className="absolute right-full top-0 mr-2 w-max bg-white text-[#1A1815] border border-[#1A1815] px-3 py-2 text-sm"
          style={{ maxWidth: '60vw' }}
        >
          {words.slice(-120)}
        </p>
      )}
    </div>
  );
}
