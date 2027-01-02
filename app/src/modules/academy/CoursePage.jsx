import React from 'react';
import { Motif } from './art.jsx';
import { Go } from './nav.jsx';
import { LAUNCHED } from './launch.js';
import { money, toolById } from './catalog.js';
import { Heading, ToolCards, Faq } from './blocks.jsx';

export default function CoursePage({ course: c }) {
  const worksheets = c.chapters.flatMap((ch) => ch.worksheets.map((w) => ({ ch: ch.n, w })));
  const faqs = [
    { q: 'What does this program cover?', a: `${c.range} of From Property to Prosperity: ${c.chapters.map((ch) => ch.title).join('; ')}.` },
    { q: 'Can I enroll today?', a: LAUNCHED ? 'Yes. Choose “Enroll in this Course”.' : 'Not yet. This is a preview; enrollment and payments are not active.' },
    { q: 'Is this individualized advice?', a: 'No. It is general education. Consult qualified professionals about your own circumstances.' },
  ];
  return (
    <div style={{ '--accent': c.accent }}>
      <section className="pa-hero" style={{ paddingBlock: 'clamp(2.5rem,7vw,5rem)' }}>
        <div className="pa-wrap pa-center">
          <div style={{ color: c.accent, width: '8rem', margin: '0 auto' }}>
            <Motif name={c.motif} />
          </div>
          <p className="pa-hero-over">COURSE {c.no}</p>
          <h1 style={{ fontSize: 'clamp(2rem,5.5vw,3.5rem)' }}>{c.title}</h1>
          <p className="pa-lead" style={{ marginTop: '1.25rem' }}>
            {c.description}
          </p>
          <p className="pa-price" style={{ margin: '1.25rem 0' }}>
            {money(c.price)} <small>{LAUNCHED ? c.range : `Proposed price · ${c.range}`}</small>
          </p>
          <div className="pa-row">
            <Go to="enroll" id={c.id} className="pa-btn pa-btn-red">
              Enroll in this Course
            </Go>
            <Go to="courses" className="pa-btn pa-btn-line">
              All Courses
            </Go>
          </div>
        </div>
      </section>

      <section className="pa-sec pa-alt">
        <div className="pa-wrap pa-cols">
          <div>
            <h2 className="pa-h2">What you will learn</h2>
            <div className="pa-rule" />
            <ul className="pa-list">
              {c.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="pa-h2">Who it is for</h2>
            <div className="pa-rule" />
            <p className="pa-muted">{c.audience}</p>
            {!LAUNCHED && (
              <>
                <h3 style={{ margin: '1.5rem 0 .5rem', fontSize: '1.2rem' }}>Course preview</h3>
                <div className="pa-demo">Preview video and sample lesson are not produced yet.</div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="pa-sec">
        <div className="pa-wrap">
          <Heading
            title="Chapter and lesson breakdown"
            lead={`Chapter titles and lesson headings are taken from the book.${LAUNCHED ? '' : ' The lessons themselves are not published yet.'}`}
          />
          <div style={{ margin: '2rem 0 0' }}>
            {c.chapters.map((ch, i) => (
              <details key={ch.n} open={i === 0}>
                <summary>
                  Chapter {ch.n}: {ch.title}
                </summary>
                <div>
                  {ch.subtitle && (
                    <p className="pa-muted" style={{ marginBottom: '.5rem' }}>
                      <em>{ch.subtitle}</em>
                    </p>
                  )}
                  <ul className="pa-list">
                    {ch.lessons.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pa-sec pa-alt">
        <div className="pa-wrap">
          <Heading title="Included worksheets and tools" />
          {worksheets.length > 0 && (
            <div style={{ columns: '18rem', columnGap: '2rem' }}>
              <ul className="pa-list">
                {worksheets.map(({ ch, w }) => (
                  <li key={`${ch}-${w}`} style={{ breakInside: 'avoid' }}>
                    {w} <small>(Ch. {ch})</small>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ToolCards tools={c.tools.map(toolById).filter(Boolean)} />
        </div>
      </section>

      <section className="pa-sec">
        <div className="pa-wrap pa-center">
          <Heading title="Course questions" />
          <div style={{ textAlign: 'left' }}>
            <Faq items={faqs} />
          </div>
          <div className="pa-row" style={{ marginTop: '2.5rem' }}>
            <Go to="enroll" id={c.id} className="pa-btn pa-btn-red">
              Enroll in this Course
            </Go>
          </div>
        </div>
      </section>
    </div>
  );
}
