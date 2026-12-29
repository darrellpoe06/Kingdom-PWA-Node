// "Everything I have sent": one person's own messages, repairs, papers and pictures, each with its day (DR-2517).
import React, { useState } from 'react';
import { loadEverythingISent } from './everything-i-sent.js';

const when = (at) => new Date(at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default function EverythingISent({ tenancyId, load = loadEverythingISent }) {
  const [got, setGot] = useState(null);
  const [all, setAll] = useState(false);
  const open = async (e) => {
    if (!e.currentTarget.open) return;
    setGot(await load(tenancyId).catch(() => ({ ok: false, rows: [], missed: [] })));
  };
  const rows = got?.rows || [];
  return (
    <details className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3 text-sm" data-testid="everything-i-sent" onToggle={open}>
      <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815] font-semibold focus:outline focus:outline-2">
        Everything I have sent you, and when
      </summary>
      {!got && <p className="text-[#5A5751]">Reading.</p>}
      {got && (!got.ok || got.missed.length > 0) && (
        <p role="alert" className="text-[#8C2F2F]">
          {got.ok ? `Not everything could be read just now: ${got.missed.join(', ').toLowerCase()}.` : 'This could not be read just now.'} Nothing is lost.
          Close this and open it again.
        </p>
      )}
      {got?.ok && !rows.length && !got.missed.length && <p className="text-[#5A5751]">Nothing yet.</p>}
      <ul>
        {(all ? rows : rows.slice(0, 20)).map((r) => (
          <li key={r.id} className="border-t border-[#F0EDE6] py-1 text-[#1A1815] break-words">
            <span className="block text-xs text-[#5A5751]">
              {r.kind}, {when(r.at)}
            </span>
            {r.words.length > 240 ? `${r.words.slice(0, 240)}\u2026` : r.words}
          </li>
        ))}
      </ul>
      {!all && rows.length > 20 && (
        <button type="button" className="underline min-h-[44px] text-[#2F5D50] focus:outline focus:outline-2" onClick={() => setAll(true)}>
          Show all {rows.length}
        </button>
      )}
    </details>
  );
}
