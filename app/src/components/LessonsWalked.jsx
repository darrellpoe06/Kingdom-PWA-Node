// =============================================================================
// LessonsWalked — the lessons one person chose, how far, at what level (DR-0844)
// =============================================================================
// Read from learner_lesson_records (the governor reads every learner's, a
// learner reads their own); named from the build's own catalog. The goal that
// frames every number here is Darrell's: to be filled with Yahweh's
// perspectives, explicitly, the Highest Authority and Level, so it is easy to
// see from the deeper place His way of getting life done with Him. A count is
// never the goal; it is how far along the way a person has walked.
import React, { useEffect, useMemo, useState } from 'react';
import { fetchLearnerRecords } from '../lib/learner-records-sync.js';
import { fetchReadingDays } from '../lib/reading-clock.js';
import LessonsReport from './LessonsReport.jsx';
import { recordedLessonTitle } from '../lib/recorded-lesson-title.js';
import { lessonsWalked, walkedLine } from '../lib/lessons-walked.js';

const serif = { fontFamily: '"Fraunces", serif' };

// After a read that did not get through, how long before each next try.
export const WALK_RETRY_MS = Object.freeze([1500, 5000, 15000]);

export default function LessonsWalked({ userId, compact = false }) {
  const [st, setSt] = useState({ phase: 'loading', records: [], days: [], reason: '' });
  // ONE PERSON'S ROWS, TRIED AGAIN BY ITSELF (DR-2399). Darrell 2026-12-25, on
  // his son's page: "We had a lot of reading done for both kids!!!!" The read
  // asked for everyone's records, gave up once, and the page then said "No
  // lesson walked yet", which it could not know. Now it asks for this person
  // alone, tries again by itself, and says nothing about their lessons until
  // the record has answered.
  const [round, setRound] = useState(0);
  useEffect(() => {
    let alive = true;
    let timer = null;
    const attempt = async (n) => {
      let r;
      let days = [];
      // The whole report needs every try and the reading time; the one line needs neither (DR-2654).
      try { [r, days] = await Promise.all([fetchLearnerRecords({ userId, light: compact }), compact ? [] : fetchReadingDays(userId)]); } catch (e) { r = { error: e }; }
      if (!alive) return;
      const reason = r && r.error ? String(r.error.message || r.error) : ((r && r.skipped) || '');
      if (!reason) { setSt({ phase: 'ready', records: (r && r.records) || [], days, reason: '' }); return; }
      const again = n < WALK_RETRY_MS.length;
      setSt({ phase: again ? 'again' : 'failed', records: [], reason });
      if (again) timer = setTimeout(() => attempt(n + 1), WALK_RETRY_MS[n]);
    };
    setSt({ phase: 'loading', records: [], reason: '' });
    attempt(0);
    const online = () => { if (alive) setRound((v) => v + 1); };
    window.addEventListener('online', online);
    return () => { alive = false; clearTimeout(timer); window.removeEventListener('online', online); };
  }, [userId, round, compact]);
  const w = useMemo(() => (st.phase === 'ready' ? lessonsWalked(st.records, userId, { titleOf: recordedLessonTitle }) : null), [st, userId]);
  return (
    <div className="mt-1 border-l-2 border-[#E8E4DC] pl-2" data-testid="lessons-walked">
      <div className="text-[0.5625rem] uppercase tracking-wider font-semibold text-[#5A5751]">Lessons walked</div>
      <p className="text-[0.625rem] text-[#5A5751]" style={serif}>
        The goal is to be filled with Yahweh&rsquo;s perspectives, explicitly, the Highest Authority and Level, so it is easy to see from the deeper place His way of getting life done with Him. These numbers say how far along that way; they are not the goal.
      </p>
      {st.phase === 'loading' ? <p className="text-[0.625rem] text-[#5A5751]">Reading their lessons…</p> : null}
      {st.phase === 'again' || st.phase === 'failed' ? (
        <p className="text-[0.75rem] text-[#B85838]" role="status" data-testid="lessons-walked-reason">
          {st.phase === 'again' ? 'Their lessons have not come back yet. Trying again…' : 'Their lessons could not be read just now. This does not mean they read nothing.'}{' '}
          <button type="button" data-testid="lessons-walked-again" onClick={() => setRound((v) => v + 1)} className="underline py-1 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Try again now</button>
          <span className="block text-[0.625rem] text-[#5A5751]">({st.reason})</span>
        </p>
      ) : null}
      {w ? (
        <>
          <p className="text-[0.625rem] text-[#1A1815]" data-testid="lessons-walked-line">{walkedLine(w)}</p>
          {!compact && (w.counts.lessons > 0 || (st.days || []).length > 0) ? <LessonsReport userId={userId} records={st.records} days={st.days} /> : null}
        </>
      ) : null}
    </div>
  );
}
