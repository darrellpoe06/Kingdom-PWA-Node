// The way back to an application you sent, where you land (DR-2578). Shown only to somebody who has one:
// sent from this phone, or from the account they are signed in on.
import React, { useEffect, useState } from 'react';
import { STANDS_AS, myKeptApplications, myKeptQuestions, questionUrl, statusUrl } from './application-status.js';
import { myApplications } from './application-talk-cloud.js';

export default function YourApplications({ signedIn = false, load = myApplications }) {
  const [list, setList] = useState(() => (typeof window === 'undefined' ? [] : myKeptApplications()));
  const [asked] = useState(() => (typeof window === 'undefined' ? [] : myKeptQuestions()));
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
  if (!list.length && !asked.length) return null;
  const some = (title, rows) =>
    rows.length > 0 && (
      <>
        <p className="text-sm text-[#1A1815]">
          <strong>{title}</strong>
        </p>
        <ul>
          {rows.map((r) => (
            <li key={r.href}>
              <a className="inline-flex items-center min-h-[44px] underline text-sm text-[#1A1815] focus:outline focus:outline-2" href={r.href}>
                {r.words}
              </a>
            </li>
          ))}
        </ul>
      </>
    );
  return (
    <section className="border-2 border-[#2F5D50] bg-white p-3 mb-3" data-testid="your-applications">
      {some(
        list.length === 1 ? 'Your application' : 'Your applications',
        list.map((a) => ({
          href: statusUrl(a.id),
          words: `${a.place ? `${a.place}: ` : ''}${STANDS_AS[a.status] ? `${STANDS_AS[a.status].title}. Open it and write to us` : 'See where it stands and write to us'}`,
        }))
      )}
      {some(
        asked.length === 1 ? 'Your question' : 'Your questions',
        asked.map((q) => ({ href: questionUrl(q.id), words: `${q.place ? `${q.place}: ` : ''}Read our answer and write back` }))
      )}
    </section>
  );
}
