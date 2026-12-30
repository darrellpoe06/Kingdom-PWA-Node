// ReadBar: the bar that moves as the page slides, with the time left, when nothing is playing (DR-2423).
// While the voice reads, the voice's own bar and clock are there instead, so one bar shows at a time.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { readMinutes, readTimeWords, readFraction, readBarWords } from '../../lib/read-time.js';
import './read-bar.css';

/** Under the title, before anything is tapped: the time with your own eyes and the time aloud. */
export function ReadTime({ paragraphs, level, aloud = '' }) {
  const words = readTimeWords(useMemo(() => readMinutes(paragraphs, level), [paragraphs, level]));
  if (!words) return null;
  return (
    <p className="le-readtime" data-testid="le-read-time" data-read-skip="">
      {words[0].toUpperCase() + words.slice(1)}
      {aloud ? ` · ${aloud} read aloud` : ''}
    </p>
  );
}

/** `minutes` when the page already says its own time (the kids' reader); otherwise counted from the words. */
export default function ReadBar({ paragraphs = null, level, minutes: said = 0, textRef, line }) {
  const minutes = useMemo(() => said || readMinutes(paragraphs, level), [said, paragraphs, level]);
  const [at, setAt] = useState(0);
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const look = () => {
      raf = 0;
      const text = textRef.current;
      if (!text) return;
      const inside = text.scrollHeight - text.clientHeight;
      if (inside > 4 && getComputedStyle(text).overflowY === 'auto') {
        setAt(Math.min(1, text.scrollTop / inside));
        return;
      }
      const r = text.getBoundingClientRect();
      const dockTop = bar.current ? bar.current.getBoundingClientRect().top : 0;
      const viewBottom = dockTop > line && dockTop < window.innerHeight ? dockTop : window.innerHeight;
      setAt(readFraction({ top: r.top, height: r.height, line, viewBottom }));
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(look);
    };
    look();
    // capture: the kids' reader slides inside its own box, and a box's scroll never reaches the window
    window.addEventListener('scroll', ask, { passive: true, capture: true });
    window.addEventListener('resize', ask);
    return () => {
      window.removeEventListener('scroll', ask, { capture: true });
      window.removeEventListener('resize', ask);
      cancelAnimationFrame(raf);
    };
  }, [textRef, line, paragraphs]);
  if (!minutes) return null;
  const words = readBarWords(at, minutes);
  return (
    <div className="le-readbar" ref={bar} data-testid="le-read-bar" data-read-skip="">
      <div
        className="le-readbar-track"
        role="progressbar"
        aria-label="How far you have read"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.floor(at * 100)}
        aria-valuetext={words}
      >
        <div style={{ width: `${at * 100}%` }} />
      </div>
      <span className="le-readbar-words">{words}</span>
    </div>
  );
}
