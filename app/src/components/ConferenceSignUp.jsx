// =============================================================================
// ConferenceSignUp: register, for the conference the office put up, while it is still to come (DR-2715)
// =============================================================================
// One place for the church app and the link people are texted. Nobody can register for a conference that is over, and nobody is
// asked to when it is not known which one it is.
import React from 'react';
import ConferenceRegisterForm from './ConferenceRegisterForm.jsx';

const WORDS = 'text-base text-[#1A1815]';
const BTN =
  'mt-2 min-h-[44px] border-2 border-[#1A1815] px-4 text-sm font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function ConferenceSignUp({ state, conf, again, source }) {
  if (state === 'reading') return <p className={WORDS}>Reading the conference…</p>;
  if (state === 'failed')
    return (
      <div role="status">
        <p className={WORDS}>The conference could not be read just now. That is on our side. Nothing was sent.</p>
        <button type="button" className={BTN} onClick={again}>
          Try again
        </button>
      </div>
    );
  if (state === 'none') return <p className={WORDS}>The church has not put up the next conference yet. You can register here as soon as it does.</p>;
  if (state === 'over')
    return (
      <p className={WORDS}>{conf.name} is over. Thank you to everyone who came. You can register here for the next one as soon as the church puts it up.</p>
    );
  return <ConferenceRegisterForm conferenceName={conf.name} source={source} />;
}

/** When, what, who and where, once the office has put the schedule up. Nothing until then. */
export function ConferenceSchedule({ sessions = [] }) {
  if (!sessions.length) return null;
  return (
    <div className="mt-4 border-t border-[#E8E4DC] pt-3" data-testid="conference-schedule">
      <h3 className="text-base font-bold">Schedule</h3>
      <ul className="mt-2 space-y-2">
        {sessions.map((s) => (
          <li key={s.id} className="text-sm">
            <b>{[s.day, s.time].filter(Boolean).join(', ')}</b>
            {s.day || s.time ? ': ' : ''}
            {s.title}
            {s.speaker ? `, ${s.speaker}` : ''}
            {s.room ? ` (${s.room})` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}
