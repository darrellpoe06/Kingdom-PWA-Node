// The people a lesson came from, on the lesson's page (DR-2341). Each one is heard, then the
// Word is read around it; how their trade runs; who it agrees with or goes against; and the
// link to go hear them. Nothing shows where a lesson has no record yet.
import React from 'react';
import { peopleOf, peopleByAge, saidOf, lessonName, lessonLink, heardAcross, HOW, STANDS, stoodOn, notFoundIn, notFoundSays } from '../lib/lesson-people.js';

const SERIF = { fontFamily: '"Fraunces", serif' };
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold';
const FOLD = 'min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const LINK = 'inline-flex items-center min-h-[44px] underline text-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]';

/** The way across: from a course lesson to the living lesson a person spoke in, and back (DR-2450). Nothing where there is none. */
export function HeardAcross({ lesson }) {
  const { from, to } = lesson ? heardAcross(lesson.id) : { from: [], to: [] };
  if (!from.length && !to.length) return null;
  return (
    <section className="my-4 border border-[#E8E4DC] bg-white p-3 text-left" data-testid="heard-across" aria-label="The people in this lesson, elsewhere">
      <h3 className={H}>{from.length ? 'Hear them in their own lesson' : 'Use what they told us'}</h3>
      <ul>
        {from.map((l) => (
          <li key={l.id}>
            <a className={LINK} href={l.href}>
              {l.who.join(' and ')}, {l.label}
            </a>
          </li>
        ))}
        {to.map((l) => (
          <li key={l.id}>
            <a className={LINK} href={l.href}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function LessonPeople({ lesson, withGrownUp = false, record = peopleOf(lesson) }) {
  if (!record) return null;
  const { here: heart, now: inThis } = peopleByAge(lesson, 'adult');
  const points = record.people.flatMap((p) => p.said.map((s) => ({ p, s })));
  const now = withGrownUp || !heart ? points : points.filter(({ s }) => inThis.includes(s));
  const later = points.filter((x) => !now.includes(x));
  const people = (list) =>
    [...new Set(list.map((x) => x.p))].map((p) => (
      <section key={p.name} data-testid="lesson-person">
        <h4 className="text-base font-bold">{p.name}</h4>
        {p.who && <p className="text-sm text-[#5A5751]">{p.who}</p>}
        {list
          .filter((x) => x.p === p)
          .map(({ s }) => (
            <div key={s.point} className="mt-2 border-l-2 border-[#5A6E3D] pl-3">
              <p>{saidOf(s, p.name)}</p>
              {stoodOn(s) && (
                <p className="mt-2 text-[#5A5751]" data-testid="lesson-record">
                  <strong>{STANDS[s.real.stands]}</strong> {s.real.known}
                  {!s.real.settled && ' This is one source so far, so it is not settled.'}{' '}
                  {s.real.from.map((f) => (
                    <a key={f.url} className={`${LINK} mr-3`} href={f.url} target="_blank" rel="noopener noreferrer">
                      {f.title}
                    </a>
                  ))}
                </p>
              )}
              {s.word && <p className="mt-2">{s.word}</p>}
            </div>
          ))}
      </section>
    ));
  const works = record.works && (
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
  );
  const b = record.before;
  const before = b && (
    <section data-testid="lesson-before" className="border border-[#5A6E3D] p-3">
      <h4 className="text-base font-bold">Before you walk in</h4>
      <p className="mt-1 font-semibold">Signs to look for</p>
      <ul className="list-disc pl-5">
        {b.signs.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p className="mt-2 font-semibold">What to do</p>
      <ul className="list-disc pl-5">
        {b.do.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p className="mt-2">
        <strong>The choice you will face.</strong> {b.choice}
      </p>
      <p className="mt-2">{b.word}</p>
    </section>
  );
  const body = (
    <div className="space-y-4 text-[0.9375rem] leading-relaxed text-[#1A1815]" style={SERIF}>
      {people(now)}
      {later.length > 0 && (
        <details data-testid="lesson-people-more">
          <summary className={FOLD}>Part 2: more of what they said</summary>
          <div className="space-y-4">{people(later)}</div>
        </details>
      )}
      {works &&
        (withGrownUp ? (
          works
        ) : (
          <details>
            <summary className={FOLD}>How it works: {record.works.subject}</summary>
            {works}
          </details>
        ))}
      {before}
      {notFoundIn(record) > 0 && <p className="text-sm text-[#5A5751]">{notFoundSays(notFoundIn(record))}</p>}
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
