// The pieces more than one Academy page shows: course cards, the complete
// package, tools, books and questions.
import React from 'react';
import { Motif, Cover } from './art.jsx';
import { Go } from './nav.jsx';
import { LAUNCHED } from './launch.js';
import { BOOKS, COMPLETE, COURSES, INDIVIDUAL_VALUE, money } from './catalog.js';

export function Heading({ eyebrow, title, lead, center = true, level = 2 }) {
  const H = `h${level}`;
  return (
    <div className={center ? 'pa-center' : undefined}>
      {eyebrow && <p className="pa-eyebrow">{eyebrow}</p>}
      <H className="pa-h2">{title}</H>
      <div className="pa-rule" />
      {lead && <p className="pa-lead">{lead}</p>}
    </div>
  );
}

export function CourseCards() {
  return (
    <div className="pa-grid">
      {COURSES.map((c) => (
        <article key={c.id} className="pa-card pa-course" style={{ '--accent': c.accent }}>
          <div className="pa-course-art">
            <p className="pa-course-no">COURSE {c.no}</p>
            <Motif name={c.motif} />
          </div>
          <div className="pa-course-body">
            <h3 style={{ fontSize: '1.4rem' }}>{c.title}</h3>
            <p className="pa-price">
              {money(c.price)} <small>{LAUNCHED ? c.range : `Proposed price · ${c.range}`}</small>
            </p>
            <p className="pa-muted">{c.description}</p>
            <ul className="pa-list">
              {c.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Go to="course" id={c.id} className="pa-btn pa-btn-line pa-push" aria-label={`View Course ${c.no}: ${c.title}`}>
              View Course
            </Go>
          </div>
        </article>
      ))}
    </div>
  );
}

export function CompletePackage() {
  return (
    <div className="pa-feature">
      <Heading eyebrow="From Property to Prosperity" title="The Complete Academy Experience" />
      <div className="pa-cols">
        <ul className="pa-list">
          {COMPLETE.includes.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="pa-center">
          <p className="pa-muted">
            Individual Course Value: <span className="pa-was">{money(INDIVIDUAL_VALUE)}</span>
          </p>
          <p className="pa-price" style={{ fontSize: '3rem', margin: '0.5rem 0 1.25rem' }}>
            {money(COMPLETE.price)} <small>{LAUNCHED ? 'Complete Academy price' : 'Proposed Complete Academy price'}</small>
          </p>
          <div className="pa-row">
            <Go to="enroll" id="complete" className="pa-btn pa-btn-red">
              Enroll in the Complete Academy
            </Go>
          </div>
          {!LAUNCHED && (
            <p className="pa-muted" style={{ marginTop: '1rem', fontSize: '0.8125rem' }}>
              Proposed package. Not yet for sale.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ToolCards({ tools }) {
  return (
    <div className="pa-grid pa-grid-tight">
      {tools.map((t) => (
        <article key={t.id} className="pa-card">
          <h3 style={{ fontSize: '1.1rem' }}>{t.name}</h3>
          <p className="pa-muted">{t.text}</p>
          <Go to="tool" id={t.id} className="pa-btn pa-btn-line">
            Open
          </Go>
        </article>
      ))}
    </div>
  );
}

export function BookCards() {
  return (
    <div className="pa-grid pa-grid-tight">
      {BOOKS.filter((b) => !b.later).map((b) => (
        <article key={b.id} className="pa-card pa-center">
          <Cover kind={b.short} />
          <h3 style={{ fontSize: '1.1rem' }}>{b.name}</h3>
          <p className="pa-price">{money(b.price)}</p>
          <Go to="enroll" id={b.id} className="pa-btn pa-btn-line pa-push">
            Order
          </Go>
        </article>
      ))}
    </div>
  );
}

export function Faq({ items }) {
  return (
    <div style={{ maxWidth: '52rem', margin: '2rem auto 0' }}>
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <div className="pa-muted">{f.a}</div>
        </details>
      ))}
    </div>
  );
}
