// The way back to an application you sent, where you land (DR-2578). Shown only to somebody who has one:
// sent from this phone, or from the account they are signed in on.
import React, { useEffect, useState } from 'react';
import { STANDS_AS, myKeptApplications, statusUrl } from './application-status.js';
import { myApplications } from './application-talk-cloud.js';

export default function YourApplications({ signedIn = false, load = myApplications }) {
  const [list, setList] = useState(() => (typeof window === 'undefined' ? [] : myKeptApplications()));
  useEffect(() => {
    if (!signedIn) return undefined;
    let here = true;
    load().then((r) => {
      if (!here || !r.ok) return; // the ones this phone remembers still show
      const mine = (r.data || []).map((a) => ({ id: a.id, place: a.place, status: a.status }));
      const have = new Set(mine.map((a) => a.id));
      setList((kept) => [...mine, ...kept.filter((k) => !have.has(k.id))]);
    });
    return () => {
      here = false;
    };
  }, [signedIn, load]);
  if (!list.length) return null;
  return (
    <section className="border-2 border-[#2F5D50] bg-white p-3 mb-3" data-testid="your-applications">
      <p className="text-sm text-[#1A1815]">
        <strong>{list.length === 1 ? 'Your application' : 'Your applications'}</strong>
      </p>
      <ul>
        {list.map((a) => (
          <li key={a.id}>
            <a className="inline-flex items-center min-h-[44px] underline text-sm text-[#1A1815] focus:outline focus:outline-2" href={statusUrl(a.id)}>
              {a.place ? `${a.place}: ` : ''}
              {STANDS_AS[a.status] ? `${STANDS_AS[a.status].title}. Open it and write to us` : 'See where it stands and write to us'}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
