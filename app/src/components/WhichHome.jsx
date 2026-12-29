// Which home a tenant or household member is in, asked wherever somebody is added (DR-2497). "Tenant" with no home let
// nobody in anywhere, and the screen said it was done.
import React, { useEffect, useState } from 'react';
import { CONNECT } from '../modules/properties/connect-cloud.js';
import { nationalDigits } from '../lib/member-contact.js';

/** The one home that already has this person's email or cell written on it, or null. */
export function homeFor({ emails = [], phones = [] }, homes = []) {
  const mail = emails
    .map((e) =>
      String(e || '')
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
  const cell = phones.map((p) => nationalDigits(p || '')).filter((d) => d && d.length === 10);
  const same = homes.filter(
    (h) =>
      mail.includes(
        String(h.email || '')
          .trim()
          .toLowerCase()
      ) || cell.includes(nationalDigits(h.phone || ''))
  );
  return same.length === 1 ? same[0] : null;
}
export const asHome = (h) => (h ? { id: h.tenancy_id, label: h.home, ref: h.home_ref, ...(h.empty ? { empty: h.empty } : {}) } : null);

/** The homes with somebody written down, then the ones with nobody yet (0439), read only while they are needed. null while reading. */
export function useHomes(instanceId, on, io = CONNECT) {
  const [homes, setHomes] = useState(null);
  useEffect(() => {
    if (!on || !instanceId) return undefined;
    let here = true;
    Promise.all([io.whoIsIn(instanceId), io.emptyHomes ? io.emptyHomes(instanceId) : { ok: true, data: [] }]).then(([r, e]) => {
      const bare = (e.ok && e.data) || [];
      const nobody = bare.map((h) => ({ tenancy_id: `empty:${h.rental_id}`, home: h.home, home_ref: h.home_ref, who: 'nobody yet', empty: h.rental_id }));
      if (here) setHomes([...((r.ok && r.data) || []), ...nobody]);
    });
    return () => {
      here = false;
    };
  }, [instanceId, on, io]);
  return homes;
}

export default function WhichHome({ homes, value, onChange, auto = '' }) {
  return (
    <>
      <select
        aria-label="Which home"
        value={value}
        data-testid="which-home"
        onChange={(e) => onChange(e.target.value)}
        className="text-sm min-h-[44px] p-1 border border-[#E8E4DC] bg-white focus:outline focus:outline-2 focus:outline-[#B85838]"
      >
        <option value="">{homes ? auto || 'Which home?' : 'Reading the homes…'}</option>
        {(homes || []).map((h) => (
          <option key={h.tenancy_id} value={h.tenancy_id}>
            {[h.home, h.who].filter(Boolean).join(', ')}
          </option>
        ))}
      </select>
      {homes && homes.length === 0 && <span className="text-xs text-[#5A5751]">No homes could be read. Open Poe Properties and look under Doors.</span>}
    </>
  );
}
