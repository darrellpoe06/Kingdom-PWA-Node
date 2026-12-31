// A ministry's own space (DR-2607). Darrell 2026-12-31: "just create the spaces and make sure that we have the ability to do it."
// Everything one team needs, in the order it is needed: who they are, when they serve, what they write to one another, how they do it.
import React, { useCallback, useEffect, useState } from 'react';
import { ProfileAvatar } from '../ProfileCard.jsx';
import { loadSpace, sayToTeam, takeNoteBack } from '../../lib/ministry-join.js';
import { MinistryGuidelines } from '../MinistryLeads.jsx';
import ServingBoard from './ServingBoard.jsx';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const BTN = `text-sm px-4 min-h-[44px] border ${RING}`;
const when = (d) => new Date(d).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function TeamNotes({ id, name, title }) {
  const [space, setSpace] = useState(undefined);
  const [words, setWords] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const read = useCallback(() => loadSpace(id).then((s) => setSpace(s)), [id]);
  useEffect(() => {
    read();
    const back = () => document.visibilityState === 'visible' && read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [read]);
  if (!space) return null;
  const how = space.runs ? (
    <MinistryGuidelines ministry={id} ministryName={title || name} mayKeep />
  ) : space.guidelines ? (
    <div className="space-y-1">
      <h3 className="text-base font-semibold text-[#1A1815]">How this ministry works</h3>
      <p className="text-base text-[#1A1815] whitespace-pre-wrap">{space.guidelines}</p>
    </div>
  ) : null;
  if (!space.notes) return how && <div className="border border-[#E8E4DC] bg-white p-3">{how}</div>;
  const send = async (e) => {
    e.preventDefault();
    if (!words.trim()) return setSaid('Write something first.');
    setBusy(true);
    const ok = await sayToTeam(id, words);
    setBusy(false);
    setSaid(ok ? 'Sent to the team.' : 'That did not go through. Your words are still here. Try again.');
    if (!ok) return undefined;
    setWords('');
    return read();
  };
  return (
    <>
      {how && <div className="border border-[#E8E4DC] bg-white p-3 empty:hidden">{how}</div>}
      <section className="space-y-2 border border-[#E8E4DC] bg-white p-3" aria-label={`Team notes for ${title || name}`} data-testid="team-notes">
        <h3 className="text-base font-semibold text-[#1A1815]">{title ? `${title}: team notes` : 'Team notes'}</h3>
        {space.notes.length === 0 ? (
          <p className="text-sm text-[#5A5751]">Nothing yet. The team, whoever leads it, and the church office read what is written here.</p>
        ) : (
          <ol className="space-y-2">
            {space.notes.map((n) => (
              <li key={n.id} className="flex items-start gap-2">
                <ProfileAvatar profile={{ displayName: n.name, photoThumb: n.picture }} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#5A5751]">
                    {n.mine ? 'You' : n.name} · {when(n.at)}
                  </p>
                  <p className="text-base text-[#1A1815] whitespace-pre-wrap break-words">{n.body}</p>
                </div>
                {(n.mine || space.runs) && (
                  <button
                    type="button"
                    aria-label={`Take back the note from ${n.mine ? 'you' : n.name}, ${when(n.at)}`}
                    onClick={async () => setSaid((await takeNoteBack(n.id)) ? (await read(), 'Taken back.') : 'That did not save. Try again.')}
                    className={`min-w-[44px] min-h-[44px] text-[#1A1815] ${RING}`}
                  >
                    ✕
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}
        <form onSubmit={send} className="space-y-2">
          <textarea
            rows={2}
            maxLength={2000}
            value={words}
            onChange={(e) => setWords(e.target.value)}
            aria-label={`Write to ${title || name}`}
            placeholder="Write to the team"
            className={`w-full p-2 border border-[#C9BFA8] text-base bg-white text-[#1A1815] ${RING}`}
          />
          <button type="submit" disabled={busy} className={`${BTN} bg-[#1A1815] text-white border-[#1A1815] font-semibold focus:outline`}>
            Send to the team
          </button>
        </form>
        {said && (
          <p role="status" className="text-sm text-[#1A1815]">
            {said}
          </p>
        )}
      </section>
    </>
  );
}

/** `sections`: [[team id, its title]]. `children`: the ministry's card, so nothing on it is missing here. */
export default function MinistrySpace({ m, sections, teams, plans, nameOf, onBack, children }) {
  const ids = sections.map(([id]) => id);
  return (
    <div className="w-full p-4 space-y-3" data-testid={`ministry-space-${m.id}`}>
      <button type="button" onClick={onBack} className={`${BTN} bg-white text-[#1A1815] border-[#C9BFA8] focus:outline`}>
        ← All ministries
      </button>
      {children}
      <ServingBoard key={ids.join()} nameOf={nameOf} teams={teams} plans={plans.filter(([id]) => ids.includes(id))} only={ids} />
      {sections.map(([id, title]) => (
        <TeamNotes key={id} id={id} name={m.name} title={title} />
      ))}
    </div>
  );
}
