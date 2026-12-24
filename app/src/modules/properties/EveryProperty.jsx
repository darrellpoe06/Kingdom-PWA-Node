// Every property: one place that belongs to no one home (DR-2310).
//
// Darrell, 2026-12-24: "Should we have a property-wide location where we can
// discuss things about whatever... there are times where I want to just do a
// blanketed whatever across all properties." And: "send every tenant this
// message... but make sure that each tenant can't talk to each other."
//
// One row of tabs, one thing under it (DR-2309). A worker has the team talk alone.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { ReadItOnceMore } from './HowWeTalk.jsx';
import * as cloud from './every-property-cloud.js';
import { withSaved } from './reminders.js';
import ManagerHomes from './ManagerHomes.jsx';
import WorkerYear from './WorkerYear.jsx';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const said = (t) => (
  <p className="text-sm text-[#1A1815] mt-2" role="status" data-testid="every-said">
    {t}
  </p>
);
const smsTo = (phone, body) => `sms:${String(phone).replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(body)}`;

/** Which homes: all of them, unless one is left out. */
function Homes({ homes, out, setOut, label }) {
  const inIt = homes.length - homes.filter((h) => out.has(h.id)).length;
  return (
    <details className="my-2 border border-[#E8E4DC] px-2" data-testid="every-homes">
      <summary className="min-h-[44px] flex items-center cursor-pointer text-sm text-[#1A1815]">
        {inIt === homes.length ? `All ${plural(homes.length, label)}` : `${inIt} of ${plural(homes.length, label)}`}. Leave one out
      </summary>
      {homes.map((h) => (
        <label key={h.id} className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
          <input
            type="checkbox"
            className="w-5 h-5"
            checked={!out.has(h.id)}
            data-testid={`every-home-${h.id}`}
            onChange={() =>
              setOut((s) => {
                const n = new Set(s);
                if (n.has(h.id)) n.delete(h.id);
                else n.add(h.id);
                return n;
              })
            }
          />
          <span>
            {h.home}
            {h.who ? ` · ${h.who}` : ''}
            {h.signedIn === false ? ' · has not signed in' : ''}
          </span>
        </label>
      ))}
    </details>
  );
}

function Tell({ instanceId, ops, onTold }) {
  const [homes, setHomes] = useState(null);
  const [why, setWhy] = useState('');
  const [out, setOut] = useState(() => new Set());
  const [to, setTo] = useState({ tenants: true, managers: false, workers: false });
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(null); // what went out, for the ones a text still has to reach
  useEffect(() => {
    let on = true;
    ops.homesICanTell(instanceId).then((r) => {
      if (!on) return;
      if (r.ok) setHomes((r.data || []).map((h) => ({ id: h.tenancy_id, home: h.home, who: h.who, signedIn: h.signed_in, phone: h.phone })));
      else {
        setHomes([]);
        setWhy(r.reason);
      }
    });
    return () => {
      on = false;
    };
  }, [instanceId, ops]);
  if (!homes) return <p className={SMALL}>Reading who lives where&hellip;</p>;
  const chosen = homes.filter((h) => !out.has(h.id));
  const team = to.managers || to.workers;
  const who = [to.tenants && chosen.length && plural(chosen.length, 'home'), to.workers ? 'everyone who works with us' : to.managers && 'the managers']
    .filter(Boolean)
    .join(' and ');
  const send = async () => {
    setBusy(true);
    setNote('');
    const lines = [];
    let failed = false;
    if (to.tenants && chosen.length) {
      const r = await ops.tellEveryone(
        instanceId,
        body,
        chosen.map((h) => h.id)
      );
      if (r.ok) lines.push(`Sent to ${r.data} of ${plural(chosen.length, 'home')}. Each has its own copy.`);
      else {
        failed = true;
        lines.push(`The tenants were not told: ${r.reason}.`);
      }
      if (r.ok) setSent({ body, homes: chosen.filter((h) => !h.signedIn) });
    }
    if (team) {
      const r = await ops.tellTheTeam(instanceId, body, to.workers ? 'team' : 'managers');
      if (r.ok) lines.push('The team has it.');
      else {
        failed = true;
        lines.push(`The team was not told: ${r.reason}.`);
      }
    }
    setBusy(false);
    setNote(lines.join(' '));
    if (!failed) {
      setBody('');
      onTold?.();
    }
  };
  return (
    <section className={CARD} data-testid="every-tell">
      <h3 className={H}>Tell everyone</h3>
      {why && <p className="text-sm text-[#8C2F2F]">The homes could not be read: {why}.</p>}
      <div role="group" aria-label="Who to tell" className="flex flex-wrap gap-x-4">
        {[
          ['tenants', `Tenants (${plural(homes.length, 'home')})`],
          ['managers', 'Managers'],
          ['workers', '1099 workers'],
        ].map(([k, words]) => (
          <label key={k} className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
            <input
              type="checkbox"
              className="w-5 h-5"
              checked={k === 'managers' ? to.managers || to.workers : to[k]}
              disabled={k === 'managers' && to.workers}
              data-testid={`every-to-${k}`}
              onChange={() => setTo((t) => ({ ...t, [k]: !t[k] }))}
            />
            <span>{words}</span>
          </label>
        ))}
      </div>
      {to.tenants && homes.length > 0 && <Homes homes={homes} out={out} setOut={setOut} label="home" />}
      <ReadItOnceMore body={body} />
      <textarea
        className={FIELD}
        rows={5}
        maxLength={4000}
        value={body}
        placeholder="Write it once"
        aria-label="The message"
        data-testid="every-body"
        onChange={(e) => {
          setBody(e.target.value);
          setNote('');
          setSent(null);
        }}
      />
      {to.tenants && (
        <p className={`${SMALL} my-2`}>
          It goes into each home&rsquo;s own Messages. Everyone in that home sees it and can answer. No home sees another, or that others were told.
        </p>
      )}
      <button type="button" className={`${MAIN} mt-1`} disabled={busy || !body.trim() || !who} data-testid="every-send" onClick={send}>
        {busy ? 'Sending…' : who ? `Send to ${who}` : 'Choose who to tell'}
      </button>
      {note && said(note)}
      {sent && sent.homes.length > 0 && (
        <div className="mt-3" data-testid="every-text-them">
          <p className={SMALL}>These have not signed in, so they will not see it in the app yet. Text each one; a group text would show them each other.</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {sent.homes.map((h) =>
              h.phone ? (
                <a key={h.id} className={`${PLAIN} inline-flex items-center`} href={smsTo(h.phone, sent.body)}>
                  Text {h.who || h.home}
                </a>
              ) : (
                <span key={h.id} className={`${SMALL} self-center`}>
                  {h.who || h.home}: no phone number yet
                </span>
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Team({ instanceId, ops, me, worker }) {
  const [rows, setRows] = useState(null);
  const [why, setWhy] = useState('');
  const [body, setBody] = useState('');
  const [all, setAll] = useState(false);
  const [note, setNote] = useState('');
  const load = useCallback(
    () =>
      ops.loadTeamTalk(instanceId).then((r) => {
        if (r.ok) {
          setRows(r.data || []);
          setWhy('');
        } else {
          setRows([]);
          setWhy(r.reason);
        }
      }),
    [instanceId, ops]
  );
  useEffect(() => {
    load();
  }, [load]);
  const send = async () => {
    const r = await ops.tellTheTeam(instanceId, body, all ? 'team' : 'managers');
    if (!r.ok) {
      setNote(`Not sent: ${r.reason}.`);
      return;
    }
    setBody('');
    setNote('Sent.');
    load();
  };
  return (
    <section className={CARD} data-testid="every-team">
      <h3 className={H}>Team talk</h3>
      <p className={`${SMALL} mb-2`}>About anything, tied to no one home. Tenants never see it.</p>
      <ReadItOnceMore body={body} />
      <textarea
        className={FIELD}
        rows={3}
        maxLength={4000}
        value={body}
        aria-label="To the team"
        placeholder={worker ? 'What you saw, what you need, or a question' : 'Say it to the team'}
        data-testid="team-body"
        onChange={(e) => {
          setBody(e.target.value);
          setNote('');
        }}
      />
      <label className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
        <input type="checkbox" className="w-5 h-5" checked={all} data-testid="team-all" onChange={() => setAll(!all)} />
        <span>{worker ? 'Let the other workers see it too' : 'Let the 1099 workers see it too'}</span>
      </label>
      <button type="button" className={MAIN} disabled={!body.trim()} data-testid="team-send" onClick={send}>
        {all ? 'Send to the whole team' : worker ? 'Send to the owners and managers' : 'Send to the managers'}
      </button>
      {note && said(note)}
      {why && <p className="text-sm text-[#8C2F2F] mt-2">Team talk could not be read: {why}.</p>}
      {!rows ? (
        <p className={`${SMALL} mt-3`}>Reading&hellip;</p>
      ) : !rows.length && !why ? (
        <p className={`${SMALL} mt-3`}>Nothing yet.</p>
      ) : (
        <ul className="mt-3">
          {rows.map((m) => (
            <li key={m.id} className="border-t border-[#E8E4DC] py-2">
              <p className="text-[0.75rem] text-[#5A5751]">
                {m.sender_user_id === me ? 'You' : m.sender_name || (m.from_role === 'landlord' ? 'Owner' : m.from_role)} ·{' '}
                {new Date(m.sent_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} ·{' '}
                {m.audience === 'team' ? 'whole team' : 'owners and managers'}
              </p>
              <p className="text-sm text-[#1A1815] whitespace-pre-line break-words">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** One job, or one note, written on each home chosen, each its own record. */
function OnEach({ what, homes, onEach, owner }) {
  const job = what === 'job';
  const [out, setOut] = useState(() => new Set());
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('normal');
  const [familyOnly, setFamilyOnly] = useState(false);
  const [at, setAt] = useState(null);
  const [note, setNote] = useState('');
  const chosen = homes.filter((h) => !out.has(h.id));
  const ready = job ? title.trim() : body.trim();
  const go = async () => {
    setNote('');
    const missed = [];
    let reason = '';
    for (let i = 0; i < chosen.length; i += 1) {
      setAt(i + 1);
      const r = await onEach(chosen[i].id, job ? { title: title.trim(), detail: body.trim(), priority } : { body: body.trim(), familyOnly });
      if (!r?.ok) {
        missed.push(chosen[i]);
        reason = r?.reason || 'the server could not be reached';
      }
    }
    setAt(null);
    const done = chosen.length - missed.length;
    if (missed.length) {
      // Only the ones that did not land stay chosen, so pressing again repeats nothing.
      setOut(new Set(homes.filter((h) => !missed.includes(h)).map((h) => h.id)));
      setNote(`${done} of ${chosen.length} done. Not on ${missed.map((h) => h.home).join(', ')}: ${reason}. Press it again for those.`);
      return;
    }
    setTitle('');
    setBody('');
    setOut(new Set());
    setNote(job ? `A job is on ${plural(done, 'home')}. Each one is on the Work board.` : `The note is on ${plural(done, 'home')}.`);
  };
  return (
    <section className={CARD} data-testid={`every-${what}`}>
      <h3 className={H}>{job ? 'A job on every home' : 'A note on every home'}</h3>
      <Homes homes={homes} out={out} setOut={setOut} label="home" />
      {job && (
        <input
          className={`${FIELD} mb-2`}
          maxLength={160}
          value={title}
          aria-label="The job"
          placeholder="Change the furnace filter"
          data-testid="every-title"
          onChange={(e) => {
            setTitle(e.target.value);
            setNote('');
          }}
        />
      )}
      <textarea
        className={FIELD}
        rows={3}
        maxLength={4000}
        value={body}
        aria-label={job ? 'What to do' : 'The note'}
        placeholder={job ? 'What to do, and what to bring' : 'What should be on each home’s record'}
        data-testid="every-detail"
        onChange={(e) => {
          setBody(e.target.value);
          setNote('');
        }}
      />
      {job && (
        <label className={`block ${SMALL} mt-2`}>
          How soon
          <select className={FIELD} value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="low">When we get to it</option>
            <option value="normal">Normal</option>
            <option value="high">Soon</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
      )}
      {job ? (
        <p className={`${SMALL} my-2`}>Each home gets its own job, so each can be sent, done and paid by itself. A tenant sees the one on their home.</p>
      ) : (
        owner && (
          <label className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
            <input type="checkbox" className="w-5 h-5" checked={familyOnly} onChange={() => setFamilyOnly(!familyOnly)} />
            <span>Only the family sees it</span>
          </label>
        )
      )}
      <button type="button" className={`${MAIN} mt-1`} disabled={!ready || !chosen.length || at !== null} data-testid="every-go" onClick={go}>
        {at !== null ? `${at} of ${chosen.length}…` : `Put it on ${plural(chosen.length, 'home')}`}
      </button>
      {note && said(note)}
    </section>
  );
}

function OneReminder({ rule, instanceId, ops, owner, onSaved }) {
  const [r, setR] = useState(rule);
  const [due, setDue] = useState(null);
  const [note, setNote] = useState('');
  const changed = r.days !== rule.days || r.words.trim() !== rule.words;
  const look = async (days = r.days) => {
    const a = await ops.remindersDue(instanceId, r.kind, days);
    setDue(a.ok ? { rows: a.data || [] } : { why: a.reason });
  };
  useEffect(() => {
    look();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on opening
  const save = async (on) => {
    const next = { ...r, on, words: r.words.trim() };
    const a = await ops.saveReminder(instanceId, next);
    if (!a.ok) {
      setNote(`Not saved: ${a.reason}.`);
      return;
    }
    setR(next);
    setNote(on ? 'On.' : 'Off. Nothing will be sent.');
    onSaved?.(next);
    look(next.days);
  };
  return (
    <li className="border-t border-[#E8E4DC] py-3" data-testid={`reminder-${r.kind}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 min-w-[10rem] text-sm text-[#1A1815]">
          <strong>{r.label}</strong>
          <span className={`block ${SMALL}`}>{r.when(r.days)}</span>
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={r.on}
          aria-label={r.label}
          className={`${r.on ? MAIN : PLAIN} focus:outline focus:outline-2`}
          disabled={!owner || !r.words.trim()}
          data-testid={`reminder-switch-${r.kind}`}
          onClick={() => save(!r.on)}
        >
          {r.on ? 'On' : 'Off'}
        </button>
      </div>
      <p className={`${SMALL} mt-1`} data-testid={`reminder-due-${r.kind}`}>
        {!due
          ? 'Looking…'
          : due.why
            ? `Could not look: ${due.why}.`
            : !due.rows.length
              ? 'Today it would reach nobody.'
              : `Today it ${r.on ? 'reaches' : 'would reach'}: ${due.rows.map((x) => (r.to === 'us' ? `${x.home} (${x.detail})` : `${x.home}${x.who ? `, ${x.who}` : ''}`)).join('; ')}.`}
      </p>
      <details>
        <summary className="min-h-[44px] flex items-center cursor-pointer text-[0.8125rem] text-[#5A5751] underline">What it says, and when</summary>
        <label className={`block ${SMALL}`}>
          Days
          <input
            type="number"
            min={0}
            max={120}
            className={FIELD}
            value={r.days}
            disabled={!owner}
            data-testid={`reminder-days-${r.kind}`}
            onChange={(e) => setR({ ...r, days: Math.max(0, Math.min(120, Math.round(Number(e.target.value) || 0))) })}
          />
        </label>
        <label className={`block ${SMALL} mt-2`}>
          The words. {'{name}'}, {'{home}'} and {'{about}'} are filled in.
          <textarea
            className={FIELD}
            rows={4}
            maxLength={1500}
            value={r.words}
            disabled={!owner}
            data-testid={`reminder-words-${r.kind}`}
            onChange={(e) => setR({ ...r, words: e.target.value })}
          />
        </label>
        {owner && changed && (
          <button type="button" className={`${MAIN} mt-2`} disabled={!r.words.trim()} onClick={() => save(r.on)}>
            Save the words and days
          </button>
        )}
      </details>
      {note && said(note)}
    </li>
  );
}

function Automatic({ instanceId, ops, owner }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    let on = true;
    ops.loadReminders(instanceId).then((r) => {
      if (on) setState(r);
    });
    return () => {
      on = false;
    };
  }, [instanceId, ops]);
  const rules = useMemo(() => (state?.ok ? withSaved(state.rules) : []), [state]);
  if (!state) return <p className={SMALL}>Reading&hellip;</p>;
  if (!state.ok)
    return (
      <section className={CARD}>
        <p className="text-sm text-[#8C2F2F]">This could not be read: {state.reason}.</p>
      </section>
    );
  const part = (to, title, line) => (
    <>
      <h3 className={`${H} mt-4`}>{title}</h3>
      <p className={SMALL}>{line}</p>
      <ul>
        {rules
          .filter((r) => r.to === to)
          .map((r) => (
            <OneReminder key={r.kind} rule={r} instanceId={instanceId} ops={ops} owner={owner} />
          ))}
      </ul>
    </>
  );
  return (
    <section className={CARD} data-testid="every-automatic">
      <p className="text-sm text-[#1A1815]">
        The app watches for these every day and sends them by itself, between 9 and 6, once each. Look at who each one would reach today before you turn it on.
        {owner ? '' : ' An owner turns them on and off.'}
      </p>
      {part('tenants', 'To the tenant', 'In that home’s own Messages, where they can answer.')}
      {part('us', 'To us', 'In Team talk, for the owners and managers.')}
      {state.log.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-[44px] flex items-center cursor-pointer text-sm text-[#1A1815]">What was sent lately</summary>
          <ul>
            {state.log.map((l, i) => (
              <li key={i} className={SMALL}>
                {new Date(l.sent_at).toLocaleDateString()} · {rules.find((r) => r.kind === l.kind)?.label || l.kind} · {l.home}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

export default function EveryProperty({
  instanceId,
  role,
  me = null,
  homes = [],
  onJob,
  onNote,
  onPapers = null,
  invites = [],
  records = null,
  ops = cloud,
  homesOps = undefined,
  payOps = undefined,
}) {
  const worker = role === 'field_worker';
  const [tab, setTab] = useState(worker ? 'team' : 'tell');
  if (!instanceId)
    return (
      <section className={CARD}>
        <p className={SMALL}>Your properties have not loaded yet.</p>
      </section>
    );
  const tabs = worker
    ? [['team', 'Team talk']]
    : [
        ['tell', 'Tell everyone'],
        ['team', 'Team talk'],
        ['job', 'A job on every home'],
        ['note', 'A note on every home'],
        ['auto', 'Automatic'],
        ...(role === 'owner' ? [['managers', 'Managers’ homes']] : []),
        ...(role === 'owner' ? [['pay', 'Worker pay and taxes']] : []),
        ...(records ? [['records', 'Bring in records']] : []),
      ];
  return (
    <div data-testid="every-property">
      <div className="flex flex-wrap gap-1 mb-3" role="tablist" aria-label="Every property">
        {tabs.map(([id, words]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${tab === id ? MAIN : PLAIN} focus:outline focus:outline-2`}
            data-testid={`every-tab-${id}`}
            onClick={() => setTab(id)}
          >
            {words}
          </button>
        ))}
        {!worker && onPapers && (
          <button type="button" className={PLAIN} onClick={onPapers}>
            A paper for every tenant
          </button>
        )}
      </div>
      {tab === 'tell' && <Tell instanceId={instanceId} ops={ops} />}
      {tab === 'team' && <Team instanceId={instanceId} ops={ops} me={me} worker={worker} />}
      {tab === 'job' && <OnEach key="job" what="job" homes={homes} onEach={onJob} owner={role === 'owner'} />}
      {tab === 'note' && <OnEach key="note" what="note" homes={homes} onEach={onNote} owner={role === 'owner'} />}
      {tab === 'records' && records}
      {tab === 'pay' && <WorkerYear instanceId={instanceId} invites={invites} {...(payOps ? { ops: payOps } : {})} />}
      {tab === 'managers' && <ManagerHomes instanceId={instanceId} invites={invites} {...(homesOps ? { ops: homesOps } : {})} />}
      {tab === 'auto' && <Automatic instanceId={instanceId} ops={ops} owner={role === 'owner'} />}
    </div>
  );
}
