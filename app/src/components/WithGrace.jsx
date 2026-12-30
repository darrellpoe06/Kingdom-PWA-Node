// With Grace (DR-2328): the promise people see, cutting somebody off, asking for help
// with a conversation, and the church office's side of it. Every control asks the
// database; a refusal is said in its own words.
import React, { useEffect, useState } from 'react';
import MessageWords from './MessageWords.jsx';
import {
  GRACE_WAY,
  HELP_STATUS,
  agree,
  askForHelp,
  canHand,
  confirmAdult,
  cutOff,
  isChurch,
  loadGrace,
  loadHelp,
  moveHelp,
  openToMembers,
} from '../lib/with-grace.js';
import { newestFirst } from '../lib/newest-first.js';

const BTN =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const MAIN = 'text-sm px-3 py-2 min-h-[44px] bg-[#1A1815] text-white focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const day = (at) => (at ? new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '');

export function GraceWay() {
  return (
    <>
      <p className="text-sm text-[#1A1815] italic">
        &ldquo;Let your speech be alway with grace, seasoned with salt.&rdquo; <span className="not-italic">Colossians 4:6 (KJV)</span>
      </p>
      <ul className="list-disc pl-5 space-y-1 text-sm text-[#1A1815]">
        {GRACE_WAY.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </>
  );
}

/** Under an open conversation: the way we speak, cut off, and ask for help. */
export function GraceConversation({ me, other, name, instanceId, convo = [], cut, onCut }) {
  const [church, setChurch] = useState(false);
  const [mine, setMine] = useState(undefined); // undefined = not read yet
  const [open, setOpen] = useState('');
  const [picked, setPicked] = useState(() => new Set());
  const [what, setWhat] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    isChurch(instanceId).then(async (yes) => {
      if (!alive) return;
      setChurch(yes);
      const rows = yes ? await loadGrace() : null;
      if (alive && rows) setMine(rows.find((r) => r.user_id === me && r.instance_id === instanceId) || null);
    });
    return () => {
      alive = false;
    };
  }, [instanceId, me]);

  const run = async (fn, done) => {
    setBusy(true);
    setNote('');
    const r = await fn();
    setBusy(false);
    if (r.ok) done(r.data);
    else setNote(r.message);
  };
  const flip = () =>
    run(
      () => cutOff(other, !cut),
      () => {
        setOpen('');
        onCut?.(!cut);
        setNote(cut ? `You and ${name} can write to each other again.` : `${name} cannot write to you now. They are not told. You can open it again here.`);
      }
    );
  const hand = (e) => {
    e.preventDefault();
    run(
      () =>
        askForHelp(
          instanceId,
          other,
          what,
          convo.filter((m) => picked.has(m.id))
        ),
      () => {
        setOpen('');
        setWhat('');
        setPicked(new Set());
        setNote('The church office has it. Their answer shows in your messages, under With Grace.');
      }
    );
  };

  return (
    <section className="border-t border-[#E8E4DC] pt-2 space-y-2" aria-label="With Grace" data-testid="with-grace">
      {church && mine === null && (
        <div className="border-2 border-[#5A6E3D] bg-white p-3 space-y-2" data-testid="grace-promise">
          <h5 className="text-base font-semibold text-[#1A1815]">With Grace: how we speak to each other here</h5>
          <GraceWay />
          <button
            type="button"
            disabled={busy}
            className={MAIN}
            onClick={() =>
              run(
                () => agree(instanceId),
                (row) => setMine(row || { agreed_at: true })
              )
            }
          >
            I will speak this way
          </button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {cut ? (
          <button type="button" disabled={busy} className={BTN} onClick={flip}>
            Let {name} write to me again
          </button>
        ) : (
          <button type="button" className={BTN} aria-expanded={open === 'cut'} onClick={() => setOpen(open === 'cut' ? '' : 'cut')}>
            Cut off {name}
          </button>
        )}
        {church && (
          <button type="button" className={BTN} aria-expanded={open === 'help'} onClick={() => setOpen(open === 'help' ? '' : 'help')}>
            Ask for help with this conversation
          </button>
        )}
        {church && mine && (
          <button type="button" className={BTN} aria-expanded={open === 'way'} onClick={() => setOpen(open === 'way' ? '' : 'way')}>
            How we speak here
          </button>
        )}
      </div>
      {open === 'way' && <GraceWay />}
      {open === 'cut' && !cut && (
        <div className="border border-[#1A1815] bg-white p-3 space-y-2">
          <p className="text-sm text-[#1A1815]">
            Neither of you can write to the other until you open it again. {name} is not told. What was already said stays.
          </p>
          <button type="button" disabled={busy} className={MAIN} onClick={flip}>
            Yes, cut off {name}
          </button>
        </div>
      )}
      {open === 'help' && (
        <form className="border border-[#1A1815] bg-white p-3 space-y-3" onSubmit={hand}>
          <p className="text-sm text-[#1A1815]">
            Somebody from the church office, never {name}, will come alongside to help make it right. They see only what you write and the messages you check.
            If anybody is in danger, call 911 first.
          </p>
          <label className="block text-sm text-[#1A1815]">
            What is going on?
            <textarea
              required
              maxLength={4000}
              rows={3}
              value={what}
              onChange={(e) => setWhat(e.target.value)}
              className="mt-1 w-full p-2 border border-[#8A857C] text-base bg-white"
            />
          </label>
          {convo.some(canHand) && (
            <fieldset className="space-y-1">
              <legend className="text-sm text-[#1A1815]">Which messages may they read? You can choose none.</legend>
              <div className="max-h-48 overflow-y-auto">
                {convo
                  .filter(canHand)
                  .slice(-50)
                  .map((m) => (
                    <label key={m.id} className="flex gap-2 items-start text-sm text-[#1A1815] min-h-[44px] py-1">
                      <input
                        type="checkbox"
                        className="mt-1 h-5 w-5 shrink-0"
                        checked={picked.has(m.id)}
                        onChange={() =>
                          setPicked((was) => {
                            const n = new Set(was);
                            if (!n.delete(m.id)) n.add(m.id);
                            return n;
                          })
                        }
                      />
                      <span className="min-w-0 break-words">
                        <b>{m.mine ? 'You' : name}:</b> <MessageWords text={m.body} />
                      </span>
                    </label>
                  ))}
              </div>
            </fieldset>
          )}
          <button type="submit" disabled={busy || !what.trim()} className={MAIN}>
            Ask for help
          </button>
        </form>
      )}
      {note && (
        <p className="text-sm text-[#1A1815]" role="status">
          {note}
        </p>
      )}
    </section>
  );
}

/** In the inbox: my own choices, what I asked for, and, for the office, who asked them. */
export function GraceInbox({ me, instanceId, nameFor }) {
  const [church, setChurch] = useState(false);
  const [rows, setRows] = useState(null);
  const [help, setHelp] = useState(null);
  const [adult, setAdult] = useState(false);
  const [notes, setNotes] = useState({});
  const [note, setNote] = useState('');
  const refresh = async () => {
    const [g, h] = await Promise.all([loadGrace(), loadHelp()]);
    if (g) setRows(g);
    if (h) setHelp(h);
  };
  useEffect(() => {
    let alive = true;
    isChurch(instanceId).then((yes) => {
      if (alive) {
        setChurch(yes);
        if (yes) refresh();
      }
    });
    return () => {
      alive = false;
    };
  }, [instanceId]);
  if (!church || !me || !rows) return null;

  const mine = rows.find((r) => r.user_id === me && r.instance_id === instanceId);
  const waiting = rows.filter((r) => r.user_id !== me && r.instance_id === instanceId && r.open_to_members && r.said_adult_at && !r.confirmed_at);
  const here = (help || []).filter((h) => h.instance_id === instanceId);
  const act = async (fn) => {
    setNote('');
    const r = await fn();
    if (!r.ok) setNote(r.message);
    await refresh();
  };

  return (
    <section className="border border-[#5A6E3D] bg-white p-3 space-y-3" aria-label="With Grace" data-testid="grace-inbox">
      <h5 className="text-base font-semibold text-[#1A1815]">With Grace</h5>
      <p className="text-sm text-[#1A1815]">Reach people here, with no phone number given.</p>
      {here.map((h) => {
        const own = h.asked_by === me;
        return (
          <article key={h.id} className="border border-[#1A1815] p-3 space-y-2" data-testid="grace-help">
            <p className="text-sm font-semibold text-[#1A1815]">
              {own ? `You asked for help with ${nameFor(h.about_user)}` : `${nameFor(h.asked_by)} asked for help with ${nameFor(h.about_user)}`}
            </p>
            <p className="text-sm text-[#5A5751]">
              {HELP_STATUS[h.status]} · {day(h.created_at)}
            </p>
            <p className="text-sm text-[#1A1815] whitespace-pre-wrap break-words">{h.what}</p>
            {newestFirst(h.messages).map((m) => (
              <p key={m.id} className="text-sm text-[#1A1815] border-l-2 border-[#C9BFA8] pl-2 break-words">
                <b>{m.from === me ? 'You' : nameFor(m.from)}</b>, {day(m.at)}: <MessageWords text={m.text} />
              </p>
            ))}
            {h.note && (
              <p className="text-sm text-[#1A1815]">
                <b>From the church:</b> {h.note}
              </p>
            )}
            {!own && h.status !== 'settled' && (
              <label className="block text-sm text-[#1A1815]">
                What {nameFor(h.asked_by)} will read from you
                <textarea
                  rows={2}
                  maxLength={4000}
                  value={notes[h.id] ?? h.note}
                  onChange={(e) => setNotes({ ...notes, [h.id]: e.target.value })}
                  className="mt-1 w-full p-2 border border-[#8A857C] text-base bg-white"
                />
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              {!own && h.status !== 'settled' && (
                <button type="button" className={MAIN} onClick={() => act(() => moveHelp(h.id, 'with-someone', notes[h.id]))}>
                  {h.status === 'asked' ? 'I will help' : 'Save what I wrote'}
                </button>
              )}
              {h.status !== 'settled' && (
                <button type="button" className={BTN} onClick={() => act(() => moveHelp(h.id, 'settled', own ? null : notes[h.id]))}>
                  It is settled
                </button>
              )}
              {!own && h.status === 'settled' && (
                <button type="button" className={BTN} onClick={() => act(() => moveHelp(h.id, 'with-someone', null))}>
                  Open it again
                </button>
              )}
            </div>
          </article>
        );
      })}
      {waiting.map((w) => (
        <div key={w.user_id} className="border border-[#1A1815] p-3 space-y-2">
          <p className="text-sm text-[#1A1815]">
            {nameFor(w.user_id)} says they are 18 or older and wants other members to be able to message them. Do you know this to be so?
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={MAIN} onClick={() => act(() => confirmAdult(instanceId, w.user_id, true))}>
              Yes, they are an adult
            </button>
            <button type="button" className={BTN} onClick={() => act(() => confirmAdult(instanceId, w.user_id, false))}>
              No
            </button>
          </div>
        </div>
      ))}
      <details>
        <summary className="text-sm text-[#1A1815] cursor-pointer min-h-[44px] py-2">Who can message me, and how we speak here</summary>
        <div className="space-y-3 pt-1">
          <p className="text-sm text-[#1A1815]">
            Leaders and the people you serve with can message you. Other members can only if both of you turn this on and the church office confirms you are
            adults.
          </p>
          {mine && mine.open_to_members ? (
            <>
              <p className="text-sm text-[#1A1815]">
                {mine.confirmed_at ? 'On. Other adults who turned this on can message you.' : 'Waiting for the church office to confirm.'}
              </p>
              <button type="button" className={BTN} onClick={() => act(() => openToMembers(instanceId, false))}>
                Turn it off
              </button>
            </>
          ) : (
            <>
              <label className="flex gap-2 items-center text-sm text-[#1A1815] min-h-[44px]">
                <input type="checkbox" className="h-5 w-5" checked={adult} onChange={(e) => setAdult(e.target.checked)} /> I am 18 or older
              </label>
              <button type="button" disabled={!adult} className={BTN} onClick={() => act(() => openToMembers(instanceId, true))}>
                Let other adult members message me
              </button>
            </>
          )}
          <GraceWay />
        </div>
      </details>
      {note && (
        <p className="text-sm text-[#1A1815]" role="alert">
          {note}
        </p>
      )}
      <p className="text-xs text-[#5A5751]">
        Built by PoeTech, which also makes the{' '}
        <a className="underline" href="/poetech-app/">
          PoeTech app
        </a>{' '}
        and{' '}
        <a className="underline" href="/properties/app/">
          Poe Properties
        </a>
        .
      </p>
    </section>
  );
}
