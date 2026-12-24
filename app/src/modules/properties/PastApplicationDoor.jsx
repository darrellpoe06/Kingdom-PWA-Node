// A past application, for a manager (DR-2324). Darrell, 2026-12-24: "usually you only
// need the historical data when it comes up again, and only to validate the new tenant...
// protect people's information while we also use systems to work together."
import React, { useEffect, useState } from 'react';
import { answerSections } from './applications.js';
import * as cloud from './past-application-cloud.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const GHOST =
  'border border-[#E8E4DC] bg-white text-[#1A1815] px-3 min-h-[44px] text-sm focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#2F5D50]';

/** Closed: whose it is to open. Open for a reason: one press, and it is written down. */
export default function PastApplicationDoor({ app, ops = cloud }) {
  const [got, setGot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  if (!app.opens) {
    return (
      <p className={SMALL} data-testid={`application-closed-${app.id}`}>
        A past application. The landlord can open it. It opens for you if they apply again.
      </p>
    );
  }
  const open = async () => {
    setBusy(true);
    setBad('');
    const r = await ops.openPast(app.id);
    setBusy(false);
    const row = r.ok && (Array.isArray(r.data) ? r.data[0] : r.data);
    if (row) setGot(row);
    else setBad(`Not opened: ${r.reason || 'it has closed again'}.`);
  };
  if (!got) {
    return (
      <div data-testid={`application-past-${app.id}`}>
        <p className={SMALL}>Open to you because {cloud.WHY_OPEN[app.opens]}. The landlord sees that you opened it.</p>
        <button type="button" className={`${GHOST} mt-1`} disabled={busy} onClick={open}>
          {busy ? 'Opening…' : 'Open their past application'}
        </button>
        {bad && (
          <p role="alert" className="text-sm text-[#8C2F2F] mt-1">
            {bad}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="border-l-2 border-[#E8E4DC] pl-3" data-testid={`application-past-open-${app.id}`}>
      <p className="text-sm text-[#1A1815]">{[got.applicant_phone, got.applicant_email].filter(Boolean).join(' · ') || 'No phone or email given'}</p>
      {answerSections(got).map((s) => (
        <dl key={s.id} className="text-[0.8125rem] leading-relaxed mb-2">
          {s.rows.map((r) => (
            <div key={r.key} className="flex flex-wrap gap-x-2">
              <dt className="text-[#5A5751]">{r.label}:</dt>
              <dd className="text-[#1A1815] break-words">{r.value}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

/** For the landlord, on a past application: which managers opened it, when, and why. */
export function WhoOpened({ applicationId, ops = cloud }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let here = true;
    ops.whoOpened(applicationId).then((r) => here && setRows(r));
    return () => {
      here = false;
    };
  }, [applicationId, ops]);
  if (!rows?.ok || !rows.data?.length) return null;
  return (
    <div className="mt-2" data-testid="past-openings">
      <p className="text-sm text-[#1A1815]">Opened by a manager:</p>
      <ul className={SMALL}>
        {rows.data.map((o) => (
          <li key={o.at}>
            {o.by_name || 'Your manager'}, {new Date(o.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}, because {cloud.WHY_OPEN[o.reason]}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** For the landlord, beside a manager's homes: every past application, standing, or not. */
export function GivePastApplications({ person, instanceId, ops = cloud }) {
  const [on, setOn] = useState(null);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let here = true;
    ops.whoHasPast(instanceId).then((r) => here && r.ok && setOn((r.data || []).some((x) => x.person === person.id)));
    return () => {
      here = false;
    };
  }, [instanceId, person.id, ops]);
  if (on === null) return null;
  const change = async (yes) => {
    setSaid('');
    const r = await ops.givePast(instanceId, person.id, yes);
    if (!r.ok) {
      setSaid(`Not saved: ${r.reason}.`);
      return;
    }
    setOn(yes);
    setSaid(yes ? `Saved. ${person.name} can open every past application until you take it back.` : `Saved. ${person.name} sees the history only.`);
  };
  return (
    <div className="mt-2" data-testid={`give-past-${person.id}`}>
      <label className="flex items-start gap-3 min-h-[44px] py-2 text-sm text-[#1A1815]">
        <input type="checkbox" className="w-5 h-5 mt-0.5" checked={on} onChange={(e) => change(e.target.checked)} />
        <span>
          Every past application, any time
          <span className={`block ${SMALL}`}>
            Off is usual: they see who applied, when and who got the place, and an old application opens only while that person&rsquo;s new one is being
            decided. On gives them everyone&rsquo;s old answers until you take it back. Each opening is written down for you either way.
          </span>
        </span>
      </label>
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </div>
  );
}
