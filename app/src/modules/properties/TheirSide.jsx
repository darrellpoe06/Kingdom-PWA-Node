// What the applicant sees, what they know, and what they signed (DR-2319, DR-2318).
//
// Darrell, 2026-12-24: "How can we see what they see? How do we know what they know?"
// It is their own page, read live, not a picture of it.
import React, { useEffect, useState } from 'react';
import ApplicationStatus from './ApplicationStatus.jsx';
import { STANDS_AS } from './application-status.js';
import { knowsLine, whatTheyKnow } from './application-news.js';
import { SignedRecord } from './SignYes.jsx';
import { IN_ORDER } from './ApplicationFields.jsx';

const LABELS = Object.fromEntries(IN_ORDER.flatMap((s) => s.fields.map((f) => [`${s.id}.${f.id}`, `${s.title}, ${f.label}`])));

export default function TheirSide({ app, load = whatTheyKnow, statusIo = undefined }) {
  const [k, setK] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    load(app.id).then((r) => live && setK(r.ok ? { knows: r.knows } : { bad: true }));
    return () => {
      live = false;
    };
  }, [app.id, load]);
  return (
    <div className="mt-3 border-l-2 border-[#2F5D50] pl-3" data-testid={`their-side-${app.id}`}>
      <p className="text-sm text-[#1A1815]">
        {!k ? 'Checking what they have seen…' : k.bad ? 'What they have seen could not be read just now.' : knowsLine(k.knows, app.status, STANDS_AS)}
      </p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        data-testid="see-what-they-see"
        className="text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] mt-1 border bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2"
      >
        {open ? 'Close their page' : 'See what they see'}
      </button>
      {open && (
        <div className="mt-2 border border-[#E8E4DC]">
          <ApplicationStatus id={app.id} ours {...(statusIo ? { io: statusIo } : {})} />
        </div>
      )}
      <SignedRecord subjectId={app.id} labels={LABELS} />
    </div>
  );
}
