// Who else lives in a home, and how to reach them, for the people who run it (DR-2517).
import React, { useEffect, useState } from 'react';
import { formatPhone } from '../../lib/member-contact.js';
import { loadWhoElse } from './household-cloud.js';

const day = (at) => new Date(at).toLocaleDateString('en-US', { dateStyle: 'medium' });
const LINK = 'underline inline-flex items-center min-h-[44px] mr-4 text-[#2F5D50] break-all focus:outline focus:outline-2';

export default function WhoElseLivesHere({ tenancyId, load = loadWhoElse }) {
  const [people, setPeople] = useState([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let here = true;
    load(tenancyId).then((got) => {
      if (!here) return;
      setFailed(!got);
      setPeople(got || []);
    });
    return () => {
      here = false;
    };
  }, [tenancyId, load]);
  if (failed) return <p className="text-xs text-[#5A5751] mt-2">Who else lives here could not be read just now.</p>;
  if (!people.length) return null;
  return (
    <div className="mt-2 border-t border-[#E8E4DC] pt-2" data-testid="who-else">
      <p className="text-xs font-semibold text-[#1A1815]">Also living here</p>
      {people.map((p) => {
        const [now, ...before] = p.told || [];
        return (
          <div key={p.user_id} className="text-sm text-[#1A1815] py-1">
            <strong>{p.name || 'No name given'}</strong>
            {p.relationship ? `, ${p.relationship.toLowerCase()}` : ''}
            <div>
              {now?.phone && (
                <a className={LINK} href={`tel:${now.phone}`}>
                  {formatPhone(now.phone)}
                </a>
              )}
              {now?.email && (
                <a className={LINK} href={`mailto:${now.email}`}>
                  {now.email}
                </a>
              )}
              {!now && <span className="text-[#5A5751]">They have not given a cell or email yet.</span>}
            </div>
            {now && <span className="text-xs text-[#5A5751]">Told us {day(now.at)}.</span>}
            {before.length > 0 && (
              <details className="text-xs text-[#5A5751]">
                <summary className="cursor-pointer min-h-[44px] flex items-center focus:outline focus:outline-2">What they told us before</summary>
                {before.map((b, i) => (
                  <p key={b.at}>
                    {i === before.length - 1 ? 'First: ' : ''}
                    {[formatPhone(b.phone), b.email].filter(Boolean).join(' · ')}, {day(b.at)}
                  </p>
                ))}
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}
