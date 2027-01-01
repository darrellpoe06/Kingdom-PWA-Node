// Do it now, plan it, look into it again, ask, go back and forth, and agree: on one request, inside the app (DR-2548).
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { bridgeToken } from '../lib/nas-photos.js';
import { provisionBridgeToken } from '../lib/bridge-provision.js';
import { useDecisionLedger } from '../lib/board-records.js';
import { askHouse, lookAgain, relatedRecords, stillWaiting, KINDS } from '../lib/request-talk.js';

const rpc = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
};
export const TALK = {
  read: (id) => rpc('request_talk_of', { p_id: id }),
  add: (id, kind, words, fromHouse = false, sources = []) =>
    rpc('request_talk_add', { p_id: id, p_kind: kind, p_words: words, p_from_house: fromHouse, p_sources: sources }),
  house: async (about) => {
    await provisionBridgeToken(supabase);
    return askHouse(about);
  },
  look: async (question) => {
    await provisionBridgeToken(supabase);
    return lookAgain(question, bridgeToken());
  },
};

const BTN =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const GO =
  'text-sm px-3 py-2 min-h-[44px] border border-[#1A1815] bg-[#1A1815] text-white font-semibold focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const when = (d) => new Date(d).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const who = (t) => (t.who === 'house' ? 'Our machine, not checked' : t.who === 'builder' ? 'The builder' : t.mine ? 'You' : 'Another administrator');
const PLAN = 'Make a plan for this one.';
const CLOSED = { fixed: 'This one is done.', declined: 'This one was answered no.' };

function Said({ t }) {
  return (
    <li className={`p-2 border-l-4 ${t.who === 'owner' ? 'border-[#1A1815] bg-white' : 'border-[#2A5A8E] bg-[#FAF8F4]'}`} data-testid="talk-line">
      <p className="text-xs text-[#5A5751]">
        {who(t)} · {KINDS[t.kind] && t.who === 'owner' ? `${KINDS[t.kind]} · ` : ''}
        {when(t.at)}
      </p>
      <p className="text-sm text-[#1A1815] whitespace-pre-wrap break-words">{t.words}</p>
      {(t.sources || []).filter((s) => /^https?:\/\//.test(s.url)).length > 0 && (
        <ul className="text-sm list-disc pl-5">
          {t.sources
            .filter((s) => /^https?:\/\//.test(s.url))
            .map((s) => (
              <li key={s.url}>
                <a className="underline break-words" href={s.url} target="_blank" rel="noreferrer noopener">
                  {s.title}
                </a>
              </li>
            ))}
        </ul>
      )}
    </li>
  );
}

/** quiet: on a board that others open too, show nothing until the house says this person may settle it. */
export default function RequestTalk({ id, words = '', where = '', io = TALK, ledger = null, changed = () => {}, quiet = false }) {
  const all = useDecisionLedger(ledger);
  const [got, setGot] = useState(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [looking, setLooking] = useState(false); // the box holds a question for research
  useEffect(() => {
    if (!quiet) return undefined;
    let here = true;
    io.read(id).then((r) => here && setGot(r));
    return () => {
      here = false;
    };
  }, [quiet, id, io]);
  if (quiet && !got?.ok) return null;

  const talk = got?.data?.talk || [];
  const now = got?.data?.now;
  const closed = CLOSED[got?.data?.status];
  const records = open ? relatedRecords(words, all) : [];
  const start = async () => {
    setOpen(true);
    if (!got?.ok) setGot(await io.read(id));
  };
  const keep = async (kind, line, fromHouse, sources) => {
    const r = await io.add(id, kind, line, fromHouse, sources);
    if (r.ok) setGot(r);
    else setSaid(`That was not kept: ${r.reason}`);
    return r;
  };
  // Keep the question first, so nothing asked is lost when the house is slow or away.
  const answer = async (kind, line, soFar) => {
    setBusy(kind === 'research' ? 'Looking into it. This can take up to three minutes.' : 'Our machine is thinking. This can take a minute or two.');
    const r = kind === 'research' ? await io.look(line) : await io.house({ words, where, kind, talk: soFar, records: relatedRecords(words, all) });
    if (r.ok) await keep(kind === 'ask' ? 'say' : kind, r.words, true, r.sources || []);
    else setSaid(r.reason);
    setBusy('');
  };
  const send = async (kind, line) => {
    setSaid('');
    setOpen(true);
    setBusy('Keeping it…');
    const r = await keep(kind, line);
    setBusy('');
    if (!r.ok) return;
    setText('');
    setLooking(false);
    if (kind === 'go') setSaid('It is first in line to be built, with everything said here.');
    if (kind === 'hold') setSaid('It waits. It stays on the build list and is not rushed.');
    if (kind === 'go' || kind === 'hold') changed(kind);
    else if (kind !== 'say') await answer(kind, line, r.data.talk);
  };
  const waits = !busy && stillWaiting(talk);

  return (
    <div className="space-y-2" data-testid="request-talk">
      {now && !closed && <p className="text-sm font-semibold text-[#1A1815]">First in line since {when(now)}.</p>}
      {closed ? (
        <p className="text-sm">{closed}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {!now && (
            <button
              type="button"
              disabled={!!busy}
              className={GO}
              onClick={() => send('go', talk.length ? 'We agree. Build it the way we said here.' : 'Do this right away.')}
            >
              {talk.length ? 'We agree. Build it now' : 'Do it right away'}
            </button>
          )}
          {now && (
            <button type="button" disabled={!!busy} className={BTN} onClick={() => send('hold', 'Wait on this one.')}>
              Wait on it
            </button>
          )}
          <button type="button" disabled={!!busy} className={BTN} onClick={() => send('plan', PLAN)}>
            {talk.some((t) => t.kind === 'plan') ? 'Plan it again' : 'Plan it'}
          </button>
          <button
            type="button"
            disabled={!!busy}
            className={BTN}
            onClick={async () => {
              await start();
              setLooking(true);
              setText(
                words
                  .replace(/https?:\/\/\S+/g, '')
                  .trim()
                  .slice(0, 600)
              );
            }}
          >
            Research it again
          </button>
          {!open && (
            <button type="button" className={BTN} aria-expanded={false} onClick={start}>
              Ask or talk about it
            </button>
          )}
          {open && (
            <button type="button" className={BTN} aria-expanded onClick={() => setOpen(false)}>
              Close the talk
            </button>
          )}
        </div>
      )}
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
      {busy && (
        <p role="status" className="text-sm text-[#1A1815]">
          {busy}
        </p>
      )}
      {open && (
        <div className="space-y-2 border border-[#E8E4DC] p-2">
          {!got && (
            <p role="status" className="text-sm">
              Opening…
            </p>
          )}
          {got && !got.ok && (
            <p role="alert" className="text-sm">
              The talk did not open: {got.reason}
            </p>
          )}
          {records.length > 0 && (
            <details className="text-sm" data-testid="talk-records">
              <summary className="min-h-[44px] flex items-center cursor-pointer underline focus:outline focus:outline-2 focus:outline-[#B85838]">
                Already decided that may matter: {records.length}
              </summary>
              <ul className="space-y-2">
                {records.map((r) => (
                  <li key={r.id}>
                    <b>
                      {r.id}: {r.title}
                    </b>
                    <br />
                    {r.decision.length > 300 ? `${r.decision.slice(0, 300)}…` : r.decision}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {talk.length > 0 && (
            <ul className="space-y-2">
              {talk.map((t) => (
                <Said key={t.id} t={t} />
              ))}
            </ul>
          )}
          {waits && (
            <button
              type="button"
              className={BTN}
              onClick={() => {
                setSaid('');
                answer(waits.kind, waits.words, talk);
              }}
            >
              Ask the machine again
            </button>
          )}
          {!closed && got?.ok && (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(looking ? 'research' : 'ask', text.trim());
              }}
            >
              <label className="block text-sm text-[#1A1815]">
                {looking ? 'What should it look up?' : 'Ask a question, or say what you want changed'}
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="mt-1 w-full p-2 border border-[#8A857C] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={!!busy || !text.trim()} className={BTN}>
                  {looking ? 'Look it up' : 'Ask'}
                </button>
                {looking && (
                  <button
                    type="button"
                    className={BTN}
                    onClick={() => {
                      setLooking(false);
                      setText('');
                    }}
                  >
                    Never mind
                  </button>
                )}
                {!looking && (
                  <button type="button" disabled={!!busy || !text.trim()} className={BTN} onClick={() => send('say', text.trim())}>
                    Just write it down
                  </button>
                )}
              </div>
            </form>
          )}
          <p className="text-xs text-[#5A5751]">
            Our own machine at the house answers here. It costs nothing, it can be wrong, and it cannot build. What you agree to goes to the builder with this
            whole talk.
          </p>
        </div>
      )}
    </div>
  );
}
