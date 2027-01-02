// =============================================================================
// RentalsWaiting — who is waiting on the landlord, at the top of both apps
// (DR-2278)
// =============================================================================
// Darrell, 2026-12-23: "she filled out the form... where is the notification" /
// "Inside the PoeTech App and the Poe Properties App" / "For the management of
// the location" / "And owners".
// It reads the picture the arrivals watcher already keeps, so it shows for
// exactly the people the database lets read an application. It stays until each
// one is answered: opening a page is not an answer.
// =============================================================================
import React, { useEffect, useState } from 'react';
import { ARRIVALS_EVENT } from '../lib/arrivals-event.js';
import { currentDoor } from '../lib/app-doors.js';
import { isReviewerStranger } from '../lib/reviewer-lens.js';
import TenantsWaiting from './TenantsWaiting.jsx';

const KINDS = ['application-new', 'tenant-form-new'];
export const waitingOnLandlord = (snap) => (snap?.all || []).filter((i) => i && i.waiting && KINDS.includes(i.kind));

/** At the top of PoeTech: a tenant waiting for an answer, then the forms. Poe Properties places the two itself (DR-2705). */
export default function RentalsWaiting(props) {
  const win = props.win || (typeof window !== 'undefined' ? window : undefined);
  const poetech = !props.everyHome && currentDoor(win?.location?.pathname, win?.location?.search).key === 'poetech';
  return (
    <>
      {poetech && <TenantsWaiting win={win} />}
      <FormsWaiting {...props} />
    </>
  );
}

function FormsWaiting({ onOpen = null, everyHome = false, win = typeof window !== 'undefined' ? window : undefined }) {
  const [items, setItems] = useState(() => waitingOnLandlord(win?.__ptArrivals));
  useEffect(() => {
    if (!win) return undefined;
    const hear = (e) => setItems(waitingOnLandlord(e.detail));
    win.addEventListener(ARRIVALS_EVENT, hear);
    setItems(waitingOnLandlord(win.__ptArrivals));
    return () => win.removeEventListener(ARRIVALS_EVENT, hear);
  }, [win]);
  // An applicant's name is never on a new person's screen, whatever the feed holds (DR-2504).
  if (isReviewerStranger(win?.localStorage)) return null;
  // Rental work belongs to the family's app and Poe Properties, never to a church door.
  if (!items.length || !['poetech', 'properties'].includes(currentDoor(win?.location?.pathname, win?.location?.search).key)) return null;
  // It is Poe Properties speaking, so inside PoeTech it wears that red too (DR-2322).
  const paint = currentDoor(win?.location?.pathname, win?.location?.search).key === 'poetech' ? 'bg-[#CC1F1F]' : 'bg-[#2F5D50]';
  const n = items.length;
  const newest = items.reduce((a, b) => (Date.parse(b.at) > Date.parse(a.at) ? b : a));
  const at = Date.parse(newest.at);
  return (
    <button
      type="button"
      data-testid="rentals-waiting"
      onClick={() => (onOpen ? onOpen() : win.location.assign('/properties/app/?p=applications'))}
      className={`w-full text-left ${paint} text-white px-3 py-3 mb-3 min-h-[44px] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]`}
    >
      <span className="block text-base font-semibold" role="status">
        {/* On one home's page it says it is about every home, not this one (DR-2577). */}
        {everyHome ? 'Every home: ' : ''}
        {n === 1
          ? 'Someone is waiting to hear from you about a home'
          : items.some((i) => i.wrote)
            ? `${n} messages and forms about your homes are waiting on you`
            : `${n} rental forms are waiting on you`}
      </span>
      <span className="block text-sm">
        {newest.who}
        {newest.place ? `, ${newest.place}` : ''}
        {Number.isFinite(at) ? `, ${new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : ''}. Open Applications.
      </span>
    </button>
  );
}
