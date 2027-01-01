// A service opened up: each part, who has it, and the time it starts (DR-2626).
// Darrell 2026-12-31: "this Sunday should show the timeline of a service right here, right now. You should just name it."
import React, { useEffect, useState } from 'react';
import { clockWords } from '../../lib/live-calendar.js';
import { readParts } from '../../lib/service-parts.js';

/** A calendar entry that is a service, so it has parts. */
export const isService = (o) =>
  o.kind === 'service' || (o.kind === 'weekly' && /worship|service/i.test(o.title)) || (o.kind === 'announced' && /service/i.test(o.title));

export default function ServiceParts({ o, named = true, read = readParts }) {
  const [got, setGot] = useState(undefined);
  useEffect(() => {
    let here = true;
    setGot(undefined);
    read(o.on, o.clock).then((r) => here && setGot(r));
    return () => {
      here = false;
    };
  }, [read, o.on, o.clock]);
  if (!got?.parts?.length) return null; // no order to show, or not theirs to read: the service itself is already on the page
  return (
    <section className="border border-[#1A1815] bg-white p-3 text-[#1A1815]" data-testid="service-parts" aria-label={`${o.title}, part by part`}>
      {named && (
        <h3 className="text-xl font-semibold">
          {o.title}, {clockWords(o.clock)}
        </h3>
      )}
      <ol className="mt-1">
        {got.parts.map((p) => (
          <li key={p.id} className="flex gap-3 border-t border-[#E8E4DC] py-2">
            <span className="w-24 shrink-0 text-base font-semibold tabular-nums">{p.at}</span>
            <span className="min-w-0 text-base">
              <span className="font-semibold">{p.title}</span>
              {p.who && <span className="block text-sm text-[#5A5751]">{p.who}</span>}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-[#5A5751] mt-2">
        {got.ready
          ? 'The usual order. It changes here when the order for this day is made.'
          : 'From the Order of Service. Change it there, and it changes here.'}
      </p>
    </section>
  );
}
