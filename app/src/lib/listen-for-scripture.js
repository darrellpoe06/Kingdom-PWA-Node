// The microphone, and the browser's own hearing, kept on this device (DR-2545).
//
// Only hearing that runs on the device is used: `processLocally`. A browser that can only send speech away to be written down is told
// no, and says so, because what is said in a service or a counsel is nobody else's. Nothing heard is kept or sent; the words are read
// for a scripture and let go.
import { BIBLE_INDEX } from './bible-kjv.js';
import { saidScriptures } from './said-scripture.js';
import { detectSpeechRecognition } from './voice-dictation.js';

const LANG = 'en-US';
/** 'ready' | 'download' (the browser can fetch its own hearing once) | 'no'. */
export async function hearingHere(SR = detectSpeechRecognition()) {
  if (!SR || typeof SR.available !== 'function') return 'no';
  try {
    const got = await SR.available({ langs: [LANG], processLocally: true });
    return got === 'available' ? 'ready' : got === 'downloadable' || got === 'downloading' ? 'download' : 'no';
  } catch {
    return 'no';
  }
}
export const fetchHearing = async (SR = detectSpeechRecognition()) => {
  try {
    return !!(await SR.install({ langs: [LANG], processLocally: true }));
  } catch {
    return false;
  }
};

/** Listen until stopped. onScripture(place, wordsHeard); onState('on' | 'off' | an error's own word). Returns stop(). */
export function listen({
  onScripture,
  onState = () => {},
  SR = detectSpeechRecognition(),
  Phrase = typeof window === 'undefined' ? null : window.SpeechRecognitionPhrase,
}) {
  let wanted = true;
  let last = null; // the last scripture, so "verse twenty" has its chapter
  let told = '';
  let tail = '';
  let r;
  const start = () => {
    r = new SR();
    r.lang = LANG;
    r.continuous = true;
    r.interimResults = false;
    r.processLocally = true;
    // The names of the books are leaned toward, where a browser can be told.
    if (Phrase && 'phrases' in r) {
      try {
        r.phrases = BIBLE_INDEX.map((b) => new Phrase(b.name, 3));
      } catch {
        /* hears without the hint */
      }
    }
    r.onresult = (e) => {
      const words = [...e.results]
        .slice(e.resultIndex)
        .filter((x) => x.isFinal)
        .map((x) => x[0].transcript)
        .join(' ')
        .trim();
      if (!words) return;
      // A reference can be cut in two by a breath: "Romans chapter eight" ... "verse twenty-eight".
      const place = saidScriptures(words, last).at(-1) || saidScriptures(`${tail} ${words}`, last).at(-1);
      tail = words.split(' ').slice(-6).join(' ');
      if (!place) return;
      last = place;
      const name = `${place.book} ${place.chapter}:${place.from}-${place.to}`;
      if (name === told) return;
      told = name;
      onScripture(place, words);
    };
    r.onerror = (e) => {
      if (['no-speech', 'aborted'].includes(e.error)) return;
      wanted = false;
      onState(e.error || 'stopped');
    };
    r.onend = () => {
      if (!wanted) return onState('off');
      // A quiet stretch ends it; it takes up again until somebody turns it off.
      setTimeout(() => wanted && start(), 250);
      return undefined;
    };
    try {
      r.start();
      onState('on');
    } catch {
      wanted = false;
      onState('stopped');
    }
  };
  start();
  return () => {
    wanted = false;
    try {
      r.stop();
    } catch {
      /* already stopped */
    }
    onState('off');
  };
}
