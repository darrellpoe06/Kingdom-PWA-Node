// What Ari found waiting (DR-2326), and why, with a way to answer it there (DR-2339).
// Darrell, 2026-12-24: "make it automatically go back through the process again. However,
// give me a report so I can understand what the issue was in the first place... if I want
// to do something different, I can." The database puts back what needs no second yes
// (0388); each line here opens to say what held it up, and holds the buttons for a change.
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { setFeedbackTriage } from '../lib/feedback-loop.js';
import { formatPhoneDisplay } from '../lib/supabase.js';
import { whyWaiting } from '../lib/research-lessons.js';
import NoteInFull from './NoteInFull.jsx';
import RequestTalk, { TALK } from './RequestTalk.jsx';

export const loadGaps = async (client = supabase) => {
  try {
    const { data, error } = await client.from('workflow_gaps').select('key, says, waiting, oldest, last_seen, settled_at').order('oldest', { ascending: true });
    return error ? { ok: false } : { ok: true, gaps: data || [] };
  } catch {
    return { ok: false };
  }
};
const ask = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
};
export const CLOUD = {
  items: (key) => ask('waiting_items', { p_key: key }),
  say: (id, act) => ask('waiting_say', { p_id: id, p_act: act }),
  note: (id, status, notes) => setFeedbackTriage({ supabase, id, status, notes }),
  look: () => ask('look_for_gaps'),
  who: () => ask('who_goes_first'),
  first: (id, on) => ask('put_first', { p_user: id, p_first: on }),
  notes: (id, from) => ask('person_notes', { p_user: id, p_from: from }),
  name: (id, name) => ask('name_person', { p_user: id, p_name: name }),
};

/** What went wrong on each line, and what happens now without anybody asking. */
export const REPORT = Object.freeze({
  'requests-not-started': ['These were filed and nobody was given them.', 'What somebody on your first-in-line list asks for is approved by the asking and moves to the build list by itself.'],
  'do-right-away': ['Nothing. You gave the word on these.', 'They are first in line. The builder reads the whole talk before starting, and each one leaves this list when it is built.'],
  'asked-not-answered': ['You asked something, and our machine did not answer.', 'Open one and ask the machine again, or write down what you want. Nothing you asked is lost.'],
  'notes-approved-not-done': ['Ours to finish. You approved these.', 'Open one to see it. If it already works for you, press Already done. To move one up, press Do it right away.'],
  'requests-approved-not-built': ['Approved, and not built yet. Nothing used to watch this list, so a yes could be forgotten.', 'They stay on this line until each one is built or you say no. The work is ours.'],
  'feedback-not-read': ['Notes were kept, and nothing moved them on after they arrived.', 'What somebody on your first-in-line list asks to be fixed moves to the build list by itself. What is left here is a question, and it waits for an answer.'],
  'from-everyone-else': ['Nothing. These are for you to know.', 'They are kept here for the main administrators, with anything reported broken at the top. Put one on the build list, or answer it, if you want to.'],
  'research-not-answered': ['The house has not looked these up yet.', 'The house asks again by itself.'],
  'research-not-filed': ['The answer came back and was never made into what you sent it for.', 'The house tries again by itself.'],
  'lessons-not-built': ['Each one says what stopped it.', 'A lesson that stopped is offered to the builder again by itself, once a week. They are written one at a time, so a long line takes days.'],
});

/** Why this one waits, in words; the builder's own words when we have no better ones. */
export function whyThis(item) {
  if (item.kind !== 'lesson') return '';
  const said = whyWaiting(item.tags);
  if (!/does not know yet/.test(said)) return said;
  const raw = (item.tags || []).filter((t) => /^(cloud|build)-reason:/.test(t)).pop() || '';
  return `The builder said: ${raw.replace(/^[a-z]+-reason:/, '').slice(0, 240)}`;
}
/** The report: how many for each reason, most first. */
export function reasonsOf(items) {
  const n = new Map();
  for (const i of items) {
    const w = whyThis(i).startsWith('The builder said:') ? 'The builder gave its own reason. It is shown on each one.' : whyThis(i);
    if (w) n.set(w, (n.get(w) || 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]);
}

const day = (d) => new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' });
const BTN = 'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const PAGE = 10;

/** Where a note stands, in words. */
export const STANDS = Object.freeze({ new: 'Not answered yet', promoted: 'On the build list', 'in-progress': 'Being worked on', fixed: 'Done', reviewed: 'Read', 'needs-info': 'We asked them for more', declined: 'Said no' });

function Item({ item, io, done, story = false }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState(null); // the status a reason is being written for
  const [text, setText] = useState('');
  const [said, setSaid] = useState('');
  const [undo, setUndo] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (fn, words, canUndo = false) => {
    setBusy(true);
    const r = await fn();
    setBusy(false);
    setSaid(r.ok ? words : `That did not go through: ${r.reason}`);
    if (r.ok) {
      setWhy(null);
      setUndo(canUndo);
      setAnswered(true);
      done();
    }
  };
  const note = item.kind === 'note';
  const words = item.words || '';
  const reason = whyThis(item);
  return (
    <li className="py-3 border-t border-[#E8E4DC] space-y-2" data-testid="ari-item">
      {note && item.words !== null && item.words !== undefined ? (
        <NoteInFull item={story ? { ...item, came_of_it: null } : item} shots={io.shots} />
      ) : (
      <>
        <p className="text-xs text-[#5A5751]">{[item.broken && 'Reported broken', day(item.at), item.who, item.where, item.next && 'Next in line'].filter(Boolean).join(' · ')}</p>
        {item.words === null || item.words === undefined ? (
          <p className="text-sm text-[#5A5751]">The words are kept in the place they were sent from.</p>
        ) : (
          <p className="text-sm text-[#1A1815] whitespace-pre-wrap break-words">
            {open || words.length <= 220 ? words : `${words.slice(0, 220)}…`}{' '}
            {words.length > 220 && (
              <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]" onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Read all of it'}</button>
            )}
          </p>
        )}
      </>
      )}
      {reason && <p className="text-sm text-[#1A1815]"><b>What held it up:</b> {reason}</p>}
      {story && (
        <p className="text-sm text-[#1A1815]" data-testid="came-of-it">
          <b>What came of it:</b> {STANDS[item.status] || 'Not known'}{item.came_at ? `, ${day(item.came_at)}` : ''}.{item.came_of_it ? ` ${item.came_of_it}` : ''}
        </p>
      )}
      {said && <p className="text-sm text-[#1A1815]" role="status">{said}</p>}
      {undo && <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.say(item.id, 'undo'), 'Put back as it was.')}>Undo</button>}
      {note && item.mine && !['fixed', 'declined'].includes(item.status) && <RequestTalk id={item.id} words={words} where={item.where || ''} io={io.talk || TALK} changed={done} />}
      {item.mine && !answered && (!story || item.status === 'new') && (
        <div className="flex flex-wrap gap-2">
          {note && (
            <>
              {item.status === 'new' && <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.note(item.id, 'promoted'), 'On the build list.')}>Put it on the build list</button>}
              <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.note(item.id, 'reviewed'), 'Marked read. Nothing else is owed.')}>Read, nothing to do</button>
              <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.note(item.id, 'fixed', 'Already in the app.'), 'Marked done.')}>Already done</button>
              <button type="button" className={BTN} onClick={() => setWhy('needs-info')}>Ask for more</button>
              <button type="button" className={BTN} onClick={() => setWhy('declined')}>No</button>
            </>
          )}
          {item.kind === 'lesson' && (
            <>
              <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.say(item.id, 'first'), 'Next in line for the builder.')}>Build this one next</button>
              <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.say(item.id, 'not-a-lesson'), 'Not a lesson. It is kept, and nothing builds from it.', true)}>Not a lesson</button>
            </>
          )}
          {!note && <button type="button" disabled={busy} className={BTN} onClick={() => run(() => io.say(item.id, 'take-back'), 'Taken back.', true)}>Take it back</button>}
        </div>
      )}
      {why && (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); run(() => io.note(item.id, why, text), 'They will read what you wrote.'); }}>
          <label className="block text-sm text-[#1A1815]">What will {item.who || 'they'} read from you?
            <textarea required rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full p-2 border border-[#8A857C] text-base bg-white" />
          </label>
          <button type="submit" disabled={busy || !text.trim()} className={BTN}>Send it</button>
        </form>
      )}
    </li>
  );
}

function Line({ gap, io, changed }) {
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState(null);
  const [shown, setShown] = useState(PAGE);
  const flip = () => {
    setOpen(!open);
    if (!open && !got?.ok) io.items(gap.key).then(setGot);
  };
  const [held, now] = REPORT[gap.key] || ['', ''];
  const items = (got?.ok && got.data) || [];
  return (
    <li className="border-b border-[#E8E4DC] last:border-0">
      <button type="button" aria-expanded={open} onClick={flip} data-testid="ari-line"
        className="w-full text-left py-2 min-h-[44px] flex justify-between gap-3 focus:outline focus:outline-2 focus:outline-[#B85838]">
        <span>{gap.says}: <strong>{gap.waiting}</strong>, the oldest since {day(gap.oldest)}</span>
        <span className="underline shrink-0">{open ? 'Close' : 'See why'}</span>
      </button>
      {open && (
        <div className="pb-3 space-y-2">
          {held && <p><b>What went wrong:</b> {held}</p>}
          {now && <p><b>What happens now:</b> {now}</p>}
          {!got && <p role="status">Opening…</p>}
          {got && !got.ok && <p role="alert">The list did not open: {got.reason}</p>}
          {reasonsOf(items).length > 0 && (
            <ul className="list-disc pl-5" data-testid="ari-reasons">{reasonsOf(items).map(([w, n]) => <li key={w}><b>{n}</b>: {w}</li>)}</ul>
          )}
          {items.length > 0 && <ul>{items.slice(0, shown).map((i) => <Item key={i.id} item={i} io={io} done={changed} />)}</ul>}
          {items.length > shown && <button type="button" className={BTN} onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, items.length - shown)} more of {items.length}</button>}
        </div>
      )}
    </li>
  );
}

const notes = (n) => `${n} ${n === 1 ? 'note' : 'notes'}`;
/** What came of a person's notes, only the counts that are not zero. */
export const cameOf = (p) =>
  [[p.waiting, 'not answered yet'], [p.building, 'on the build list'], [p.done, 'done'], [p.read, 'read'], [p.declined, 'said no']]
    .filter(([n]) => n > 0)
    .map(([n, w]) => `${n} ${w}`)
    .join(', ');
/** What the button would do to this person's notes today. */
export const wouldDo = (p) => {
  if (p.always) return 'An owner of the family. What they ask for always goes straight to the build list.';
  if (p.first) return 'What they ask for goes straight to the build list. Take them off, and their new notes come to you to read instead.';
  return p.would_go > 0
    ? `Put them first, and ${notes(p.would_go)} waiting now ${p.would_go === 1 ? 'goes' : 'go'} to the build list today. So does what they ask for next.`
    : 'Nothing of theirs is waiting to be built. Put them first, and what they ask for next goes straight to the build list.';
};
const signs = (s) => (/^[0-9]{10}$/.test(s) ? formatPhoneDisplay(s) : s);

function Person({ p, io, flip, reload, changed }) {
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState(null);
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [said, setSaid] = useState('');
  const more = async () => {
    const r = await io.notes(p.id, list.length);
    setGot(r);
    if (r.ok) setList([...list, ...(r.data || [])]);
  };
  const called = signs(p.name);
  // Until the house has 0396 its answer is a name and a count: say only that.
  const known = !!p.latest;
  return (
    <li className="py-3 border-t border-[#E8E4DC] space-y-1" data-testid="who-person">
      <p className="text-base font-semibold break-words">{called}{p.first && <span className="font-normal text-[#5A5751]"> · {p.always ? 'Always first' : 'Goes first'}</span>}</p>
      {known && (<>
      <p className="break-words">{p.ties?.length ? p.ties.join('. ') : 'Not in any of your spaces.'}</p>
      <p className="text-[#5A5751] break-words">Signs in with {(p.signs_in || []).map(signs).join(' and ') || 'an account that is gone'}</p>
      </>)}
      <p>{notes(p.sent)}{known ? `, ${day(p.since)} to ${day(p.latest)}` : ''}{p.places?.length ? `. Mostly about ${p.places.join(', ')}` : ''}.</p>
      {known && <p><b>What came of them:</b> {cameOf(p)}.</p>}
      {known && <p>{wouldDo(p)}</p>}
      {p.named === false && (
        <form className="flex flex-wrap items-end gap-2" onSubmit={async (e) => {
          e.preventDefault();
          const r = await io.name(p.id, name);
          if (r.ok) reload();
          else setSaid(`That did not save: ${r.reason}`);
        }}>
          <label className="text-sm">We have no name for this person. Do you?
            <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="block mt-1 p-2 min-h-[44px] border border-[#8A857C] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]" />
          </label>
          <button type="submit" disabled={!name.trim()} className={BTN}>Save the name</button>
        </form>
      )}
      {said && <p role="alert">{said}</p>}
      <div className="flex flex-wrap gap-2 pt-1">
        {known && <button type="button" className={BTN} aria-expanded={open} onClick={() => { setOpen(!open); if (!open && !list.length) more(); }}>{open ? 'Close their notes' : 'Read what they wrote'}</button>}
        {!p.always && <button type="button" className={BTN} aria-pressed={p.first} onClick={() => flip({ ...p, name: called })}>{p.first ? 'Take off the first list' : 'Put first'}</button>}
      </div>
      {open && (
        <div>
          {!got && <p role="status">Opening…</p>}
          {got && !got.ok && <p role="alert">Their notes did not open: {got.reason}</p>}
          <ul>{list.map((i) => <Item key={i.id} item={i} io={io} done={changed} story />)}</ul>
          {got?.ok && list.length < p.sent && got.data?.length > 0 && <button type="button" className={BTN} onClick={more}>Show older ones ({p.sent - list.length} more)</button>}
        </div>
      )}
    </li>
  );
}

/** Whose asking is the yes: who each one is, what they asked, and what came of it (DR-2386). */
function WhoGoesFirst({ io, changed }) {
  const [got, setGot] = useState(null);
  const [said, setSaid] = useState('');
  const reload = () => io.who().then(setGot);
  const open = (e) => e.target.open && !got && reload();
  const flip = async (p) => {
    const r = await io.first(p.id, !p.first);
    setSaid(r.ok ? `${p.name} ${p.first ? 'is on the administrators’ list now' : 'goes first now'}.` : `That did not go through: ${r.reason}`);
    if (r.ok) {
      await reload();
      changed();
    }
  };
  return (
    <details className="mt-2 text-sm text-[#1A1815]" onToggle={open} data-testid="who-goes-first">
      <summary className="min-h-[44px] flex items-center cursor-pointer underline focus:outline focus:outline-2 focus:outline-[#B85838]">Choose who goes first</summary>
      <p>A person who goes first does not wait for your yes: a fix or a feature they ask for goes straight to the build list. A question still waits for an answer. Everyone else’s notes come to you to read first.</p>
      <p role="status" className="font-semibold">{said}</p>
      {got && !got.ok && <p role="alert">The list did not open: {got.reason}</p>}
      <ul>{((got?.ok && got.data) || []).map((p) => <Person key={p.id} p={p} io={io} flip={flip} reload={reload} changed={changed} />)}</ul>
    </details>
  );
}

const INFO = 'from-everyone-else';
export default function AriGaps({ load = loadGaps, io = CLOUD, now = Date.now() }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let here = true;
    load().then((r) => here && setGot(r));
    return () => {
      here = false;
    };
  }, [load]);
  // Not read, or not theirs to read: nothing is claimed either way.
  if (!got?.ok || !got.gaps.length) return null;
  const info = got.gaps.filter((g) => !g.settled_at && g.key === INFO);
  const open = got.gaps.filter((g) => !g.settled_at && g.key !== INFO);
  const settled = got.gaps.filter((g) => g.settled_at && g.key !== INFO && now - Date.parse(g.settled_at) < 7 * 86400000);
  if (!open.length && !settled.length && !info.length) return null;
  const changed = async () => {
    await io.look();
    const r = await load();
    // A line stays in its place while it is being worked, even when its last one is answered.
    if (r.ok) setGot((was) => ({ ok: true, gaps: r.gaps.map((g) => (g.settled_at && was.gaps.some((x) => x.key === g.key && !x.settled_at) ? { ...g, settled_at: null, oldest: g.oldest || g.last_seen } : g)) }));
  };
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 mt-3 mb-3" data-testid="ari-gaps">
      <h3 className="text-sm font-semibold text-[#1A1815]">{open.length ? 'Ari found these waiting' : 'Ari found nothing waiting too long'}</h3>
      {open.length > 0 && <p className="text-sm text-[#5A5751]">They go back through by themselves. Tap one to see what went wrong, or to change what happens.</p>}
      <ul className="text-sm text-[#1A1815]">
        {open.map((g) => <Line key={g.key} gap={g} io={io} changed={changed} />)}
        {settled.map((g) => (
          <li key={g.key} className="py-1 text-[#5A5751]">
            Settled {day(g.settled_at)}: {g.says.toLowerCase()}
          </li>
        ))}
      </ul>
      {info.length > 0 && <ul className="mt-2 text-sm text-[#5A5751]" data-testid="ari-info">{info.map((g) => <Line key={g.key} gap={g} io={io} changed={changed} />)}</ul>}
      <WhoGoesFirst io={io} changed={changed} />
    </section>
  );
}
