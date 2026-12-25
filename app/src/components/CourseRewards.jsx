// =============================================================================
// CourseRewards — each reward opens what it stands for, or what it still needs
// (DR-2271)
// =============================================================================
// Darrell, 2026-12-23, over his crowns: "These should be clickable links to test
// on the ones that give the rewards!!" A crown opens its course. A course read in
// full opens the exam still to pass. The crowns still to earn come first, soonest to
// last, each opening its next step. On someone else's record they are names, not doors.
import React from 'react';
import RecordMark from './RecordMark.jsx';
import { courseAwards } from '../lib/course-pace.js';
import { CROWN_VERSES } from '../lib/course-crowns.js';
import { leftFor, crownsInOrder, nextStepFor } from '../lib/course-rewards.js';

const FIRST = 5; // on the page; the rest open below, in the same order
// A NAME IS NEVER BROKEN APART (DR-2374): the name keeps room for whole words, and
// when the next step does not fit beside it, the step takes the line below.
const ROW = 'w-full min-h-[44px] flex flex-wrap items-center gap-x-2 gap-y-1 border border-[#C9A227] px-3 py-2 text-left text-sm text-[#1A1815]';

export default function CourseRewards({ standing, courseLessonIds = {}, nameOf, onExam = null, onRead = null, onCourse = null }) {
  const byKey = new Map(standing.courses.map((c) => [c.courseKey, c]));
  const row = (courseKey, mark, extra = {}) => {
    const course = byKey.get(courseKey);
    const step = nextStepFor(course, courseLessonIds[courseKey]);
    const left = leftFor(course);
    const go = {
      exam: onExam && (() => onExam(courseKey, step.lessonId)),
      read: onRead && (() => onRead(courseKey, step.lessonId)),
      course: onCourse && (() => onCourse(courseKey)),
    }[step.kind];
    const does = { exam: 'Take the exam', read: 'Read the next lesson', course: 'Open the course' }[step.kind];
    const inside = (
      <>
        <RecordMark name={mark} size={1.2} />
        <span className="grow shrink basis-[min(12rem,calc(100%_-_3rem))] min-w-0 break-words">
          <span className={go ? 'underline underline-offset-2' : ''}>{nameOf(courseKey)}</span>
          {left ? <span className="block text-xs text-[#5A5751]">{left}</span> : null}
        </span>
        <span className="ml-auto max-w-full text-right text-xs font-semibold text-[#5A5751]">{left ? (go ? `${does} →` : '') : '100%'}</span>
        {extra.label ? <span className="sr-only">: {extra.label}</span> : null}
      </>
    );
    return (
      <li key={courseKey} data-award={extra.award} data-kind={extra.kind} data-course={courseKey} data-step={step.kind} title={extra.title}>
        {go ? (
          <button type="button" onClick={go} className={`${ROW} focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]`}>
            {inside}
          </button>
        ) : (
          <div className={ROW}>{inside}</div>
        )}
      </li>
    );
  };
  const earned = courseAwards(standing).filter((a) => a.kind !== 'book');
  const next = crownsInOrder(standing).map((c) => row(c.courseKey, c.readInFull ? 'book' : 'target', c.readInFull ? { award: 'book', kind: 'book' } : {}));
  const head = 'text-[0.625rem] uppercase tracking-wider text-[#5A5751] mb-1';
  return (
    <>
      {next.length > 0 && (
        <div className="mb-3" data-testid="next-crowns">
          <div className={head}>Next crowns, soonest first</div>
          <ol className="space-y-1.5">{next.slice(0, FIRST)}</ol>
          {next.length > FIRST && (
            <details className="mt-1.5">
              <summary className="cursor-pointer min-h-[44px] flex items-center text-sm underline underline-offset-2 text-[#1A1815]">
                Show the other {next.length - FIRST}, in order
              </summary>
              <ol className="space-y-1.5">{next.slice(FIRST)}</ol>
            </details>
          )}
        </div>
      )}
      <div className="mb-2" data-testid="course-awards">
        <div className={head}>
          Courses rewarded: {standing.coursesComplete} {standing.coursesComplete === 1 ? 'crown' : 'crowns'} ({standing.coursesUnderstood} at 100%),{' '}
          {standing.coursesRead} read in full
        </div>
        <ul className="space-y-1.5">
          {earned.map((a) => row(a.courseKey, a.award, { ...a, title: `${a.label}. “${CROWN_VERSES[a.kind].text}” (${CROWN_VERSES[a.kind].ref}, KJV)` }))}
        </ul>
      </div>
    </>
  );
}
