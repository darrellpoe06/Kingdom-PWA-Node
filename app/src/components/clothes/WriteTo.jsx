// Message one person, right here (DR-2617). Darrell 2026-12-31: "send something to Deacon Smith as a message through the app so they can
// communicate through DM." These are the app's own direct messages, so the same words are under Messages too.
import React, { lazy, Suspense, useState } from 'react';
import { BTN } from '../wall/wall-look.js';

const DirectMessages = lazy(() => import('../DirectMessages.jsx'));

/** `people`: [{ id, name }]. `about` starts the first message, so the other person knows which thing it is. */
export default function WriteTo({ people = [], church, about = '' }) {
  const [to, setTo] = useState(null);
  if (!people.length) return null;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {people.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-expanded={to?.id === p.id}
            className={`${BTN} focus:outline`}
            onClick={() => setTo((x) => (x?.id === p.id ? null : p))}
          >
            {to?.id === p.id ? 'Close the messages' : `Message ${p.name}`}
          </button>
        ))}
      </div>
      {to && (
        <div className="border border-[#5A5751] bg-white p-3" data-testid="write-to">
          <Suspense fallback={<p className="text-base">Opening your messages…</p>}>
            <DirectMessages
              key={to.id}
              title={`Message ${to.name}`}
              openWithUserId={to.id}
              startWith={about}
              roster={[{ userId: to.id, displayName: to.name, instanceId: church }]}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
