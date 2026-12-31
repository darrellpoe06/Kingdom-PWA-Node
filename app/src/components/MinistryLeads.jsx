// Who leads a ministry, and how it runs: a title, a name, a face, a job, and the church's own guidelines (0418, DR-2458).
import React, { useEffect, useState } from 'react';
import { howManyLead, jobWords, loadGuidelines, saveGuidelines, whichLeader } from '../lib/ministry-roster.js';
import { ProfileAvatar } from './ProfileCard.jsx';

const BTN = 'text-sm px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';

export function MinistryLeaders({ leaders = [] }) {
  if (!leaders.length) return null;
  const n = howManyLead(leaders);
  return (
    <ul className="space-y-2" aria-label="Who leads it">
      {leaders.map((p) => (
        <li key={`${p.job}${p.name}`} className="flex items-start gap-3">
          <ProfileAvatar profile={{ displayName: p.name, photoThumb: p.picture }} size={48} />
          <div className="min-w-0">
            <p className="text-base text-[#1A1815]">
              <b>{p.name}</b> · {jobWords(p.job, n, whichLeader(leaders, p))[1]}
            </p>
            <p className="text-sm text-[#5A5751]">{p.duties || jobWords(p.job, n)[2]}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MinistryGuidelines({ ministry, ministryName, mayKeep = false }) {
  const [words, setWords] = useState(null);
  const [draft, setDraft] = useState(null);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let alive = true;
    loadGuidelines(ministry)
      .then((g) => alive && setWords(g))
      .catch(() => alive && setWords(''));
    return () => {
      alive = false;
    };
  }, [ministry]);
  if (words === null || (!words && !mayKeep)) return null;
  const save = async () => {
    const ok = await saveGuidelines(ministry, draft);
    if (ok) {
      setWords(draft.trim());
      setDraft(null);
    }
    setSaid(ok ? 'Saved.' : 'That did not save. Your words are still here. Try again.');
  };
  return (
    <div className="space-y-2" data-guidelines>
      <p className="text-base text-[#1A1815]">
        <b>How this ministry works</b>
      </p>
      {draft === null ? (
        <>
          <p className="text-base text-[#1A1815] whitespace-pre-wrap">{words || 'Nothing is written yet.'}</p>
          {mayKeep && (
            <button type="button" className={`${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`} onClick={() => setDraft(words)}>
              {words ? 'Change it' : 'Write it'}
            </button>
          )}
        </>
      ) : (
        <>
          <textarea
            rows={8}
            maxLength={6000}
            aria-label={`How ${ministryName} works`}
            className="w-full p-2 border border-[#C9BFA8] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
            placeholder="When to arrive, what to wear, who to call, what to do first."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex gap-2">
            <button type="button" className={`${BTN} bg-[#1A1815] text-white border-[#1A1815]`} disabled={!draft.trim()} onClick={save}>
              Save
            </button>
            <button type="button" className={`${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`} onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </>
      )}
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </div>
  );
}
