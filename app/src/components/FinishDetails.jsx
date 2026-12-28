// The button for what we do not hold yet: one quiet button in Poe Properties, which has no My profile of its own (DR-2473). Darrell, 2026-12-28: do
// not ask people over and over; when they want to add something, make it easy, on the account they have. So it never opens by
// itself, and it is gone when nothing is missing.
import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { onAuthChange } from '../lib/supabase.js';
import { addWords, loadMyDetails } from '../lib/my-details.js';

const FinishDetailsForm = lazy(() => import('./FinishDetailsForm.jsx'));
const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function FinishDetails() {
  const [user, setUser] = useState(null);
  const uid = user && user.id;
  const [mine, setMine] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => onAuthChange((s) => setUser((was) => {
    const now = (s && s.user) || null;
    return was && now && was.id === now.id ? was : now;
  })), []);
  const look = useCallback(async () => setMine(await loadMyDetails(uid, user).catch(() => null)), [uid, user]);
  useEffect(() => {
    setMine(null);
    setOpen(false);
    if (uid) look();
  }, [uid, look]);
  if (!mine) return null;
  if (!open)
    return (
      <button
        type="button"
        data-testid="add-my-details"
        onClick={() => setOpen(true)}
        className={`min-h-[44px] mb-2 text-sm underline text-[#1A1815] ${FOCUS}`}
      >
        {addWords(mine.missing)}
      </button>
    );
  return (
    <section aria-label="My details" data-testid="my-details" className="mb-3 border border-[#1A1815] bg-white p-3 text-base text-[#1A1815]">
      <Suspense fallback={<p>Opening…</p>}>
        <FinishDetailsForm profile={mine.profile} missing={mine.missing} onSaved={look} onClose={() => setOpen(false)} />
      </Suspense>
    </section>
  );
}
