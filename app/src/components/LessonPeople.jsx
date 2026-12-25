// The people a lesson came from, on the lesson's page (DR-2341). Each one is heard, then the
// Word is read around it; how their trade runs; who it agrees with or goes against; and the
// link to go hear them. Nothing shows where a lesson has no record yet.
import React from 'react';
import { peopleOf, saidOf, lessonName, lessonLink, HOW } from '../lib/lesson-people.js';

const SERIF = { fontFamily: '"Fraunces", serif' };
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold';
const LINK = 'inline-flex items-center min-h-[44px] underline text-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]';

export default function LessonPeople({ lesson, withGrownUp = false, record = peopleOf(lesson) }) {
  if (!record) return null;
  const body = (
    <div className="space-y-4 text-[0.9375rem] leading-relaxed text-[#1A1815]" style={SERIF}>
      {record.people.map((p) => (
        <section key={p.name} data-testid="lesson-person">
          <h4 className="text-base font-bold">{p.name}</h4>
          {p.who && <p className="text-sm text-[#5A5751]">{p.who}</p>}
          {p.said.map((s, i) => (
            <div key={i} className="mt-2 border-l-2 border-[#5A6E3D] pl-3">
              <p>{saidOf(s)}</p>
              {s.word && <p className="mt-2">{s.word}</p>}
            </div>
          ))}
        </section>
      ))}
      {record.works && (
        <section data-testid="lesson-works">
          <h4 className="text-base font-bold">How it works: {record.works.subject}</h4>
          <p>{record.works.how}</p>
          {record.works.crooked && (
            <p className="mt-2">
              <strong>Where it goes crooked.</strong> {record.works.crooked}
            </p>
          )}
          {record.works.straight && (
            <p className="mt-2">
              <strong>Doing it right.</strong> {record.works.straight}
            </p>
          )}
          <p className="mt-2">{record.works.word}</p>
        </section>
      )}
      {(record.meets || []).map((m) => (
        <p key={m.lesson} data-testid="lesson-meets">
          <strong>
            {HOW[m.how]} what {m.name} said
          </strong>{' '}
          in{' '}
          <a className={LINK} href={lessonLink(m.lesson)}>
            {lessonName(m.lesson)}
          </a>
          . {m.why}
        </p>
      ))}
      {(record.sources || [])
        .filter((s) => s.link)
        .map((s) => (
          <p key={s.link} className="text-sm">
            <a className={LINK} href={s.link} target="_blank" rel="noopener noreferrer">
              Go hear it yourself: {s.title || s.maker || 'the original'}
            </a>
          </p>
        ))}
    </div>
  );
  if (withGrownUp) {
    return (
      <details className="my-4 border border-[#E8E4DC] bg-white p-3" data-testid="lesson-people">
        <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
          What the people said (read it with a grown-up)
        </summary>
        {body}
      </details>
    );
  }
  return (
    <section className="my-4 border border-[#E8E4DC] bg-white p-3" aria-label="What the people said" data-testid="lesson-people">
      <h3 className={H}>What the people said, and the Word around it</h3>
      {body}
    </section>
  );
}
