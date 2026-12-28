// "Finish your details": every app asks the person signed in for what it does not have yet (DR-2473). Darrell, 2026-12-28:
// let her put it in herself, and prompt people for every data point. In the bottom bar it is a button with a count that opens
// by itself once a day, never while someone is reading. `inline`: a card on the page, for Poe Properties, which has no bar.
import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { onAuthChange } from '../lib/supabase.js';
import { DOCK_BTN_ON, DOCK_LABEL } from '../lib/chrome-dock.js';
import { useInReader } from '../lib/comfort-bar.js';
import { detailsResting, loadMyDetails, restDetails, sayNoEmail } from '../lib/my-details.js';

const FinishDetailsForm = lazy(() => import('./FinishDetailsForm.jsx'));
const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function FinishDetails({ inline = false, wait = 4000 }) {
  const [uid, setUid] = useState(null);
  const [mine, setMine] = useState(null);
  const [open, setOpen] = useState(false);
  const [thanks, setThanks] = useState(false);
  const offered = useRef(false);
  const reading = useInReader();
  useEffect(() => onAuthChange((s) => setUid((s && s.user && s.user.id) || null)), []);
  const look = useCallback(async () => {
    const d = await loadMyDetails(uid).catch(() => null);
    setMine(d);
    return d;
  }, [uid]);
  useEffect(() => {
    setMine(null);
    setOpen(false);
    offered.current = false;
    if (!uid) return undefined;
    const t = setTimeout(look, inline ? 0 : wait); // the page first; this after it
    return () => clearTimeout(t);
  }, [uid, look, inline, wait]);
  useEffect(() => {
    if (!mine || offered.current || reading || detailsResting(uid)) return;
    offered.current = true;
    setOpen(true);
  }, [mine, reading, uid]);
  useEffect(() => {
    if (!thanks) return undefined;
    const t = setTimeout(() => setThanks(false), 6000);
    return () => clearTimeout(t);
  }, [thanks]);
  if (thanks)
    return (
      <p role="status" className={`${inline ? 'mb-3' : 'absolute bottom-full inset-x-2 mb-2'} border-2 border-[#1A1815] bg-white p-3 text-base text-[#1A1815]`}>
        Thank you. Your details are all in.
      </p>
    );
  if (!mine) return null;
  const later = () => {
    restDetails(uid);
    setOpen(false);
  };
  const saved = async () => {
    if (!(await look())) {
      setOpen(false);
      setThanks(true);
    }
  };
  return (
    <>
      {(!inline || !open) && (
        <button
          type="button"
          data-testid="finish-details-button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={
            inline ? `min-h-[44px] mb-3 px-3 border border-[#1A1815] bg-white text-[#1A1815] text-base ${FOCUS}` : `${DOCK_BTN_ON} min-h-[44px] ${FOCUS}`
          }
        >
          {inline ? (
            `Finish your details (${mine.missing.length} to add)`
          ) : (
            <>
              <span aria-hidden="true" className="text-base font-semibold leading-none">
                {mine.missing.length}
              </span>
              <span className={DOCK_LABEL}>Details</span>
            </>
          )}
        </button>
      )}
      {open && (
        <section
          aria-label="Finish your details"
          data-testid="finish-details"
          className={`${inline ? 'mb-3' : 'absolute bottom-full inset-x-2 mb-2 max-h-[70vh] overflow-y-auto'} border-2 border-[#1A1815] bg-white p-3 text-base text-[#1A1815]`}
        >
          <Suspense fallback={<p>Opening…</p>}>
            <FinishDetailsForm
              profile={mine.profile}
              missing={mine.missing}
              onSaved={saved}
              onLater={later}
              onNoEmail={() => {
                sayNoEmail(uid);
                saved();
              }}
            />
          </Suspense>
        </section>
      )}
    </>
  );
}
