// What Ari found waiting (DR-2326). Darrell, 2026-12-24: "Workflow gaps should be found
// and fixed perpetually." The database looks every fifteen minutes and puts right what
// it can (0384); this shows the owners what is left, and what has settled this week.
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

export const loadGaps = async (client = supabase) => {
  try {
    const { data, error } = await client.from('workflow_gaps').select('key, says, waiting, oldest, last_seen, settled_at').order('oldest', { ascending: true });
    return error ? { ok: false } : { ok: true, gaps: data || [] };
  } catch {
    return { ok: false };
  }
};
const day = (d) => new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' });

export default function AriGaps({ load = loadGaps, now = Date.now() }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let here = true;
    load().then((r) => here && setGot(r));
    return () => {
      here = false;
    };
  }, [load]);
  // Not read, or not theirs to read: nothing is claimed either way.
  if (!got?.ok || !got.gaps.length) return null;
  const open = got.gaps.filter((g) => !g.settled_at);
  const settled = got.gaps.filter((g) => g.settled_at && now - Date.parse(g.settled_at) < 7 * 86400000);
  if (!open.length && !settled.length) return null;
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 mt-3 mb-3" data-testid="ari-gaps">
      <h3 className="text-sm font-semibold text-[#1A1815]">{open.length ? 'Ari found these waiting' : 'Ari found nothing waiting too long'}</h3>
      <ul className="text-sm text-[#1A1815]">
        {open.map((g) => (
          <li key={g.key} className="py-1">
            {g.says}: <strong>{g.waiting}</strong>, the oldest since {day(g.oldest)}
          </li>
        ))}
        {settled.map((g) => (
          <li key={g.key} className="py-1 text-[#5A5751]">
            Settled {day(g.settled_at)}: {g.says.toLowerCase()}
          </li>
        ))}
      </ul>
    </section>
  );
}
