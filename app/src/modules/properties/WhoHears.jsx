// Who hears what is written at this home, asked of the same question the bell asks, so the page and the phones agree (DR-2701).
//
// Darrell, 2027-01-02: "why didn't we get a message... to everyone that's in management?... type it inside of the space... if it changes,
// it should change it." The office reads each person by name and whether a phone will ring. It never says why one will not.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { ask } from './every-property-cloud.js';
import RingMyPhone from './RingMyPhone.jsx';
import { TENANT_NEVER_SEES, TENANT_SEES } from './how-it-works.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
export const loadWhoHears = (tenancyId, c = supabase) => ask((async () => c.rpc('who_hears_here', { p_tenancy: tenancyId }))());

const People = ({ list }) => (
  <ul className="pl-3">
    {list.map((p, i) => (
      <li key={`${p.name}-${i}`} className="text-sm text-[#1A1815] py-1">
        {p.me ? `${p.name} (you)` : p.name}:{' '}
        <b className={p.rings ? 'text-[#2F5D50]' : 'text-[#8C2F2F]'}>{p.rings ? 'phone will ring' : 'phone will not ring'}</b>
      </li>
    ))}
  </ul>
);

const Lines = ({ title, items }) => (
  <div className="py-1">
    <p className="text-sm font-semibold text-[#1A1815]">{title}</p>
    <ul className="list-disc pl-5 text-sm text-[#1A1815]">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  </div>
);

export default function WhoHears({ tenancyId = null, tenant = false, tenantName = '', load = loadWhoHears, Ring = RingMyPhone }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let here = true;
    setGot(null);
    if (tenancyId && !tenant) load(tenancyId).then((r) => here && setGot(r.ok ? { rows: r.data || [] } : { bad: true }));
    return () => {
      here = false;
    };
  }, [tenancyId, tenant, load]);

  if (tenant)
    return (
      <div className="mb-3" data-testid="who-hears">
        <p className="text-sm text-[#1A1815]">What you write here goes to the owners and the managers of your home. No other tenant can read it.</p>
      </div>
    );
  const rows = got?.rows || [];
  const them = rows.filter((r) => r.side === 'tenant');
  const us = rows.filter((r) => r.side === 'office');
  const quiet = us.filter((r) => !r.rings);
  const mine = us.find((r) => r.me);
  return (
    <div className="mb-3 border border-[#E8E4DC] p-3" data-testid="who-hears">
      {tenancyId && !got && <p className={SMALL}>Reading who this goes to…</p>}
      {got?.bad && <p className="text-sm text-[#8C2F2F]">Who this goes to could not be read just now. What you send is still saved.</p>}
      {(!tenancyId || (got && !got.bad && !them.length)) && (
        <p className="text-sm text-[#1A1815]" data-testid="who-hears-nobody">
          {tenantName
            ? `${tenantName} is not in the app, so this rings nobody. It is kept here, and they read it when they come in. Text them too.`
            : 'Nobody who lives here is in the app, so this goes to no tenant. It is kept on this home’s record for us.'}
        </p>
      )}
      {them.length > 0 && (
        <>
          <p className="text-sm font-semibold text-[#1A1815]">What you write here goes to</p>
          <People list={them} />
          {!them.some((p) => p.rings) && <p className={SMALL}>They see it when they open the app. If it cannot wait, text them too.</p>}
        </>
      )}
      {us.length > 0 && (
        <details>
          <summary className="cursor-pointer min-h-[44px] py-3 text-sm text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]">
            {`When the tenant writes, ${us.length} of us ${us.length === 1 ? 'is' : 'are'} told${quiet.length ? `; ${quiet.length === us.length ? 'no phone rings' : `${quiet.length} ${quiet.length === 1 ? 'phone does' : 'phones do'} not ring`}` : ''}. See who`}
          </summary>
          <People list={us} />
          {quiet.length > 0 && <p className={`${SMALL} pb-2`}>Each person turns on their own phone, from this page, signed in as themselves.</p>}
        </details>
      )}
      {mine && !mine.rings && <Ring office />}
      <details>
        <summary className="cursor-pointer min-h-[44px] py-3 text-sm text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]">
          What a tenant can see, and what they never see
        </summary>
        <Lines title="They see" items={TENANT_SEES} />
        <Lines title="They never see" items={TENANT_NEVER_SEES} />
      </details>
    </div>
  );
}
