// How people sign in, and which way works (DR-2657). Darrell, 2027-01-01: "Do they like using Google, or do they use their regular username
// and PIN? What is the actual best way, and what are people using?" Every way and every person is shown.
import React, { useEffect, useState } from 'react';
import supabase from '../lib/supabase.js';

export const WAYS = Object.freeze({ phone: 'Cell number and PIN', email: 'Email and password', google: 'Google', link: 'A link or code we sent' });
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const on = (t) => (t ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Chicago' }) : '');

/** One sentence on what people use most, and where the most tries do not get in. */
export function inShort(ways) {
  const used = ways.filter((w) => w.in > 0);
  if (!used.length) return 'Nobody has signed in since this was kept.';
  const top = used[0];
  const share = (w) => w.not / (w.in + w.not);
  const hard = [...ways].filter((w) => w.not > 0).sort((a, b) => share(b) - share(a))[0];
  return [
    `Most people use ${WAYS[top.way].replace('Cell', 'cell').replace('Email', 'email').replace('A link', 'a link')}: ${many(top.people, 'person', 'people')}.`,
    hard && `${WAYS[hard.way]} has the most trouble: ${hard.not} of ${hard.in + hard.not} tries did not get in.`,
  ]
    .filter(Boolean)
    .join(' ');
}

const read = async () => {
  try {
    const { data, error } = await supabase.rpc('how_people_sign_in', { p_days: 90 });
    return error ? { bad: true } : { data };
  } catch {
    return { bad: true };
  }
};

export default function HowPeopleSignIn({ load = read }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let live = true;
    load().then((r) => live && setGot(r));
    return () => {
      live = false;
    };
  }, [load]);
  if (!got || (!got.bad && !got.data)) return null;
  const { ways = [], people = [] } = got.data || {};
  return (
    <section className="border border-[#E8E4DC] bg-white p-3 mt-3 text-[0.8125rem] text-[#1A1815]" data-testid="how-people-sign-in">
      <h3 className="text-base font-semibold">How people sign in</h3>
      {got.bad ? (
        <p role="status">This could not be read just now.</p>
      ) : (
        <>
          <p className="mt-1">{inShort(ways)}</p>
          <ul className="mt-2">
            {ways.map((w) => (
              <li key={w.way} className="border-t border-[#E8E4DC] py-2" data-testid="sign-in-way">
                <strong>{WAYS[w.way]}</strong>: {many(w.people, 'person', 'people')}, {many(w.in, 'sign-in', 'sign-ins')}
                {w.not ? `, ${many(w.not, 'try', 'tries')} that did not get in` : ''}
                {w.last ? `. Last ${on(w.last)}` : ''}
              </li>
            ))}
          </ul>
          <h4 className="font-semibold mt-3">Each person</h4>
          <ul>
            {people.map((p, i) => (
              <li key={i} className="border-t border-[#E8E4DC] py-2" data-testid="sign-in-person">
                <strong>{p.name}</strong>:{' '}
                {p.ways
                  .map((w) => `${WAYS[w.way]} ${many(w.in, 'time', 'times')}${w.not ? ` (${many(w.not, 'try', 'tries')} did not get in)` : ''}`)
                  .join('; ')}
              </li>
            ))}
          </ul>
          <p className="text-[#5A5751] mt-2">The last 90 days. Staying signed in is not counted again.</p>
        </>
      )}
    </section>
  );
}
