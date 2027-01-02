// Who came to the church app, for the church office (DR-2508): one yes brings a person in.
import React, { useCallback, useEffect, useState } from 'react';
import { markArrivalsSeen, SCREEN_KINDS } from '../lib/arrivals.js';
import { messageLandingHere } from '../lib/app-doors.js';
import { CHURCH_JOBS, giveJob } from '../lib/church-areas.js';
import { setMemberCapability } from '../lib/member-roles.js';
import { answerNewcomer, loadAlreadyHere, loadNewcomers, loadSameNames, loadSince } from '../lib/church-newcomers.js';
import { onList } from './SameNames.jsx';
import AlreadyHere from './AlreadyHere.jsx';

const serif = { fontFamily: 'Fraunces, serif' };
const BTN = 'text-xs px-3 min-h-[44px] border border-[#1A1815] font-semibold disabled:opacity-50 focus:outline focus:outline-2 focus:outline-[#B85838]';
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

function Came({ r, busy, onAnswer, since = null, alike = [], already = [], onSettled }) {
  const name = r.name || 'No name given';
  return (
    <li className="border border-[#E8E4DC] p-3" data-testid="who-came">
      <div className="text-sm font-semibold text-[#1A1815]" style={serif}>
        {name}
      </div>
      <p className="text-xs text-[#5A5751] mt-0.5" style={serif}>
        {since && day(since) !== day(r.first_at)
          ? `Has had an account since ${day(since)}. Last here ${day(r.last_at)}.`
          : `First came ${day(r.first_at)}${day(r.last_at) !== day(r.first_at) ? `, last here ${day(r.last_at)}` : ''}.`}
      </p>
      {alike.map((s) => (
        <p key={s.record_id} className="text-xs text-[#1A1815] mt-1" style={serif}>
          You already have {onList(s)}. Bring them in, and you are asked if it is the same person.
        </p>
      ))}
      {(r.written || []).map((w) => (
        <p key={w} className="text-xs text-[#1A1815] mt-1" style={serif}>
          Same cell or email you already have for {w}.
        </p>
      ))}
      {already.map((m) => (
        <AlreadyHere key={m.member_id} m={m} onDone={onSettled} />
      ))}
      {/* Somebody who may already be here is settled first, so nobody is brought in twice (DR-2669). "Two different people" brings these back. */}
      {already.length === 0 && (
        <div className="mt-2 flex gap-2 flex-wrap">
          <button
            type="button"
            disabled={busy}
            className={`${BTN} bg-[#1A1815] text-white`}
            aria-label={`Bring ${name} in as a member`}
            onClick={() => onAnswer(r, 'member')}
          >
            Bring in as a member
          </button>
          {CHURCH_JOBS.map((j) => (
            <button
              key={j.key}
              type="button"
              disabled={busy}
              className={`${BTN} bg-white text-[#1A1815]`}
              aria-label={`Bring ${name} in to the ${j.name}`}
              onClick={() => onAnswer(r, 'member', j)}
            >
              Bring in to the {j.name}
            </button>
          ))}
          {!r.visitor && (
            <button
              type="button"
              disabled={busy}
              className={`${BTN} bg-white text-[#1A1815]`}
              aria-label={`${name} is a visitor`}
              onClick={() => onAnswer(r, 'visitor')}
            >
              A visitor
            </button>
          )}
        </div>
      )}
      {already.length === 0 &&
        CHURCH_JOBS.map((j) => (
          <p key={j.key} className="text-xs text-[#5A5751] mt-1" style={serif}>
            {j.name}: {j.note}
          </p>
        ))}
    </li>
  );
}

export default function WhoCame({ onAnswered = null }) {
  const [rows, setRows] = useState([]);
  const [more, setMore] = useState({ since: {}, alike: [] });
  const [here, setHere] = useState([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [hello, setHello] = useState(null); // who was just brought in: only then may the office write to them (DR-0181)
  const load = useCallback(async () => {
    const [got, known] = await Promise.all([loadNewcomers(), loadAlreadyHere()]);
    setFailed(!got);
    setHere(known);
    if (got) {
      setRows(got);
      markArrivalsSeen(SCREEN_KINDS['church-members']);
      if (got.length) {
        const [since, alike] = await Promise.all([loadSince(), loadSameNames()]);
        setMore({ since, alike });
      }
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const answer = async (r, as, job = null) => {
    setBusy(r.user_id);
    setSaid('');
    setHello(null);
    const got = await answerNewcomer(r.user_id, as);
    const given = got.ok && job ? await giveJob(job, (k) => setMemberCapability(r.instance_id, r.user_id, k, true)) : null;
    setBusy('');
    const name = r.name || 'They';
    if (!got.ok) {
      setSaid('That did not go through. Nothing changed. Try again.');
      return;
    }
    setSaid(
      given && !given.ok
        ? `${name} is in as a member, but not everything the ${job.name} needs was opened. Open People, then their Rights, and press it again.`
        : given
          ? `${name} is in the ${job.name}. Their tabs open the next time they open the app.`
          : as === 'member'
            ? `${name} is in. The church\u2019s pages open the next time they open the app.`
            : `${name} is kept as a visitor. You can still bring them in.`
    );
    if (as === 'member') setHello(r);
    await load();
    if (as === 'member' && onAnswered) onAnswered();
  };

  const waiting = rows.filter((r) => !r.visitor);
  const visitors = rows.filter((r) => r.visitor);
  const twice = here.filter((m) => !m.waiting);
  const settled = async () => {
    await load();
    if (onAnswered) onAnswered();
  };
  if (!rows.length && !failed && !said && !twice.length) return null;
  const list = (some) => (
    <ul className="mt-2 space-y-2">
      {some.map((r) => (
        <Came
          key={r.user_id}
          r={r}
          since={more.since[r.user_id]}
          alike={more.alike.filter((s) => s.user_id === r.user_id)}
          already={here.filter((m) => m.waiting && m.user_id === r.user_id)}
          onSettled={settled}
          busy={busy === r.user_id}
          onAnswer={answer}
        />
      ))}
    </ul>
  );
  return (
    <section className="bg-white border border-[#1A1815] p-4" data-who-came aria-label="Who came to the church app">
      <div className="text-sm font-semibold text-[#1A1815]" style={serif}>
        {waiting.length ? `Came to the church app, not in the church yet: ${waiting.length}` : 'Nobody new is waiting'}
      </div>
      <p className="text-xs text-[#5A5751] mt-0.5 leading-relaxed" style={serif}>
        They signed in. Nobody is in until you say so.
      </p>
      {failed && (
        <p className="text-xs mt-2 text-[#7A1F1F]" style={serif} role="alert">
          This list could not be read just now. Nothing was lost.
        </p>
      )}
      {said && (
        <p className="text-xs mt-2 text-[#1A1815]" style={serif} role="status">
          {said}
        </p>
      )}
      {hello && (
        <a
          className={`${BTN} mt-2 inline-flex items-center bg-white text-[#1A1815]`}
          href={messageLandingHere({ pathname: window.location.pathname, search: window.location.search, peerUserId: hello.user_id })}
        >
          Say hello to {hello.name || 'them'}
        </a>
      )}
      {list(waiting)}
      {twice.map((m) => (
        <AlreadyHere key={m.user_id + m.member_id} m={m} onDone={settled} />
      ))}
      {visitors.length > 0 && (
        <details className="mt-3">
          <summary className="text-xs min-h-[44px] flex items-center cursor-pointer text-[#1A1815]" style={serif}>
            Visitors: {visitors.length}
          </summary>
          {list(visitors)}
        </details>
      )}
    </section>
  );
}
