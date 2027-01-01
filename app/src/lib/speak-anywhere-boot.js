// The Speak button comes in the first time anybody goes into a box it can help with, so a screen nobody types on loads nothing (DR-2649).
import { mayBeSpoken } from './speak-anywhere.js';

export function watchForBoxes(win = window) {
  const doc = win.document;
  if (!(win.SpeechRecognition || win.webkitSpeechRecognition)) return () => {}; // this browser cannot listen: typing only
  let started = false;
  const first = (e) => {
    if (started || !mayBeSpoken(e.target)) return;
    started = true;
    doc.removeEventListener('focusin', first);
    Promise.all([import('react'), import('react-dom/client'), import('../components/SpeakAnywhere.jsx')])
      .then(([React, { createRoot }, { default: SpeakAnywhere }]) => {
        // A press on the button is not a press outside an open window, so nothing closes under it.
        const shell = doc.createElement('div');
        shell.id = 'pt-speak';
        for (const kind of ['pointerdown', 'mousedown', 'touchstart', 'click']) shell.addEventListener(kind, (x) => x.stopPropagation());
        const host = shell.appendChild(doc.createElement('div'));
        doc.body.appendChild(shell);
        createRoot(host).render(React.createElement(SpeakAnywhere));
      })
      .catch(() => {
        started = false; // no signal yet: the next box tries again
        doc.addEventListener('focusin', first);
      });
  };
  doc.addEventListener('focusin', first);
  return () => doc.removeEventListener('focusin', first);
}
