// Every lesson somebody opened, how long they gave it, and whether it was really read (DR-2654). Nothing is folded away: every lesson
// is listed, every way to sort and pick is on the screen.
import React, { useMemo, useState } from 'react';
import { lessonHere } from '../lib/lesson-here.js';
import { recordedLessonTitle } from '../lib/recorded-lesson-title.js';
import { pickLessons, readingReport, sayTime, sayWhen, SORTS, TESTS, VERDICTS } from '../lib/reading-report.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-[#B85838]';
const SMALL = 'text-[0.75rem] text-[#5A5751]';
const tone = (v) => (VERDICTS[v].good ? 'text-[#5A6E3D]' : VERDICTS[v].good === false ? 'text-[#B85838]' : 'text-[#5A5751]');

function Figure({ n, label, on, onPick }) {
  const body = (
    <>
      <span className="block text-[1.125rem] font-semibold text-[#1A1815]">{n}</span>
      <span className="block text-[0.6875rem] text-[#5A5751]">{label}</span>
    </>
  );
  const box = 'border px-2.5 py-1.5 text-left min-h-[44px]';
  if (!onPick) return <div className={`${box} border-[#E8E4DC]`}>{body}</div>;
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className={`${box} ${on ? 'border-[#1A1815] border-2' : 'border-[#E8E4DC]'} ${FOCUS}`}>
      {body}
    </button>
  );
}

function Pick({ label, value, onChange, options }) {
  return (
    <label className={`${SMALL} flex flex-col gap-0.5`}>
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`text-[0.8125rem] text-[#1A1815] min-h-[44px] px-2 border border-[#E8E4DC] bg-white ${FOCUS}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** The test in words: how many tries it really was, and what the first one said. */
export function testWords(l) {
  if (l.test === 'none') return 'Not tested';
  const again = l.presses > l.tries ? `, the button pressed ${l.presses} times` : '';
  if (l.tries <= 1) return `Test ${l.best}%${l.tries ? ' on the first try' : ''}${again}`;
  return `Test ${l.best}% best of ${l.tries} tries, the first ${l.first}%${again}`;
}

export default function LessonsReport({ userId, records, days }) {
  const report = useMemo(() => readingReport(records, days, { userId, titleOf: recordedLessonTitle }), [records, days, userId]);
  const [by, setBy] = useState({ verdict: '', test: '', course: '', level: '', sort: 'newest' });
  const set = (k) => (v) => setBy((b) => ({ ...b, [k]: v }));
  const tap = (patch) =>
    setBy((b) => ({ ...b, ...(Object.entries(patch).every(([k, v]) => b[k] === v) ? Object.fromEntries(Object.keys(patch).map((k) => [k, ''])) : patch) }));
  const f = report.figures;
  const shown = pickLessons(report.lessons, by);
  const counted = (key, words) => {
    const m = new Map();
    for (const l of report.lessons) m.set(l[key], (m.get(l[key]) || 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]).map(([value, n]) => ({ value, label: `${words(value)} (${n})` }));
  };
  const all = { value: '', label: `All (${f.lessons})` };
  return (
    <div data-testid="lessons-report" className="mt-1.5">
      {days === null ? (
        <p className="text-[0.75rem] text-[#B85838]" role="status">
          Their reading time could not be read just now. Everything else here is from the record.
        </p>
      ) : null}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <Figure n={f.lessons} label="lessons opened" on={!by.verdict && !by.test} onPick={() => setBy((b) => ({ ...b, verdict: '', test: '' }))} />
        <Figure n={f.timed ? sayTime(f.seconds) : 'Not yet'} label={f.timed ? `in ${f.timed} timed lessons` : 'time kept from January 1, 2027'} />
        <Figure n={f.read} label="read it through" on={by.verdict === 'read'} onPick={() => tap({ verdict: 'read' })} />
        <Figure
          n={report.lessons.filter((l) => l.verdict === 'answers').length}
          label="went to the answers"
          on={by.verdict === 'answers'}
          onPick={() => tap({ verdict: 'answers' })}
        />
        <Figure
          n={report.lessons.filter((l) => l.verdict === 'skim').length}
          label="too fast to have read it"
          on={by.verdict === 'skim'}
          onPick={() => tap({ verdict: 'skim' })}
        />
        <Figure n={f.unknown} label="reading not measured" on={by.verdict === 'unknown'} onPick={() => tap({ verdict: 'unknown' })} />
        <Figure n={f.understood} label={`understood, of ${f.tested} tested`} on={by.test === 'understood'} onPick={() => tap({ test: 'understood' })} />
        <Figure n={f.firstTry} label="all right on the first try" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 mt-1.5">
        <Pick label="Sort" value={by.sort} onChange={set('sort')} options={SORTS.map((s) => ({ value: s.key, label: s.label }))} />
        <Pick label="Reading" value={by.verdict} onChange={set('verdict')} options={[all, ...counted('verdict', (v) => VERDICTS[v].label)]} />
        <Pick label="Test" value={by.test} onChange={set('test')} options={[all, ...counted('test', (v) => TESTS[v])]} />
        <Pick label="Course" value={by.course} onChange={set('course')} options={[all, ...counted('courseKey', (v) => v.replace(/-/g, ' '))]} />
        <Pick label="Level" value={by.level} onChange={set('level')} options={[all, ...counted('level', (v) => v)]} />
      </div>
      <p className={`${SMALL} mt-1.5`} role="status" data-testid="lessons-report-count">
        {shown.length === report.lessons.length ? `All ${shown.length} lessons` : `${shown.length} of ${report.lessons.length} lessons`}
      </p>
      <ul>
        {shown.map((l) => (
          <li
            key={`${l.courseKey}/${l.lessonId}`}
            className="border-t border-[#E8E4DC] py-2"
            data-testid="lessons-walked-row"
            data-verdict={l.verdict}
            data-test={l.test}
          >
            <a
              href={lessonHere({ courseKey: l.courseKey, lessonId: l.lessonId })}
              className={`text-[0.8125rem] font-semibold underline text-[#1A1815] ${FOCUS}`}
            >
              {l.title}
            </a>
            {/* The time first: it is what was asked. */}
            <span className="block text-[0.8125rem] font-semibold text-[#1A1815]" data-testid="lesson-time">
              {l.seconds ? sayTime(l.seconds) : 'Time not kept'}
              {l.seconds && l.need ? <span className="font-normal">. It takes about {sayTime(l.need)} to read</span> : null}
            </span>
            <span className={`block text-[0.8125rem] font-semibold ${tone(l.verdict)}`}>
              {VERDICTS[l.verdict].label}: <span className="font-normal">{l.why}</span>
            </span>
            <span className={`block ${SMALL}`}>
              {testWords(l)}
              {l.test === 'understood' ? '. Understood' : ''}
              {l.listened > 0 ? `. ${sayTime(l.listened)} of it read aloud` : ''}
            </span>
            <span className={`block ${SMALL}`}>
              {sayWhen(l.lastAt)} · {l.level} · {l.courseKey.replace(/-/g, ' ')}
              {l.finished ? ' · marked finished' : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
