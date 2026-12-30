// Every value a tenant's name, cell, email and answers have had: the first, the latest, and all between (DR-2505).
//
// Darrell, 2026-12-28: "We also don't want to lose any information or have somebody put in data that's not accurate... so we can
// know when the latest and when it was first." An owner puts an earlier one back with one tap. That is kept too.
import React, { useState } from 'react';
import { PLAIN } from './NasShelf.jsx';
import { fieldStories } from './tenant-form.js';

const day = (v) => (v.at ? new Date(v.at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : 'before we kept the day');

export default function FirstToLatest({ tenancyId, load, putBack = null }) {
  const [state, setState] = useState(null);
  const [said, setSaid] = useState('');
  const read = async () => setState(await load(tenancyId));
  const back = async (key, value) => {
    const r = await putBack(key, value);
    setSaid(r?.ok ? 'Put back. What it said before is kept.' : 'That did not save. Nothing changed. Press it again.');
    if (r?.ok) await read();
  };
  const stories = state?.ok ? fieldStories(state.changes) : [];
  return (
    <details className="mt-2 text-sm" data-testid="first-to-latest" onToggle={(e) => e.currentTarget.open && !state?.ok && read()}>
      <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815] focus:outline focus:outline-2">
        Everything we have been told, first to latest
      </summary>
      {!state && <p className="text-[#5A5751]">Reading.</p>}
      {state && !state.ok && (
        <p role="alert" className="text-[#8C2F2F]">
          It could not be read. Close this and open it again.
        </p>
      )}
      {state?.ok && !stories.length && <p className="text-[#5A5751]">Nothing is written down yet.</p>}
      {stories.map(({ key, label, values }) => (
        <div key={key} className="border-t border-[#E8E4DC] py-2" data-testid={`story-${key}`}>
          <p className="text-xs font-semibold text-[#1A1815]">{label}</p>
          <ul>
            {[...values].reverse().map((v, i) => (
              <li key={`${v.at}-${v.value}`} className="py-1 text-[#1A1815] break-words">
                {values.length > 1 && <span className="font-semibold">{i === 0 ? 'Latest: ' : i === values.length - 1 ? 'First: ' : ''}</span>}
                {v.value || 'Taken away'}
                <span className="block text-xs text-[#5A5751]">{[day(v), v.by && `from ${v.by}`].filter(Boolean).join(', ')}</span>
                {i > 0 && v.value && putBack && (
                  <button type="button" className={PLAIN} onClick={() => back(key, v.value)}>
                    Put this one back
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {said && <p role="status">{said}</p>}
    </details>
  );
}
