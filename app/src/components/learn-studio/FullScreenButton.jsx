// Full screen for the words of a lesson, on any device (DR-2519). The reader already knew how to put the menus away on a TV
// (DR-0785, lib/reader-controller.js); this is the same full screen, with a button where the words are.
import React, { useEffect, useState } from 'react';
import { FULLSCREEN_ATTR, FULLSCREEN_EVENT, enterFullScreen, exitFullScreen } from '../../lib/reader-controller.js';

const isOn = () => document.documentElement.hasAttribute(FULLSCREEN_ATTR);

export default function FullScreenButton({ className }) {
  const [on, setOn] = useState(isOn);
  useEffect(() => {
    // Esc, Back and the corner mark end it too; the button always says what is true.
    const watch = new MutationObserver(() => setOn(isOn()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: [FULLSCREEN_ATTR] });
    return () => watch.disconnect();
  }, []);
  const flip = () => {
    if (on) exitFullScreen(document);
    else enterFullScreen(document);
    window.dispatchEvent(new CustomEvent(FULLSCREEN_EVENT, { detail: !on }));
    window.dispatchEvent(new Event('resize')); // what sits under the header is measured again
  };
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`focus:outline focus:outline-2 ${className}`}
      onClick={flip}
      aria-label={on ? 'Exit full screen' : 'Full screen'}
      data-testid="le-read-fullscreen"
    >
      <span aria-hidden="true">{on ? '⤡' : '⤢'}</span>
      <span className="le-bb-word"> {on ? 'Exit full screen' : 'Full screen'}</span>
    </button>
  );
}
