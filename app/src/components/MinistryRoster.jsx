// =============================================================================
// MinistryRoster — who is on this team, for every team (DR-1052)
// =============================================================================
// Darrell, 2026-10-15, on the Choir tab: "Media?!!!!!!!!!! Other members of the
// other teams who should have access..."
//
// The church names 23 ministries. Before 0296 exactly one of them (the choir)
// had a roster, so a Media volunteer could not be ON the media team anywhere
// in the system. This is the room for the seat 0296 created — the smallest
// surface that makes the roster real rather than a table nothing reads, which
// is the built-correct-never-connected class this house keeps paying for.
//
// THE HONESTIES THIS KEEPS, the same two ChurchMinistries states in its own
// header (DR-0061 reality-trace, DR-0076):
//   1. Every line here is a real row read through RLS. An empty roster says
//      "nobody is on this team yet" — it never implies a team exists in some
//      other place the app cannot see.
//   2. A reader who cannot see a roster is TOLD WHY in plain words (the team
//      reads its own roster; owner/admin read them all), rather than being
//      shown a blank that looks like an empty team.
//
// WHO MAY EDIT is the database's answer, not this component's: 0296's
// ministry_members_write/update/delete policies are owner/admin only, and the
// add field is hidden for everyone else purely so the UI does not offer what
// the server will refuse. A refusal is still reported if it happens.
import React, { useEffect, useState } from 'react';
import {
  listMinistryMembers, addMinistryMember, removeMinistryMember,
  myChurchRole, canEditRoster, iLead, MINISTRY_JOBS, howManyLead, jobWords, changeMinistryMember, peopleOfTheChurch, putInOrder,
} from '../lib/ministry-roster.js';
import { sentenceFor } from '../lib/church-access.js';
import { MinistryGuidelines } from './MinistryLeads.jsx';
import SlideToOrder from './ministry/SlideToOrder.jsx';

const FIELD = 'w-full p-2 border border-[#E8E4DC] text-sm bg-white focus:outline focus:outline-2 focus:outline-[#B85838]';
const BTN = 'text-xs uppercase tracking-wider px-3 py-2 min-h-[36px] focus:outline focus:outline-2 focus:outline-[#B85838]';

export function MinistryRoster({ ministry, ministryName, onChanged }) {
  const [members, setMembers] = useState(null);   // null = not read yet
  const [unread, setUnread] = useState(null);     // non-null = we could not ASK
  const [role, setRole] = useState(null);
  const [name, setName] = useState('');
  const [teamRole, setTeamRole] = useState('');
  const [job, setJob] = useState('member');
  const [people, setPeople] = useState([]);
  const [who, setWho] = useState(''); // picked from the church, so their sign-in is already known
  const [lead, setLead] = useState(false); // this one team is mine to keep (0418)
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // A read that could not be made is NOT a no (DR-1053). An empty roster and
  // an unread roster are different things, and only one of them is a sentence
  // about whether this person is on the team.
  const take = (res) => {
    setMembers(res?.ok ? res.rows : []);
    setUnread(res?.ok ? null : { unavailable: true, reason: res?.reason === 'refused' ? 'refused' : 'unreachable' });
  };
  const load = () => listMinistryMembers(ministry).then(take);
  // The page above shows who leads: it reads again the moment the team changes (DR-2590).
  const changed = () => { load(); onChanged?.(); };
  useEffect(() => {
    let alive = true;
    myChurchRole().then((r) => { if (alive) setRole(r); });
    iLead(ministry).then((yes) => { if (alive) setLead(yes); }).catch(() => {});
    listMinistryMembers(ministry).then((res) => { if (alive) take(res); });
    return () => { alive = false; };
  }, [ministry]);

  const office = canEditRoster(role);
  useEffect(() => { if (office) peopleOfTheChurch().then(setPeople).catch(() => {}); }, [office]);
  const free = people.filter((p) => !(members || []).some((m) => m.userId === p.userId));
  const mayEdit = office || lead;
  const leads = howManyLead(members);
  // The office names leaders and assistants. A leader keeps everyone else on the team.
  const mine = (m) => office || (lead && m.job === 'member');
  const change = async (m, patch) => {
    const ok = await changeMinistryMember(m.id, patch);
    setMsg(ok ? '' : 'That did not save.');
    if (ok) changed();
  };

  const add = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg('');
    const r = await addMinistryMember(ministry, { displayName: name, teamRole, ...(office && who ? { userId: who } : {}), ...(office && job !== 'member' ? { job } : {}) });
    setBusy(false);
    if (r?.saved) {
      setMsg(`Saved. ${name.trim()} is on ${ministryName}.`);
      setName(''); setTeamRole(''); setJob('member'); setWho(''); changed(); return;
    }
    // Say which refusal it was. "Couldn't save" with no reason is the thing
    // that makes a person try the same thing twice.
    setMsg(r?.skipped === 'no-name' ? 'A name is needed.'
      : r?.skipped === 'signed-out' ? 'Sign in first.'
      : r?.skipped === 'no-church' ? 'This account has no church yet.'
      : r?.skipped === 'unknown-ministry' ? 'That ministry is not in the church list.'
      : 'The database refused that (the office or this ministry’s leader may change a roster).');
  };

  const remove = async (id) => {
    setBusy(true); setMsg('');
    const r = await removeMinistryMember(id);
    setBusy(false);
    if (r?.deleted) { changed(); return; }
    setMsg('The database refused that (the office or this ministry’s leader may change a roster).');
  };

  if (members === null) {
    return <p className="text-xs text-[#5A5751]">Reading the roster…</p>;
  }

  // THE THIRD STATE. Before this, a failed read fell through to the empty
  // state below and told the person nobody they can see is on this team —
  // which reads as a verdict on their own standing.
  if (unread) {
    return (
      <div className="space-y-2 border-t border-[#E8E4DC] pt-2" role="alert">
        <p className="text-xs text-[#B85838]">
          We could not read the {ministryName} roster just now.
        </p>
        <p className="text-xs text-[#5A5751]">{sentenceFor(unread)}</p>
        <button type="button" onClick={load} className={`${BTN} text-[#1A1815] border border-[#1A1815]`}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2 border-t border-[#E8E4DC] pt-2">
      <h4 className="text-[0.625rem] uppercase tracking-wider text-[#5A6E3D]">
        On this team
      </h4>

      {members.length === 0 ? (
        <p className="text-xs text-[#5A5751]">
          {mayEdit
            ? `Nobody is on ${ministryName} yet. Add the first person below.`
            : `Nobody is listed for ${ministryName} that you can see. A team's roster is read by that team and by the directors, so if you are on it and it is empty here, ask a director to add you.`}
        </p>
      ) : (
        <>
        {mayEdit && members.length > 1 && (
          <SlideToOrder label={`The order of ${ministryName}`} rows={members.map((m) => ({ id: m.id, name: m.displayName, note: m.job === 'member' ? '' : jobWords(m.job)[1] }))}
            onOrder={async (ids) => {
              const ok = await putInOrder(ministry, ids);
              if (ok) changed();
              return ok;
            }} />
        )}
        <ul className="space-y-1">
          {members.map((m) => (
            <li key={m.id} className="flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-xs text-[#1A1815]">
                {m.displayName}
                <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] ml-2">{m.job === 'member' ? m.teamRole : [jobWords(m.job, leads)[1], m.teamRole === 'member' ? '' : m.teamRole].filter(Boolean).join(' · ')}</span>
                {!m.linked && (
                  <span className="text-[0.625rem] text-[#5A5751] ml-2" title="On the roster, no app account linked yet">
                    · no app account yet
                  </span>
                )}
              </span>
              {mine(m) && (
                <button type="button" disabled={busy} onClick={() => remove(m.id)}
                  className={`${BTN} text-[#B85838] hover:text-[#1A1815] disabled:opacity-50`}>
                  Remove
                </button>
              )}
              {office && (
                <label className="basis-full text-sm text-[#1A1815]">
                  Their job
                  <select className={`${FIELD} min-h-[44px]`} value={m.job} onChange={(e) => change(m, { job: e.target.value })}>
                    {MINISTRY_JOBS.map(([k]) => <option key={k} value={k}>{jobWords(k, leads)[1]}</option>)}
                  </select>
                </label>
              )}
              {office && !m.linked && free.length > 0 && (
                <label className="basis-full text-sm text-[#1A1815]">
                  Which sign-in is theirs?
                  <select className={`${FIELD} min-h-[44px]`} value="" onChange={(e) => e.target.value && change(m, { userId: e.target.value })}>
                    <option value="">Not connected yet</option>
                    {free.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
                  </select>
                </label>
              )}
              {mine(m) && m.job !== 'leader' && leads > 1 && (
                <label className="basis-full text-sm text-[#1A1815]">
                  Who do they serve with?
                  <select className={`${FIELD} min-h-[44px]`} value={m.servesWith || ''} onChange={(e) => change(m, { servesWith: e.target.value })}>
                    <option value="">The whole team</option>
                    {members.filter((x) => x.job === 'leader').map((x) => <option key={x.id} value={x.id}>{x.displayName}</option>)}
                  </select>
                </label>
              )}
              <span className="basis-full text-sm text-[#5A5751]">{m.duties || jobWords(m.job, leads)[2]}</span>
              {mine(m) && (
                <input className={`${FIELD} min-h-[44px]`} defaultValue={m.duties} maxLength={500} aria-label={`What ${m.displayName} is responsible for`}
                  placeholder="What they are responsible for, in your words" onBlur={(e) => { if (e.target.value.trim() !== m.duties) change(m, { duties: e.target.value }); }} />
              )}
            </li>
          ))}
        </ul>
        </>
      )}

      {mayEdit && (
        <form onSubmit={add} className="space-y-1.5 pt-1">
          {office && free.length > 0 && (
            <label className="block text-sm text-[#1A1815]">
              Already in the church app? Pick their name.
              <select className={`${FIELD} min-h-[44px]`} value={who} onChange={(e) => { setWho(e.target.value); setName(free.find((p) => p.userId === e.target.value)?.name || ''); }}>
                <option value="">Not in the list</option>
                {free.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
              </select>
            </label>
          )}
          <label className="block">
            <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] block mb-1">Add to {ministryName}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={FIELD}
              aria-label={`Name of the person to add to ${ministryName}`} placeholder="Their name" />
          </label>
          <label className="block">
            <span className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] block mb-1">What they do (optional)</span>
            <input value={teamRole} onChange={(e) => setTeamRole(e.target.value)} className={FIELD}
              aria-label={`What this person does on ${ministryName}`} placeholder="e.g. camera, driver, lead" />
          </label>
          {office && (
            <label className="block text-sm text-[#1A1815]">
              Their job
              <select className={`${FIELD} min-h-[44px]`} value={job} onChange={(e) => setJob(e.target.value)}>
                {MINISTRY_JOBS.map(([k]) => <option key={k} value={k}>{jobWords(k, leads)[1]}</option>)}
              </select>
              <span className="block text-sm text-[#5A5751]">More than one person can lead.</span>
            </label>
          )}
          <button type="submit" disabled={busy}
            className={`${BTN} bg-[#1A1815] text-white hover:bg-[#B85838] disabled:opacity-50`}>
            Add to the roster
          </button>
        </form>
      )}

      {msg && <p role="status" className="text-xs text-[#B85838]">{msg}</p>}
      <MinistryGuidelines ministry={ministry} ministryName={ministryName} mayKeep={mayEdit} />
    </div>
  );
}

export default MinistryRoster;
