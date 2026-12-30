// Redo lessons from one word (DR-2341). Darrell, 2026-12-24: "I want to be able to change a
// vast swath of them from a communication of one time." He says what to change and which
// lessons; the builder does them in batches; each one shows where it stands and can go back.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { lessonName, lessonLink, voices } from '../lib/lesson-people.js';

const ask = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
};
export const CLOUD = {
  report: () => ask('redo_report'),
  redo: (asked, what, scope) => ask('redo_lessons', { p_asked: asked, p_what: what, p_scope: scope }),
  say: (id, say) => ask('redo_say', { p_order: id, p_say: say }),
  back: (id) => ask('redo_go_back', { p_item: id }),
};

/** "612, L614 sov12" -> the lesson numbers the builder reads. */
export const numbersOf = (text) =>
  [...String(text || '').matchAll(/\b(sov|s|ll|l)?\s?(\d{1,4})\b/gi)].map((m) => `${/^s/i.test(m[1] || '') ? 'S' : 'L'}${Number(m[2])}`);
export const STAND = {
  live: 'live',
  sent: 'written, going through its checks',
  working: 'being written now',
  waiting: 'waiting its turn',
  'no-source': 'we do not hold its words',
  'not-passed': 'did not pass, so it stayed as it was',
  stopped: 'stopped',
};
/** One line: how many stand where, most finished first. */
export const countsLine = (counts = {}) =>
  Object.keys(STAND)
    .filter((k) => counts[k])
    .map((k) => `${counts[k]} ${STAND[k]}`)
    .join(' · ') || 'finding the lessons now';
export const scopeWords = (s = {}) =>
  s.kind === 'all'
    ? 'every lesson'
    : s.kind === 'about'
      ? `lessons about ${s.words}`
      : `${(s.ids || []).length} chosen lesson${(s.ids || []).length === 1 ? '' : 's'}`;
const WHAT = { people: 'What the people said', whole: 'The whole lesson', back: 'Put back' };

const BTN =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const BOX = 'w-full border border-[#8A857C] bg-white text-[#1A1815] p-2 text-base min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]';

/** Every voice we hear, and what checking showed: his ask, 2026-12-24, "we can actually keep good sources". */
export function Voices({ list = voices() }) {
  if (!list.length) return null;
  return (
    <details className="mt-3" data-testid="lesson-voices">
      <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
        The voices we hear ({list.length})
      </summary>
      <p className="text-sm text-[#5A5751]">
        Each one is heard first. These are counts of their points, checked against the record; two separate sources settle one. What we have not found is our
        search, and counts against no one.
      </p>
      <ul>
        {list.map((v) => (
          <li key={v.name + v.maker} className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
            <strong>{v.name}</strong>
            {v.maker && v.maker !== v.name ? `, from ${v.maker}` : ''}
            <span className="block text-[#5A5751]">
              {v.points} point{v.points === 1 ? '' : 's'} in {v.lessons} lesson{v.lessons === 1 ? '' : 's'}: {v.borneOut} settled with them, {v.differently}{' '}
              settled differently, {v.looking} still looking, {v.points - v.borneOut - v.differently - v.looking} not looked up
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Order({ o, io, after }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [said, setSaid] = useState('');
  const act = async (fn, words) => {
    const r = await fn();
    setSaid(r.ok ? words : `That did not go through: ${r.reason}`);
    if (r.ok) after();
  };
  const going = o.status === 'new' || o.status === 'going';
  const missed = (o.counts['not-passed'] || 0) + (o.counts.stopped || 0);
  const list = all ? o.items : o.items.slice(0, 10);
  return (
    <li className="border border-[#E8E4DC] p-2" data-testid="redo-order">
      <p className="text-sm text-[#1A1815]">“{o.asked}”</p>
      <p className="text-xs text-[#5A5751]">
        {WHAT[o.what]} · {scopeWords(o.scope)}
        {o.status === 'paused' ? ' · paused' : o.status === 'stopped' ? ' · stopped' : o.status === 'done' ? ' · finished' : ''}
      </p>
      <p className="text-sm text-[#1A1815]" data-testid="redo-counts">
        {countsLine(o.counts)}
      </p>
      <div className="flex flex-wrap gap-2 mt-1">
        <button type="button" className={BTN} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'See each lesson'}
        </button>
        {going && (
          <button type="button" className={BTN} onClick={() => act(() => io.say(o.id, 'pause'), 'Paused.')}>
            Pause
          </button>
        )}
        {o.status === 'paused' && (
          <button type="button" className={BTN} onClick={() => act(() => io.say(o.id, 'go'), 'Going again.')}>
            Go on
          </button>
        )}
        {(going || o.status === 'paused') && (
          <button type="button" className={BTN} onClick={() => act(() => io.say(o.id, 'stop'), 'Stopped. What is already live stays.')}>
            Stop
          </button>
        )}
        {missed > 0 && (
          <button type="button" className={BTN} onClick={() => act(() => io.say(o.id, 'again'), 'The ones that did not finish go again.')}>
            Try the {missed} again
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-[#1A1815]">
        {said}
      </p>
      {open && (
        <ul className="mt-2 space-y-2">
          {list.map((i) => (
            <li key={i.id} className="text-sm text-[#1A1815] border-t border-[#E8E4DC] pt-2" data-testid="redo-item">
              <a href={lessonLink(i.lesson)} className="underline text-[#B85838]">
                {lessonName(i.lesson)}
              </a>
              : {i.title}
              <span className="block text-[#5A5751]">
                {STAND[i.status]}
                {i.why ? `: ${i.why}` : ''}
              </span>
              {i.back && (
                <button type="button" className={BTN} onClick={() => act(() => io.back(i.id), 'It is going back the way it was.')}>
                  Put it back the way it was
                </button>
              )}
            </li>
          ))}
          {o.items.length > list.length && (
            <li>
              <button type="button" className={BTN} onClick={() => setAll(true)}>
                Show all {o.items.length}
              </button>
            </li>
          )}
        </ul>
      )}
    </li>
  );
}

export default function LessonRedo({ io = CLOUD }) {
  const [r, setR] = useState(null);
  const [asked, setAsked] = useState('');
  const [what, setWhat] = useState('people');
  const [kind, setKind] = useState('all');
  const [words, setWords] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(async () => {
    const got = await io.report();
    setR(got.ok ? got.data : null);
  }, [io]);
  useEffect(() => {
    load();
  }, [load]);
  if (!r) return null; // not the lesson steward, or the database has not got it yet
  const ids = numbersOf(words);
  const ready = asked.trim() && (kind === 'all' || (kind === 'about' ? words.trim() : ids.length));
  const send = async () => {
    const got = await io.redo(asked.trim(), what, kind === 'all' ? { kind } : kind === 'about' ? { kind, words: words.trim() } : { kind, ids });
    setSaid(got.ok ? 'Got it. The builder is finding those lessons now, and you can watch each one below.' : `That did not go through: ${got.reason}`);
    if (got.ok) {
      setAsked('');
      setWords('');
      load();
    }
  };
  const pick = (name, value, set, v, label) => (
    <label className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
      <input type="radio" name={name} checked={value === v} onChange={() => set(v)} className="w-5 h-5" /> {label}
    </label>
  );
  return (
    <section className="bg-white border border-[#E8E4DC] p-3" aria-label="Redo lessons" data-testid="lesson-redo">
      <h2 className="text-[0.625rem] uppercase tracking-[0.25em] text-[#5A5751] font-semibold">Redo lessons</h2>
      <p className="text-sm text-[#5A5751]">
        Say it once, for one lesson or all of them. Each lesson goes back to the words you sent, {r.sources} kept so far. Nothing changes until its checks pass,
        and any lesson can go back. The builder also looks at each lesson again by itself, when a newer voice meets it, when our standard goes up, or after six
        months, and keeps the better one.
      </p>
      <label className="block mt-2 text-sm text-[#1A1815]">
        What should change?
        <textarea
          className={BOX}
          rows={3}
          value={asked}
          onChange={(e) => setAsked(e.target.value)}
          placeholder="Say more about how freight really pays, and who carries the risk"
        />
      </label>
      <fieldset className="mt-1">
        <legend className="text-sm font-semibold text-[#1A1815]">What part?</legend>
        {pick('redo-what', what, setWhat, 'people', 'What the people said, and the Word around it')}
        {pick('redo-what', what, setWhat, 'whole', 'The whole lesson, written again')}
      </fieldset>
      <fieldset className="mt-1">
        <legend className="text-sm font-semibold text-[#1A1815]">Which lessons?</legend>
        {pick('redo-which', kind, setKind, 'all', 'Every lesson')}
        {pick('redo-which', kind, setKind, 'about', 'Lessons about something')}
        {pick('redo-which', kind, setKind, 'lessons', 'These lesson numbers')}
      </fieldset>
      {kind !== 'all' && (
        <label className="block text-sm text-[#1A1815]">
          {kind === 'about' ? 'About what? A comma means either one.' : 'Which numbers?'}
          <input className={BOX} value={words} onChange={(e) => setWords(e.target.value)} placeholder={kind === 'about' ? 'freight, trucking' : '612, 614'} />
        </label>
      )}
      <button type="button" className={`${BTN} mt-2`} disabled={!ready} onClick={send}>
        Redo them
      </button>
      <p role="status" className="text-sm text-[#1A1815]">
        {said}
      </p>
      <ul className="mt-2 space-y-2">
        {r.orders.map((o) => (
          <Order key={o.id} o={o} io={io} after={load} />
        ))}
      </ul>
      <Voices />
    </section>
  );
}
