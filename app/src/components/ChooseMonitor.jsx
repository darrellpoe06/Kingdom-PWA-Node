// Which monitor does it go up on? (DR-2613) Darrell 2026-12-31, at the church's iMac with a second monitor above it: "when I say go on
// screen, I want it to be able to choose which monitor it decides to go to." The controls stay here; what he sends goes there.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fill, hearFrom, openOn, readMonitors, severalMonitors } from '../lib/monitors.js';
import { BTN, MAIN } from './wall/wall-look.js';

const LIVE = { severalMonitors, readMonitors, openOn, fill, hearFrom };

function Choose({ what, address, name, onHere, onOpened, onClose, io }) {
  const [got, setGot] = useState(null); // null: asking the browser
  const [sent, setSent] = useState(null); // { win, to, there, tried }
  const [stopped, setStopped] = useState(false);
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    let on = true;
    const before = document.activeElement;
    io.readMonitors().then((g) => on && setGot(g));
    box.current?.focus();
    const key = (e) => {
      e.stopImmediatePropagation(); // nothing under this moves
      if (e.key !== 'Escape') return;
      e.preventDefault();
      close.current();
    };
    window.addEventListener('keydown', key, true);
    return () => {
      on = false;
      window.removeEventListener('keydown', key, true);
      before?.focus?.();
    };
  }, [io]);
  const win = sent?.win;
  useEffect(() => {
    if (!win) return undefined;
    return io.hearFrom(win, {
      onReady: () => setSent((s) => s && { ...s, there: true }),
      onFull: (ok) => (ok ? close.current() : setSent((s) => s && { ...s, there: true, tried: true })),
    });
  }, [win, io]);
  const send = (m) => {
    const opened = io.openOn(m, address, name);
    setStopped(!opened);
    if (!opened) return;
    setSent({ win: opened, to: m.name, there: false, tried: false });
    onOpened?.(opened);
  };
  const here = () => {
    onClose();
    onHere();
  };
  return createPortal(
    <div className="fixed inset-0 z-[120] grid place-items-center p-4" style={{ background: 'rgba(0,0,0,.6)' }}>
      <div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Which monitor for ${what}?`}
        data-testid="choose-monitor"
        className="bg-white border-2 border-[#1A1815] p-5 space-y-3 max-h-[90vh] overflow-y-auto focus:outline-none"
        style={{ width: 'min(36rem, 100%)' }}
      >
        <h2 className="text-xl font-bold text-[#1A1815]">{sent ? `It is on ${sent.to}` : `Which monitor for ${what}?`}</h2>
        {!sent && !got && (
          <p role="status" className="text-base text-[#1A1815]">
            Looking for your monitors. If the browser asks to manage windows on all your displays, press Allow. It asks once.
          </p>
        )}
        {!sent && got && !got.ok && (
          <p role="alert" className="text-base text-[#1A1815]">
            The browser is not letting the app see your other monitors. Open this app’s settings from the three dots at the top of the window, set Window
            management to Allow, and press this again. It can still open here.
          </p>
        )}
        {!sent &&
          got?.list
            .filter((m) => !m.here)
            .map((m, i) => (
              <button key={`${m.name}-${i}`} type="button" className={`${MAIN} w-full text-left`} onClick={() => send(m)}>
                {m.name} <span className="font-normal">({m.size})</span>
              </button>
            ))}
        {!sent && got && (
          <button type="button" className={`${got.ok ? BTN : MAIN} w-full text-left min-h-[52px] focus:outline focus:outline-2`} onClick={here}>
            This monitor{got.list.find((m) => m.here) ? `: ${got.list.find((m) => m.here).name}` : ''}
          </button>
        )}
        {stopped && (
          <p role="alert" className="text-base text-[#7A1F1F]">
            The browser stopped the new window. Allow pop-ups for this app, then press the monitor again.
          </p>
        )}
        {sent && (
          <>
            <p className="text-base text-[#1A1815]">
              {sent.tried
                ? 'It did not fill. Press the button again, or press Full screen on that monitor.'
                : 'One more press fills the whole monitor. Your controls stay here.'}
            </p>
            <button type="button" className={`${MAIN} w-full`} disabled={!sent.there} onClick={() => !io.fill(sent.win) && setSent({ ...sent, tried: true })}>
              {sent.there ? `Fill ${sent.to}` : 'Opening…'}
            </button>
          </>
        )}
        <button type="button" className={`${BTN} w-full`} onClick={onClose}>
          {sent ? 'Leave it as it is' : 'Cancel'}
        </button>
      </div>
    </div>,
    document.body
  );
}

/**
 * `const [send, chooser] = useMonitorChoice({ what, address, name, onHere, onOpened })`. Call `send()` from a press and render `chooser`.
 * With one monitor, or a browser that cannot tell them apart, `send()` is `onHere()` and nothing is asked.
 */
export function useMonitorChoice({ io = LIVE, ...rest }) {
  const [asking, setAsking] = useState(false);
  const close = useCallback(() => setAsking(false), []);
  const send = () => (io.severalMonitors() ? setAsking(true) : rest.onHere());
  return [send, asking ? <Choose {...rest} io={io} onClose={close} /> : null];
}
