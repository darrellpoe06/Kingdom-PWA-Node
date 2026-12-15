// The lesson pace on the Ops board (DR-1880): how many lessons landed, how
// many wait, and how long one waits to merge. Read from the pull requests the
// board already loaded; a read that failed says so and paints no number.
import React from 'react';
import { KpiDot } from './KpiDot.jsx';
import { lessonPace, plainHours, localDay, OPEN_PAGE } from '../lib/lesson-pace.js';

export default function LessonPaceStrip({ open, delivery, now, zone }) {
  const merges = delivery && delivery.ok ? delivery.merges : null;
  if (!Array.isArray(open) && !merges) {
    return (
      <p className="text-[0.625rem] text-[#5A5751] mb-2" data-testid="lesson-pace-unread">
        Lesson pace unreadable right now{delivery && delivery.notice ? ` (${delivery.notice})` : ''}.
      </p>
    );
  }
  const pace = lessonPace({ open, merges, now, zone });
  const waiting = pace.openNow;
  const kpi = waiting == null
    ? { status: 'idle', label: 'open count not read' }
    : waiting === 0
      ? { status: 'good', label: 'none waiting to merge' }
      : { status: waiting > 5 ? 'attention' : 'good', label: `${waiting}${pace.openMayBeCut ? '+' : ''} waiting to merge` };
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]" data-testid="lesson-pace">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">Lesson pace</span>
        <KpiDot status={kpi.status} label={kpi.label} />
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {pace.mergesKnown ? (
          <>
            Landed in the last 24 hours: {pace.mergedLast24h}. A lesson typically waits{' '}
            {plainHours(pace.typicalHoursToMerge)} from opened to merged
            {pace.longestHoursToMerge != null ? <> (longest {plainHours(pace.longestHoursToMerge)})</> : null}
            {pace.mergedInWindow ? <>, over {pace.mergedInWindow} lessons</> : null}
            {pace.windowStart ? <> since {localDay(pace.windowStart, zone)}</> : null}.
          </>
        ) : (
          <>Merged lessons could not be read{delivery && delivery.notice ? ` (${delivery.notice})` : ''}; no wait is shown.</>
        )}
        {pace.oldestOpenHours != null ? <> The oldest one still open has waited {plainHours(pace.oldestOpenHours)}.</> : null}
        {pace.openMayBeCut ? <> The open list came back full at {OPEN_PAGE}, so more may wait than are counted.</> : null}
      </p>
      {pace.days.length > 0 && (
        <p className="text-[0.625rem] text-[#5A5751] mt-1" data-testid="lesson-pace-days">
          Landed by day: {pace.days.map((d) => `${d.day.slice(5)} ${d.count}`).join(' · ')}
        </p>
      )}
    </div>
  );
}
