// Ask to join a ministry, and what is said about it (DR-2593). Whoever asked, that team, its leaders and the office read the same words.
import React, { useCallback, useEffect, useState } from 'react';
import { ProfileAvatar } from '../ProfileCard.jsx';
import { ministryName } from '../../lib/church-ministries.js';
import { answerAsk, askToJoin, sayOnAsk } from '../../lib/ministry-join.js';

const BTN = 'text-sm px-4 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const GO = `${BTN} bg-[#1A1815] text-white border-[#1A1815] font-semibold`;
const PLAIN = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;
const FIELD = 'w-full p-2 border border-[#C9BFA8] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const when = (d) => new Date(d).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const STANDS = { asked: 'Waiting for an answer', 'on-the-team': 'On the team', 'not-now': 'Not right now', 'taken-back': 'Taken back' };

/** `groups`: [['choir', 'Choir'], ['band', 'Musicians']] when one ministry has more than one team to join. */
export function JoinForm({ ministry, name, groups = null, signedIn, onSignIn, onSent, onClose }) {
  const [which, setWhich] = useState(groups ? '' : ministry);
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  if (!signedIn) {
    return (
      <div className="space-y-2 border-t border-[#E8E4DC] pt-2">
        <p className="text-base text-[#1A1815]">Sign in, or make an account, so {name} knows who is asking and can write back to you.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={GO} onClick={onSignIn}>
            Sign in or make an account
          </button>
          <button type="button" className={PLAIN} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  const send = async (e) => {
    e.preventDefault();
    if (!which) return setSaid('Choose which one first.');
    setBusy(true);
    const r = await askToJoin(which, words);
    setBusy(false);
    if (r.ok) return onSent();
    return setSaid(r.why);
  };
  return (
    <form onSubmit={send} className="space-y-2 border-t border-[#E8E4DC] pt-2" aria-label={`Ask to join ${name}`}>
      {groups && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which one?">
          {groups.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={which === id}
              className={`focus:outline focus:outline-2 ${which === id ? GO : PLAIN}`}
              onClick={() => (setWhich(id), setSaid(''))}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <label className="block text-base text-[#1A1815]">
        Tell them about you
        <textarea
          rows={3}
          maxLength={2000}
          className={FIELD}
          value={words}
          onChange={(e) => setWords(e.target.value)}
          placeholder="What you would like to do, and what days work for you."
        />
      </label>
      <p className="text-sm text-[#5A5751]">This goes to the team, whoever leads it, and the church office. They write back to you right here.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={GO} disabled={busy}>
          {busy ? 'Sending…' : 'Ask to join'}
        </button>
        <button type="button" className={PLAIN} onClick={onClose}>
          Cancel
        </button>
      </div>
      {said && (
        <p role="alert" className="text-base text-[#7A1F1F]">
          {said}
        </p>
      )}
    </form>
  );
}

function OneAsk({ ask, label, onChanged }) {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [sure, setSure] = useState('');
  const run = async (what) => {
    setBusy(true);
    const r = await what();
    setBusy(false);
    setSaid(r.ok ? '' : r.why);
    if (r.ok) await onChanged();
    return r.ok;
  };
  const last = ask.words[ask.words.length - 1];
  const waiting = ask.status === 'asked';
  return (
    <li className="border border-[#E8E4DC] bg-white p-3 space-y-2" data-testid="join-ask">
      <button
        type="button"
        aria-expanded={open}
        className="w-full min-h-[44px] flex items-start gap-3 text-left focus:outline focus:outline-2 focus:outline-[#B85838]"
        onClick={() => setOpen((x) => !x)}
      >
        <ProfileAvatar profile={{ displayName: ask.name, photoThumb: ask.picture }} size={44} />
        <span className="min-w-0 flex-1">
          <span className="block text-base text-[#1A1815]">
            <b>{ask.mine ? 'You' : ask.name}</b> · {label}
          </span>
          <span className="block text-sm text-[#5A5751]">
            {STANDS[ask.status]} · {when(last?.at || ask.asked_at)}
          </span>
          {!open && last && <span className="block text-base text-[#1A1815] truncate">{last.body}</span>}
        </span>
      </button>
      {open && (
        <>
          <ol className="space-y-2" aria-label="What was said">
            {ask.words.map((w) => (
              <li key={w.id} className={`p-2 border-l-4 ${w.from_asker ? 'border-[#B85838]' : 'border-[#1A1815]'} bg-[#FAF8F4]`}>
                <p className="text-sm text-[#5A5751]">
                  {w.mine ? 'You' : w.name} · {when(w.at)}
                </p>
                <p className="text-base text-[#1A1815] whitespace-pre-wrap break-words">{w.body}</p>
              </li>
            ))}
          </ol>
          <label className="block text-base text-[#1A1815]">
            Write back
            <textarea rows={2} maxLength={2000} className={FIELD} value={words} onChange={(e) => setWords(e.target.value)} />
          </label>
          <button
            type="button"
            className={GO}
            disabled={busy || !words.trim()}
            onClick={async () => (await run(() => sayOnAsk(ask.id, words))) && setWords('')}
          >
            Send
          </button>
          {waiting && ask.answers && (
            <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Your answer">
              <button type="button" className={GO} disabled={busy} onClick={() => run(() => answerAsk(ask.id, 'on-the-team'))}>
                Put {ask.name} on the team
              </button>
              <button type="button" className={PLAIN} disabled={busy} onClick={() => (sure === 'no' ? run(() => answerAsk(ask.id, 'not-now')) : setSure('no'))}>
                {sure === 'no' ? 'Yes, say not right now' : 'Not right now'}
              </button>
            </div>
          )}
          {waiting && ask.mine && (
            <button
              type="button"
              className={PLAIN}
              disabled={busy}
              onClick={() => (sure === 'back' ? run(() => answerAsk(ask.id, 'taken-back')) : setSure('back'))}
            >
              {sure === 'back' ? 'Yes, take it back' : 'Take it back'}
            </button>
          )}
          {said && (
            <p role="alert" className="text-base text-[#7A1F1F]">
              {said}
            </p>
          )}
        </>
      )}
    </li>
  );
}

const GROUP = { choir: 'Music Ministry, Choir', band: 'Music Ministry, Musicians' };
/** Everybody who asked, for whoever may see them: the newest waiting ones first. */
export function JoinBoard({ asks, read }) {
  const [older, setOlder] = useState(false);
  const refresh = useCallback(() => read(), [read]);
  useEffect(() => {
    const back = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [refresh]);
  if (!asks?.length) return null;
  const waiting = asks.filter((a) => a.status === 'asked');
  const answered = asks.filter((a) => a.status !== 'asked');
  const list = (rows) => (
    <ul className="space-y-2">
      {rows.map((a) => (
        <OneAsk key={a.id} ask={a} label={GROUP[a.ministry] || ministryName(a.ministry)} onChanged={refresh} />
      ))}
    </ul>
  );
  const onlyMine = asks.every((a) => a.mine);
  return (
    <section className="space-y-2" aria-labelledby="join-board" data-testid="join-board">
      <h3 id="join-board" className="text-base font-semibold text-[#1A1815]">
        {onlyMine ? 'What you asked to join' : `Asking to join a team (${waiting.length})`}
      </h3>
      {list(waiting)}
      {answered.length > 0 && (
        <button
          type="button"
          aria-expanded={older}
          className="min-h-[44px] text-sm underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
          onClick={() => setOlder((x) => !x)}
        >
          {older ? 'Hide the answered ones' : `See the answered ones (${answered.length})`}
        </button>
      )}
      {older && list(answered)}
    </section>
  );
}
