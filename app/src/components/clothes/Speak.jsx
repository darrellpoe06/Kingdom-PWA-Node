// Say it instead of typing it (DR-2648). Darrell 2027-01-01: "Other people may want to type, obviously, so don't just limit it... we want all options."
// The app's one way of listening (voice-dictation). Where a phone cannot listen, the box is still there to type in.
import React from 'react';
import { useVoiceDictation } from '../../lib/voice-dictation.js';
import UiIcon from '../UiIcon.jsx';
import { BTN, ON } from '../wall/wall-look.js';

export default function Speak({ onWords, words = 'Speak', about = 'Speak instead of typing' }) {
  const mic = useVoiceDictation({ onTranscript: onWords });
  if (!mic.supported) return <p className="text-sm">This phone cannot listen here. The microphone on its keyboard may still work.</p>;
  return (
    <span className="block space-y-1">
      <button
        type="button"
        onClick={mic.toggle}
        aria-pressed={mic.listening}
        aria-label={mic.listening ? 'Stop listening' : about}
        className={`${mic.listening ? ON : BTN} min-h-[52px] inline-flex items-center gap-2 text-base focus:outline`}
      >
        <UiIcon name={mic.listening ? 'stop' : 'mic'} /> {mic.listening ? 'Stop' : words}
      </button>
      <span role="status" className="block text-base">
        {mic.listening && (mic.interim || (mic.nothingHeard ? 'Nothing heard yet. Hold the phone closer.' : 'Listening. Tap Stop when you are done.'))}
        {!mic.listening && mic.error}
      </span>
    </span>
  );
}
