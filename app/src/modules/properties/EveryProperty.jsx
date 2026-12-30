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
import * as messages from './every-property-cloud.js';
import * as inbox from './inbox-cloud.js';
import Inbox from './Inbox.jsx';
import Texts from './Texts.jsx';
import WhoIsIn from './WhoIsIn.jsx';
import TextToo, { NO_TEXT } from './TextToo.jsx';
import { withSaved } from './reminders.js';
import PickWho, { theChosen, theLeftOut } from './PickWho.jsx';
import { STARTERS, fillIn, hasBlank, quickPicks, howTheyHear, needsAText } from './say-it-to.js';
import ManagerHomes from './ManagerHomes.jsx';
import WorkerYear from './WorkerYear.jsx';
import WhoWillSee, { TextThem } from './WhoWillSee.jsx';
import MessageWords from '../../components/MessageWords.jsx';
import { PutOutLog } from './OwnerDeletes.jsx';

const cloud = { ...messages, ...inbox };
const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const said = (t) => (
  <p className="text-sm text-[#1A1815] mt-2" role="status" data-testid="every-said">
    {t}
  </p>
);

/** The team as people to pick, read once when picking is on the screen. */
function useTeam(instanceId, ops, on) {
  const [team, setTeam] = useState([]);
  useEffect(() => {
    let here = true;
    if (on) ops.teamICanTell?.(instanceId).then((r) => here && r?.ok && setTeam(r.data || []));
    return () => {
      here = false;
    };
  }, [instanceId, ops, on]);
  return useMemo(() => team.map((t) => ({ id: t.person, label: t.name, about: `${t.seat === 'worker' ? '1099 worker' : t.seat}${t.in_app === false ? ', not in the app yet' : ''}`, seat: t.seat, phone: t.phone, out: t.in_app === false })), [team]);
}

function Tell({ instanceId, ops, onTold, me = null }) {
  const [homes, setHomes] = useState(null);
  const [why, setWhy] = useState('');
  const [picked, setPicked] = useState(null); // null is everyone
  const [mates, setMates] = useState(null);
  const [whys, setWhys] = useState([]);
  const [to, setTo] = useState({ tenants: true, managers: false, workers: false });
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [texting, setTexting] = useState(NO_TEXT);
  const [round, setRound] = useState(null);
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
    ops.homesToPick?.(instanceId).then((r) => on && r?.ok && setWhys(r.data || []));
    return () => {
      on = false;
    };
  }, [instanceId, ops]);
  const team = to.managers || to.workers;
  const everyMate = useTeam(instanceId, ops, team || !!ops.startTexting);
  const managers = everyMate.filter((m) => m.seat === 'manager' && !m.out && m.id !== me);
  const crew = everyMate.filter((m) => (m.seat === 'manager' && to.managers) || (m.seat === 'worker' && to.workers));
  if (!homes) return <p className={SMALL}>Reading who lives where&hellip;</p>;
  const people = homes.map((h) => ({ ...h, label: h.who || h.home, about: [h.who && h.home, howTheyHear(h, whys)].filter(Boolean).join(' · ') }));
  const quick = quickPicks(whys, homes);
  const chosen = theChosen(homes, picked);
  const mine = theChosen(crew, mates);
  const names = (list, word, many) => (list.length <= 3 ? list.join(', ') : plural(list.length, word, many));
  const who = [
    to.tenants &&
      chosen.length &&
      (picked === null
        ? plural(chosen.length, 'home')
        : names(
            chosen.map((h) => h.who || h.home),
            'home'
          )),
    team &&
      (mates === null && to.managers && to.workers
        ? 'everyone who works with us'
        : mates === null && to.managers
          ? 'the managers'
          : mine.length &&
            names(
              mine.map((m) => m.label),
              'person on the team',
              'people on the team'
            )),
  ]
    .filter(Boolean)
    .join(' and ');
  const send = async () => {
    setBusy(true);
    setNote('');
    const lines = [];
    const texts = [];
    let failed = false;
    if (to.tenants && chosen.length) {
      const r = await ops.tellEveryone(
        instanceId,
        body,
        chosen.map((h) => h.id)
      );
      const ringing = chosen.filter((h) => howTheyHear(h, whys) === 'phone will ring').length;
      if (r.ok) lines.push(`Sent to ${r.data} of ${plural(chosen.length, 'home')}. Each has its own copy.${ringing ? ` ${ringing} of ${chosen.length} will hear a phone ring.` : ''}`);
      else {
        failed = true;
        lines.push(`The tenants were not told: ${r.reason}.`);
      }
      if (r.ok) texts.push(...chosen.filter((h) => needsAText(h, whys)).map((h) => ({ id: h.id, label: h.who || h.home, phone: h.phone, body: fillIn(body, h) })));
    }
    const byName = mates !== null || !to.managers; // the workers alone go by name: Team talk itself is for the managers too
    if (team && (byName ? mine.length : true)) {
      const r =
        !byName
          ? await ops.tellTheTeam(instanceId, body, to.workers ? 'team' : 'managers')
          : await ops.tellPeople(
              instanceId,
              body,
              mine.map((m) => m.id)
            );
      if (r.ok) texts.push(...mine.filter((m) => m.out).map((m) => ({ id: m.id, label: m.label, phone: m.phone, body })));
      if (r.ok) lines.push(!byName ? 'The team has it.' : `${mine.map((m) => m.label).join(', ')} ${mine.length === 1 ? 'has' : 'have'} it.`);
      else {
        failed = true;
        lines.push(`The team was not told: ${r.reason}.`);
      }
    }
    // The texts are a list that says who sent each one and when. A database without it yet gives the plain buttons.
    const reached = [...(to.tenants ? chosen.map((h) => ({ id: h.id, home: true })) : []), ...(team ? mine.map((m) => ({ id: m.id })) : [])].filter((p) => p.id !== texting.by);
    const missedIds = new Set(texts.map((t) => t.id));
    const toText = texting.to === 'none' ? [] : texting.to === 'all' ? reached : reached.filter((p) => missedIds.has(p.id));
    let plain = texts;
    if (ops.startTexting && !failed) {
      plain = [];
      if (toText.length) {
        const ids = (home) => toText.filter((p) => !!p.home === home).map((p) => p.id);
        const r = await ops.startTexting(instanceId, body, ids(true), ids(false), texting.by);
        if (r.ok) {
          setRound(r.data);
          const by = managers.find((m) => m.id === texting.by);
          if (by) {
            await ops.tellPeople(instanceId, `Please text ${plural(toText.length, 'person', 'people')} for us: “${body.trim()}” They are ready for you in Every property, Inbox, Texts.`.slice(0, 4000), [by.id]);
            lines.push(`${by.label} has the texts to send.`);
          } else if (texting.tell) {
            await ops.tellTheTeam(instanceId, `We are texting ${plural(toText.length, 'person', 'people')}: “${body.trim()}”`.slice(0, 4000), 'managers');
            lines.push('The managers know.');
          }
        } else {
          plain = texting.to === 'none' ? [] : texts;
          lines.push(`The list of texts was not made: ${r.reason}.`);
        }
      }
    }
    setBusy(false);
    setSent(plain);
    setNote(lines.join(' '));
    if (!failed) {
      setBody('');
      onTold?.();
    }
  };
  // A word about money starts with the ones it is about, never with everyone.
  const start = (s1) => {
    setBody(s1.words);
    setNote('');
    setSent(null);
    if (s1.why) {
      setTo({ tenants: true, managers: false, workers: false });
      setPicked(new Set(quick.find((q) => q.key === s1.why)?.ids || []));
    }
  };
  const blank = hasBlank(body);
  return (
    <section className={CARD} data-testid="every-tell">
      <h3 className={H}>Tell everyone, or only some</h3>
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
              checked={to[k]}
              data-testid={`every-to-${k}`}
              onChange={() => setTo((t) => ({ ...t, [k]: !t[k] }))}
            />
            <span>{words}</span>
          </label>
        ))}
      </div>
      {to.tenants && <PickWho id="homes" all="Every tenant" people={people} picked={picked} setPicked={setPicked} quick={quick} disabled={busy} />}
      {team && <PickWho id="team" all={to.workers && to.managers ? 'The whole team' : to.workers ? 'Every worker' : 'Every manager'} people={crew} picked={mates} setPicked={setMates} disabled={busy} />}
      <p className={`${SMALL} mt-2`} id="start-with">
        Words to start from
      </p>
      <div className="flex flex-wrap gap-1 mb-2" role="group" aria-labelledby="start-with">
        {STARTERS.map((x) => (
          <button key={x.key} type="button" className={PLAIN} disabled={busy} data-testid={`start-${x.key}`} onClick={() => start(x)}>
            {x.label}
          </button>
        ))}
      </div>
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
          setRound(null);
        }}
      />
      <WhoWillSee
        tenants={to.tenants ? chosen.map((h) => ({ ...h, label: h.who || h.home, needsText: needsAText(h, whys) })) : []}
        team={team ? mine : []}
        talk={team && mates === null && to.managers}
      />
      {to.tenants && chosen.length > 0 && /\{(name|home)\}/.test(body) && (
        <p className="text-sm text-[#1A1815] border-l-2 border-[#2F5D50] pl-2 my-2" data-testid="every-look">
          {chosen[0].who || chosen[0].home} will read: {fillIn(body, chosen[0])}
        </p>
      )}
      {ops.startTexting && who && (
        <TextToo
          choice={texting}
          setChoice={setTexting}
          managers={managers}
          missed={(to.tenants ? chosen.filter((h) => needsAText(h, whys)).length : 0) + (team ? mine.filter((m) => m.out).length : 0)}
        />
      )}
      <button type="button" className={`${MAIN} mt-1`} disabled={busy || !body.trim() || !who || blank} data-testid="every-send" onClick={send}>
        {busy ? 'Sending…' : !who ? 'Choose who to tell' : blank ? 'Fill in the ____ first' : `Send to ${who}`}
      </button>
      {note && said(note)}
      <TextThem people={sent} />
      {round && <Texts key={round} instanceId={instanceId} ops={ops} round={round} title="This message" />}
    </section>
  );
}

function Team({ instanceId, ops, me, worker }) {
  const [rows, setRows] = useState(null);
  const [why, setWhy] = useState('');
  const [body, setBody] = useState('');
  const [all, setAll] = useState(false);
  const [mates, setMates] = useState(null);
  const [texts, setTexts] = useState([]);
  const crew = useTeam(instanceId, ops, true);
  const mine = theChosen(crew, mates);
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
    const r =
      mates === null
        ? await ops.tellTheTeam(instanceId, body, all ? 'team' : 'managers')
        : await ops.tellPeople(
            instanceId,
            body,
            mine.map((m) => m.id)
          );
    if (!r.ok) {
      setNote(`Not sent: ${r.reason}.`);
      return;
    }
    const heard = mates === null ? crew.filter((m) => all || m.seat !== 'worker') : mine;
    setTexts(heard.filter((m) => m.out).map((m) => ({ id: m.id, label: m.label, phone: m.phone, body })));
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
      <PickWho id="talk" all={worker ? 'Owners and managers' : 'The team'} people={crew} picked={mates} setPicked={setMates} />
      {mates === null ? (
        <label className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
          <input type="checkbox" className="w-5 h-5" checked={all} data-testid="team-all" onChange={() => setAll(!all)} />
          <span>{worker ? 'Let the other workers see it too' : 'Let the 1099 workers see it too'}</span>
        </label>
      ) : (
        <p className={`${SMALL} my-2`}>Only the ones you pick read it, and the owners.</p>
      )}
      <button type="button" className={MAIN} disabled={!body.trim() || (mates !== null && !mine.length)} data-testid="team-send" onClick={send}>
        {mates !== null ? (mine.length ? `Send to ${mine.map((m) => m.label).join(', ')}` : 'Choose who to tell') : all ? 'Send to the whole team' : worker ? 'Send to the owners and managers' : 'Send to the managers'}
      </button>
      {note && said(note)}
      <TextThem people={texts} />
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
                {m.audience === 'some' ? `to ${m.to_names}` : m.audience === 'team' ? 'whole team' : 'owners and managers'}
              </p>
              <p className="text-sm text-[#1A1815] whitespace-pre-line break-words"><MessageWords text={m.body} /></p>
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
  const [picked, setPicked] = useState(null); // null is every home
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('normal');
  const [familyOnly, setFamilyOnly] = useState(false);
  const [at, setAt] = useState(null);
  const [note, setNote] = useState('');
  const chosen = theChosen(homes, picked);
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
      setPicked(new Set(missed.map((h) => h.id)));
      setNote(`${done} of ${chosen.length} done. Not on ${missed.map((h) => h.home).join(', ')}: ${reason}. Press it again for those.`);
      return;
    }
    setTitle('');
    setBody('');
    setPicked(null);
    setNote(job ? `A job is on ${plural(done, 'home')}. Each one is on the Work board.` : `The note is on ${plural(done, 'home')}.`);
  };
  return (
    <section className={CARD} data-testid={`every-${what}`}>
      <h3 className={H}>{job ? 'A job on every home, or only some' : 'A note on every home, or only some'}</h3>
      <PickWho id="each" all="Every home" people={homes.map((h) => ({ id: h.id, label: h.home }))} picked={picked} setPicked={setPicked} disabled={at !== null} />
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
        {at !== null ? `${at} of ${chosen.length}…` : !chosen.length ? 'Choose the homes' : `Put it on ${plural(chosen.length, 'home')}`}
      </button>
      {note && said(note)}
    </section>
  );
}

function OneReminder({ rule, instanceId, ops, owner, homes = [], onSaved }) {
  const [r, setR] = useState(rule);
  const [due, setDue] = useState(null);
  const [note, setNote] = useState('');
  const changed = r.days !== rule.days || r.words.trim() !== rule.words || [...r.leaveOut].sort().join() !== [...rule.leaveOut].sort().join();
  const told = r.leaveOut.length ? new Set(homes.filter((h) => !r.leaveOut.includes(h.id)).map((h) => h.id)) : null;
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
        <summary className="min-h-[44px] flex items-center cursor-pointer text-[0.8125rem] text-[#5A5751] underline">What it says, when, and who is told</summary>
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
        {r.to === 'tenants' && homes.length > 0 && (
          <>
            <PickWho
              id={`auto-${r.kind}`}
              all="Every tenant"
              people={homes}
              picked={told}
              disabled={!owner}
              setPicked={(p) => setR({ ...r, leaveOut: p === null ? [] : theLeftOut(homes, p) })}
            />
            {told && <p className={SMALL}>The ones not checked are left out. A new tenant is told until you uncheck them.</p>}
          </>
        )}
        {owner && changed && (
          <button type="button" className={`${MAIN} mt-2`} disabled={!r.words.trim()} onClick={() => save(r.on)}>
            Save this
          </button>
        )}
      </details>
      {note && said(note)}
    </li>
  );
}

function Automatic({ instanceId, ops, owner }) {
  const [state, setState] = useState(null);
  const [homes, setHomes] = useState([]);
  useEffect(() => {
    let on = true;
    ops
      .homesICanTell(instanceId)
      .then((r) => on && r.ok && setHomes((r.data || []).map((h) => ({ id: h.tenancy_id, label: h.who || h.home, about: h.who ? h.home : '' }))));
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
            <OneReminder key={r.kind} rule={r} instanceId={instanceId} ops={ops} owner={owner} homes={homes} />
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
  goneOps = undefined,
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
        ['tell', 'Tell everyone or some'],
        ['in', 'Tenants in the app'],
        ['inbox', 'Inbox and sent'],
        ['team', 'Team talk'],
        ['job', 'A job on homes'],
        ['note', 'A note on homes'],
        ['auto', 'Automatic'],
        ...(role === 'owner' ? [['managers', 'Managers’ homes']] : []),
        ...(role === 'owner' ? [['pay', 'Worker pay and taxes']] : []),
        ...(records ? [['records', 'Bring in records']] : []),
        ...(role === 'owner' ? [['gone', 'Put out and deleted']] : []),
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
            A paper for tenants
          </button>
        )}
      </div>
      {tab === 'tell' && <Tell instanceId={instanceId} ops={ops} me={me} />}
      {tab === 'in' && <WhoIsIn instanceId={instanceId} owner={role === 'owner'} />}
      {tab === 'inbox' && <Inbox instanceId={instanceId} ops={ops} me={me} owner={role === 'owner'} />}
      {tab === 'team' && <Team instanceId={instanceId} ops={ops} me={me} worker={worker} />}
      {tab === 'job' && <OnEach key="job" what="job" homes={homes} onEach={onJob} owner={role === 'owner'} />}
      {tab === 'note' && <OnEach key="note" what="note" homes={homes} onEach={onNote} owner={role === 'owner'} />}
      {tab === 'records' && records}
      {tab === 'gone' && role === 'owner' && <PutOutLog instanceId={instanceId} {...(goneOps ? { ops: goneOps } : {})} />}
      {tab === 'pay' && <WorkerYear instanceId={instanceId} invites={invites} {...(payOps ? { ops: payOps } : {})} />}
      {tab === 'managers' && <ManagerHomes instanceId={instanceId} invites={invites} {...(homesOps ? { ops: homesOps } : {})} />}
      {tab === 'auto' && <Automatic instanceId={instanceId} ops={ops} owner={role === 'owner'} />}
    </div>
  );
}
