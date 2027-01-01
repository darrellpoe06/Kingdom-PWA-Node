// =============================================================================
// ProjectWord — put the passage being read on the church screens (DR-2268)
// =============================================================================
// From the Scripture page: one tap opens the panel with the chapter on screen
// ready to go up. Two ways to a wall, the same two the presenter has: a second
// screen that follows this device, or this device itself, full screen, for a
// tablet that is cast to a TV. Only the Word goes up; the controls never do.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TEACH_CHANNEL } from '../lib/teach-present.js';
import { holdingSlide } from '../lib/presentable.js';
import { useSlideSize, sizeSays, SLIDE_SIZE_STEPS } from '../lib/slide-size.js';
import WordPicker from './WordPicker.jsx';
import ScreenSides, { CleanControls, leaveWholeScreen, sideTapped, wholeScreen } from './ScreenSides.jsx';
import WordSlide from './WordSlide.jsx';
import { useMonitorChoice } from './ChooseMonitor.jsx';

const BTN = 'min-h-[44px] px-3 text-sm font-semibold border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function ProjectWord({ passage }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} data-testid="project-word-open" className={`${BTN} border-[#5A6E3D] text-[#5A6E3D] bg-white`}>
        Project
      </button>
    );
  }
  return <Panel passage={passage} onClose={() => setOpen(false)} />;
}

function Panel({ passage, onClose }) {
  const [slide, setSlide] = useState(null);
  const [blank, setBlank] = useState(false);
  const [screen, setScreen] = useState('none'); // none | open | live | blocked
  const [here, setHere] = useState(false);
  const [clean, setClean] = useState(false);
  const stage = useRef(null);
  const room = useSlideSize();
  const channel = useRef(null);
  const win = useRef(null);
  const step = useRef(null);
  const now = useRef(null);
  now.current = blank || !slide ? holdingSlide('The Word') : { ...slide, slideScale: room.scale };

  const send = useCallback(() => {
    try {
      channel.current?.postMessage(now.current);
    } catch {
      /* the screen asks again when it is ready */
    }
  }, []);
  useEffect(() => {
    let ch;
    try {
      ch = new BroadcastChannel(TEACH_CHANNEL);
    } catch {
      return undefined;
    }
    channel.current = ch;
    const hear = (e) => {
      if (e?.data?.type !== 'ready') return;
      setScreen('live');
      send();
    };
    ch.addEventListener('message', hear);
    return () => {
      // The wall goes to the holding slide, never left on a verse nobody is steering.
      try {
        ch.postMessage(holdingSlide('The Word'));
        ch.close();
      } catch {
        /* already gone */
      }
      channel.current = null;
    };
  }, [send]);
  useEffect(send, [slide, blank, room.scale, send]);
  // A screen that was closed or unplugged is said to be gone.
  useEffect(() => {
    if (screen !== 'open' && screen !== 'live') return undefined;
    const id = setInterval(() => {
      if (win.current && win.current.closed) {
        win.current = null;
        setScreen('none');
      }
    }, 2000);
    return () => clearInterval(id);
  }, [screen]);
  useEffect(() => {
    const key = (e) => {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') step.current?.(1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') step.current?.(-1);
      else if (e.key === 'Escape') {
        if (document.documentElement.getAttribute('data-stage') !== 'clean') setHere(false);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const audience = `${window.location.origin}${window.location.pathname}?audience=1`;
  const openScreen = () => {
    const w = window.open(audience, 'poe-audience', 'width=1280,height=720');
    win.current = w;
    setScreen(w ? 'open' : 'blocked');
  };
  const [pickScreen, chooseMonitor] = useMonitorChoice({
    what: 'the Word',
    address: audience,
    name: 'poe-audience',
    onHere: openScreen,
    onOpened: (w) => {
      win.current = w;
      setScreen('open');
    },
  });
  const sizeAt = SLIDE_SIZE_STEPS.findIndex((s) => s.key === room.size);
  const sizes = (dark) => (
    <span className="flex items-center gap-1">
      {[-1, 1].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => room.bump(d, stage.current)}
          disabled={d < 0 ? sizeAt === 0 : sizeAt === SLIDE_SIZE_STEPS.length - 1}
          aria-label={d < 0 ? 'Smaller words for the room' : 'Bigger words for the room'}
          className={`${BTN} disabled:opacity-40 ${dark ? 'border-[#CFC9BD] text-[#FAF8F4]' : 'border-[#1A1815] text-[#1A1815] bg-white'}`}
        >
          {d < 0 ? 'A−' : 'A+'}
        </button>
      ))}
      <span aria-live="polite" className="text-sm tabular-nums">
        {sizeSays(room.scale)}
      </span>
    </span>
  );
  const says = {
    none: 'No second screen is open.',
    open: 'Opening. Drag that window to the wall and tap Full screen.',
    live: blank ? 'The screen is blank.' : 'On the screen now.',
    blocked: 'This browser blocked the new window. Allow pop-ups for this site, then tap again.',
  }[screen];

  return (
    <section
      className="basis-full w-full border-2 border-[#5A6E3D] bg-[#FAF8F4] text-[#1A1815] p-3 space-y-2"
      aria-label="Project the Word"
      data-testid="project-word"
      data-read-skip
    >
      <div className="flex items-center justify-between gap-2">
        <strong>Project the Word</strong>
        <button type="button" onClick={onClose} className={`${BTN} border-[#1A1815] bg-white`}>
          Done
        </button>
      </div>
      <WordPicker start={passage} onSlide={setSlide} stepRef={step} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={pickScreen} data-testid="project-word-screen" className={`${BTN} border-[#1A1815] bg-[#1A1815] text-white`}>
          {screen === 'live' ? 'Open the screen again' : 'Second screen'}
        </button>
        <button type="button" onClick={() => setHere(true)} data-testid="project-word-here" className={`${BTN} border-[#1A1815] bg-white`}>
          This screen
        </button>
        <button type="button" onClick={() => setBlank((b) => !b)} aria-pressed={blank} className={`${BTN} border-[#1A1815] bg-white`}>
          {blank ? 'Show again' : 'Blank'}
        </button>
        {sizes(false)}
        <span role="status" className="text-sm text-[#5A5751]">
          {says}
        </span>
      </div>
      {chooseMonitor}
      {here && slide && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-[#14110E] text-[#FAF8F4]"
          style={{ bottom: clean ? 0 : 'var(--chrome-dock-h, 0px)' }}
          role="dialog"
          aria-label="The Word, on this screen"
          data-reading="true"
          data-testid="word-here"
        >
          <div ref={stage} data-stage-box className="relative flex-1 min-h-0 flex">
            <div
              className="flex-1 overflow-y-auto"
              data-wall={clean ? '' : undefined}
              style={{ padding: 'clamp(20px, 5vw, 72px)', fontFamily: '"Fraunces", Georgia, serif', ...room.style }}
              onClick={(e) => step.current?.(sideTapped(e))}
            >
              <WordSlide slide={{ ...slide, slideScale: room.scale }} />
            </div>
            {clean ? (
              <CleanControls
                onSize={(d) => room.bump(d, stage.current)}
                size={sizeSays(room.scale)}
                onStep={(d) => step.current?.(d)}
                onShow={() => {
                  setClean(false);
                  leaveWholeScreen();
                }}
              />
            ) : (
              <ScreenSides />
            )}
          </div>
          <div className={`ts-chrome-region ${clean ? 'hidden' : 'flex'} flex-wrap items-center gap-2 p-2 border-t border-[#4A453D]`}>
            <div className="basis-full flex justify-between gap-2">
              <button type="button" onClick={() => step.current?.(-1)} className={`${BTN} border-[#CFC9BD] min-h-[56px] w-[40%]`}>
                ← Back
              </button>
              <button type="button" onClick={() => step.current?.(1)} className={`${BTN} border-[#CFC9BD] min-h-[56px] w-[40%]`}>
                Next →
              </button>
            </div>
            {sizes(true)}
            <button
              type="button"
              onClick={() => {
                setClean(true);
                wholeScreen();
              }}
              className={`${BTN} border-[#CFC9BD]`}
            >
              Full screen
            </button>
            <button type="button" onClick={() => setHere(false)} className={`${BTN} border-[#CFC9BD] ml-auto`}>
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
