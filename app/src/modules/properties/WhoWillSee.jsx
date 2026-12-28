// Before it goes: who will see it, in plain words. After: the ones a text still has to reach (DR-2484).
//
// Darrell, 2026-12-28, on Tell everyone: "I don't know exactly what this means... help us be able to understand what it means."
import React from 'react';
import { PLAIN } from './NasShelf.jsx';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const names = (list) => list.map((p) => p.label).join(', ');
const smsTo = (phone, body) => `sms:${String(phone).replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(body)}`;

export default function WhoWillSee({ tenants = [], team = [], talk = false }) {
  if (!tenants.length && !team.length && !talk) return null;
  const text = [...tenants.filter((t) => t.needsText), ...team.filter((t) => t.out)];
  return (
    <div className="border border-[#E8E4DC] p-2 my-2 text-sm text-[#1A1815]" data-testid="who-will-see">
      <p className="font-semibold">Who will see this</p>
      <ul className="list-disc pl-5">
        {tenants.length > 0 && (
          <li>
            <b>{names(tenants)}</b>: each gets a private copy in their own Messages and can answer. They never see each other, or that anyone else was told. A
            manager who messages tenants sees it there too.
          </li>
        )}
        {(team.length > 0 || talk) && (
          <li>
            <b>{team.length ? names(team) : 'The managers'}</b>: in Team talk, and they see who else on the team it went to.
          </li>
        )}
        <li>The owners, always.</li>
        {text.length > 0 && <li>After you send, there is a Text button for the ones the app will not reach by itself: {names(text)}.</li>}
      </ul>
    </div>
  );
}

/** One text each, from the phone in your hand. Never one text to two people. */
export function TextThem({ people }) {
  if (!people || !people.length) return null;
  return (
    <div className="mt-3" data-testid="every-text-them">
      <p className={SMALL}>
        The app will not ring these: they have not signed in, or have not turned notifications on. Text each one; a group text would show them each other.
      </p>
      <div className="flex flex-wrap gap-2 mt-1">
        {people.map((p) =>
          p.phone ? (
            <a key={p.id} className={`${PLAIN} inline-flex items-center min-h-[44px]`} href={smsTo(p.phone, p.body)}>
              Text {p.label}
            </a>
          ) : (
            <span key={p.id} className={`${SMALL} self-center`}>
              {p.label}: no phone number yet
            </span>
          )
        )}
      </div>
    </div>
  );
}
