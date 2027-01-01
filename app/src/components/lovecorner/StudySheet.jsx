// The week's Bible study sheet, to fill in on a phone and keep (DR-2631).
// Darrell 2026-12-31: "People should be able to use their phone and click in these forms and type in them and use them and save them... open
// up to whatever the latest is, instead of having pieces of paper everywhere... We want to make it look pretty and do the same thing."
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { longDate } from '../../lib/church-calendar.js';
import { asWords, keepHere, loadNotes, loadSheets, sendNotes, whoIsIt } from '../../lib/study-sheet.js';
import { BTN, MAIN } from '../wall/wall-look.js';
import { verseText } from '../../lib/bible-kjv.js';
import { assetSrc } from '../../lib/church-site.js';

const SAID = {
  typing: 'Saving…',
  saved: 'Saved. Only you can read it.',
  here: 'Saved on this phone only. Sign in to keep it with your account.',
  waiting: 'Saved on this phone. It goes to your account when there is a signal.',
  full: 'This phone could not keep it. Copy your notes before you leave.',
};

/** A box that grows with what is written in it, so nothing is typed out of sight. */
function Lines({ id, value, onText, label, rows = 3 }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight + 2, rows * 28 + 24)}px`;
  }, [value, rows]);
  return (
    <textarea
      ref={box}
      id={id}
      aria-label={label}
      value={value}
      maxLength={6000}
      rows={rows}
      placeholder="Write here"
      onChange={(e) => onText(e.target.value)}
      className="block w-full p-3 text-lg leading-7 bg-white text-[#1A1815] placeholder:text-[#5A5751] border border-[#5A5751] resize-none focus:outline focus:outline-2 focus:outline-[#B85838]"
    />
  );
}

/** The passage, opened under its name. */
function Passage({ at, verse }) {
  const [words, setWords] = useState(null);
  const open = async () => setWords((await Promise.resolve(verse(at)).catch(() => null)) || false);
  return (
    <div>
      <button type="button" aria-expanded={Boolean(words)} className={`${BTN} text-base focus:outline`} onClick={() => (words ? setWords(null) : open())}>
        {words ? `Close ${at}` : `Read ${at}`}
      </button>
      {words && <blockquote className="mt-2 text-lg leading-8 border-l-4 border-[#1A1815] pl-3">{words} (KJV)</blockquote>}
      {words === false && <p className="text-base mt-2">It did not open. Press it again.</p>}
    </div>
  );
}

const io0 = { loadSheets, loadNotes, keepHere, sendNotes, whoIsIt };
export default function StudySheet({ io = io0, verse = verseText, pause = 900, children = null }) {
  const [sheets, setSheets] = useState(null);
  const [uid, setUid] = useState(undefined);
  const [at, setAt] = useState('');
  const [notes, setNotes] = useState(null);
  const [state, setState] = useState('');
  const [told, setTold] = useState('');
  const latest = useRef(null); // what is waiting to go: { sheet, notes }
  const timer = useRef(null);
  useEffect(() => {
    let here = true;
    Promise.all([io.loadSheets(), io.whoIsIt()]).then(([r, who]) => {
      if (!here) return;
      setUid(who);
      setSheets(r.sheets);
      setAt(r.sheets[0]?.id || '');
    });
    return () => {
      here = false;
    };
  }, [io]);
  const send = useCallback(async () => {
    clearTimeout(timer.current);
    const w = latest.current;
    if (!w) return;
    const got = await io.sendNotes(w.sheet, uid, w.notes);
    if (latest.current !== w) return; // more was typed
    if (got !== 'waiting') latest.current = null;
    setState(got);
  }, [io, uid]);
  useEffect(() => {
    if (!at || uid === undefined) return undefined;
    let here = true;
    setNotes(null);
    setState('');
    io.loadNotes(at, uid).then((n) => here && setNotes(n));
    return () => {
      here = false;
    };
  }, [io, at, uid]);
  // Leaving the page, or the phone going dark, sends what is there; so does the signal coming back.
  useEffect(() => {
    const go = () => send();
    document.addEventListener('visibilitychange', go);
    window.addEventListener('online', go);
    return () => {
      document.removeEventListener('visibilitychange', go);
      window.removeEventListener('online', go);
      go();
    };
  }, [send]);

  const sheet = (sheets || []).find((s) => s.id === at);
  if (!sheet) return children;
  const put = (k, words) => {
    const next = { ...notes, [k]: words };
    if (!words) delete next[k];
    setNotes(next);
    setTold('');
    const kept = io.keepHere(sheet.id, uid, next);
    latest.current = { sheet: sheet.id, notes: next };
    setState(kept || uid ? 'typing' : 'full');
    clearTimeout(timer.current);
    timer.current = setTimeout(send, pause);
  };
  const share = async () => {
    const text = asWords(sheet, notes || {}, longDate);
    try {
      if (navigator.share) await navigator.share({ title: sheet.title, text });
      else {
        await navigator.clipboard.writeText(text);
        setTold('Copied. Paste it where you want it.');
      }
    } catch (e) {
      if (e?.name !== 'AbortError') setTold('That did not go through. Press it again.');
    }
  };
  return (
    <section data-testid="study-sheet" aria-labelledby="study-title" className="border border-[#5A5751] bg-white text-[#1A1815]">
      <header className="p-4 sm:p-6 bg-[#1A1815] text-white">
        <p className="text-base">{longDate(sheet.day)}</p>
        <h3 id="study-title" className="text-2xl font-semibold mt-1">
          {sheet.title}
        </h3>
        {sheet.speaker && (
          <p className="text-base mt-2">
            {sheet.speaker}
            {sheet.preached_on ? `, from ${longDate(sheet.preached_on)}` : ''}
          </p>
        )}
      </header>
      <div className="p-4 sm:p-6 space-y-6">
        {sheets.length > 1 && (
          <label className="block text-base font-semibold">
            Which week
            <select
              value={at}
              onChange={(e) => {
                send();
                setAt(e.target.value);
              }}
              className="block w-full min-h-[48px] mt-1 px-3 text-base font-normal bg-white text-[#1A1815] border border-[#5A5751]"
            >
              {sheets.map((s, i) => (
                <option key={s.id} value={s.id}>
                  {longDate(s.day)}
                  {i ? '' : ' (this week)'}
                </option>
              ))}
            </select>
          </label>
        )}
        {sheet.passage && <Passage key={sheet.passage} at={sheet.passage} verse={verse} />}
        {notes === null ? (
          <p className="text-base">Opening your notes…</p>
        ) : (
          <>
            <ol className="space-y-6">
              {sheet.points.map((p, i) => (
                <li key={p}>
                  <label htmlFor={`study-${i}`} className="flex gap-3 items-start mb-2">
                    <span className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1A1815] text-white text-lg font-bold">
                      {i + 1}
                    </span>
                    <span className="text-xl font-semibold leading-snug pt-1.5">{p}</span>
                  </label>
                  <Lines id={`study-${i}`} label={`Your notes on: ${p}`} value={notes[i] || ''} onText={(w) => put(i, w)} />
                </li>
              ))}
            </ol>
            <div>
              <label htmlFor="study-more" className="block text-xl font-semibold mb-2">
                More notes
              </label>
              <Lines id="study-more" label="More notes" value={notes.more || ''} onText={(w) => put('more', w)} rows={4} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={`${Object.keys(notes).length ? MAIN : BTN} focus:outline`} onClick={share}>
                Send or copy my notes
              </button>
              <p role="status" className="text-base">
                {told || SAID[state] || (uid ? 'It saves as you write. Only you can read it.' : 'It saves as you write, on this phone.')}
              </p>
            </div>
          </>
        )}
        {sheet.picture && (
          <details className="border-t border-[#5A5751]">
            <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold after:ml-auto after:text-xl after:content-['+']">
              The church’s own page
            </summary>
            <img src={assetSrc(sheet.picture)} alt={`${sheet.title}, as the church posted it`} loading="lazy" className="block w-full h-auto" />
          </details>
        )}
      </div>
    </section>
  );
}
