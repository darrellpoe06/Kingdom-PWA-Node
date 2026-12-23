// The applicant's own page: one word, a date, and what happens next (DR-2248).
import React, { useCallback, useEffect, useState } from 'react';
import { STANDS_AS } from './application-status.js';
import { myApplicationStatus } from './applications-cloud.js';

const day = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '');
const CLOUD = Object.freeze({ myApplicationStatus });

export default function ApplicationStatus({ id, io = CLOUD }) {
  const [at, setAt] = useState({ loading: true });
  const read = useCallback(async () => {
    setAt({ loading: true });
    setAt({ loading: false, ...(await io.myApplicationStatus(id)) });
  }, [id, io]);
  useEffect(() => {
    read();
  }, [read]);
  const s = STANDS_AS[at.status];
  return (
    <section className="pp-panel" data-testid="application-status">
      <span className="pp-kicker">Your application</span>
      {at.loading ? (
        <p className="pp-panel-note">One moment…</p>
      ) : !at.ok ? (
        <p role="alert" className="pp-panel-note">
          We could not reach your application just now. It has not gone anywhere. Press Check again.
        </p>
      ) : !s ? (
        <p className="pp-panel-note">We do not have an application at this link. Check that you opened the whole link, or call us.</p>
      ) : (
        <div aria-live="polite">
          <h2 className="pp-panel-lead">{s.title}</h2>
          <p className="pp-panel-note">{s.body}</p>
          <p className="pp-panel-note">
            Sent {day(at.sentAt)}
            {at.decidedAt ? `. Decided ${day(at.decidedAt)}` : ''}.
          </p>
        </div>
      )}
      <button type="button" className="pp-btn mt-3 focus:outline focus:outline-2 focus:outline-offset-2" onClick={read} disabled={at.loading}>
        Check again
      </button>
    </section>
  );
}
