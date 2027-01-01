// What somebody did each time they came: when, about how long, the lessons they read and the tests they took (DR-2654).
// Darrell 2027-01-01, of a button that said "Church · 31": "So they click the church tab? What did they do?"
import React, { useEffect, useMemo, useState } from 'react';
import { fetchLearnerRecords } from '../lib/learner-records-sync.js';
import { fetchReadingDays } from '../lib/reading-clock.js';
import { fetchVisits } from '../lib/usage-events.js';
import { doorLabel } from '../lib/person-onboarding.js';
import { recordedLessonTitle } from '../lib/recorded-lesson-title.js';
import { sayClock, sayTime, sayWhen, sittings } from '../lib/reading-report.js';
import { usedLabel } from '../lib/used-words.js';
import { saidOf } from './PersonVisits.jsx';

const SMALL = 'text-[0.75rem] text-[#5A5751]';
const DAYS = 30;

export default function WhatTheyDid({ userId, name = null }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let alive = true;
    setGot(null);
    Promise.all([fetchVisits(userId, null, 500, DAYS), Promise.resolve(fetchLearnerRecords({ userId })).catch(() => null), fetchReadingDays(userId)]).then(
      ([visits, recs, days]) => alive && setGot({ visits, rows: recs && !recs.error ? recs.records : null, days })
    );
    return () => {
      alive = false;
    };
  }, [userId]);
  const list = useMemo(() => {
    if (!got) return [];
    const since = Date.now() - DAYS * 864e5;
    return sittings(got.visits?.visits || [], got.rows || [], got.days || [], { titleOf: recordedLessonTitle, pageOf: (n) => saidOf({ name: n }) }).filter(
      (s) => s.to >= since
    );
  }, [got]);
  if (!got) return <p className={SMALL}>Reading what they did&hellip;</p>;
  const shown = name ? list.filter((s) => s.pages.includes(usedLabel(name))) : list;
  const missing = [!got.visits && 'their visits', !got.rows && 'their lessons'].filter(Boolean);
  return (
    <div className="mt-1.5" data-testid="what-they-did">
      <p className={SMALL} role="status">
        {shown.length} {shown.length === 1 ? 'time' : 'times'} they came{name ? ` and opened ${usedLabel(name)}` : ''} in {DAYS} days, newest first
        {missing.length ? `. Could not be read just now: ${missing.join(' and ')}` : ''}
      </p>
      <ul>
        {shown.map((s) => (
          <li key={s.from} className="border-t border-[#E8E4DC] py-2 text-[0.8125rem] text-[#1A1815]" data-testid="sitting">
            <span className="font-semibold">{sayWhen(s.from)}</span>
            {s.to - s.from >= 60000 ? `, to ${sayClock(s.to)}: at least ${sayTime((s.to - s.from) / 1000)}` : ''}
            {s.door ? <span className={SMALL}>, in {doorLabel(s.door)}</span> : null}
            {s.reads.map((r) => (
              <span key={`r${r.title}`} className="block">
                Read {r.title} for {sayTime(r.seconds)}
              </span>
            ))}
            {s.tests.map((t, i) => (
              <span key={`t${i}`} className="block">
                Took the test on {t.title}: {t.pct}%
              </span>
            ))}
            {s.pages.length ? <span className={`block ${SMALL}`}>Opened {s.pages.join(', ')}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
