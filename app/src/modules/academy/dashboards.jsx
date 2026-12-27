// Design previews only. Every figure on these two pages is made up and says so;
// neither page reads or writes any record.
import React from 'react';
import { Go } from './nav.jsx';
import { COURSES } from './catalog.js';

const Demo = ({ children }) => (
  <p className="pa-demo" role="note">
    <strong>DEMONSTRATION DATA.</strong> {children}
  </p>
);
const Bar = ({ pct, label }) => (
  <div className="pa-bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
    <i style={{ width: `${pct}%` }} />
  </div>
);
const SAMPLE_PROGRESS = [62, 25, 0, 0, 0];
const SHELVES = [
  'My Digital Books',
  'My Audiobooks',
  'My Worksheets',
  'My Financial Tools',
  'My Property Analyses',
  'My Notes',
  'My Certificates',
  'My Account',
];

export function StudentDashboard() {
  const overall = Math.round(SAMPLE_PROGRESS.reduce((a, b) => a + b, 0) / SAMPLE_PROGRESS.length);
  const first = COURSES[0];
  return (
    <section className="pa-sec">
      <div className="pa-wrap">
        <Demo>The student, the progress and the completed lessons are examples. Nothing is saved yet, so “Continue Learning” does not resume.</Demo>
        <h1 className="pa-h2" style={{ marginTop: '1.5rem' }}>
          Welcome, Sample Student
        </h1>
        <div className="pa-rule" />
        <div className="pa-cols pa-cols-wide">
          <div className="pa-card pa-frame">
            <p className="pa-eyebrow">Continue Learning</p>
            <h2 style={{ fontSize: '1.4rem' }}>{first.chapters[4].title}</h2>
            <p className="pa-muted">{first.title} · Chapter 5</p>
            <ul className="pa-list" style={{ paddingLeft: 0 }}>
              {first.chapters[4].lessons.slice(0, 4).map((l, i) => (
                <li key={l}>
                  {i < 2 ? '✓ Complete: ' : i === 2 ? '▶ You stopped here: ' : ''}
                  {l}
                </li>
              ))}
            </ul>
            <Go to="course" id={first.id} className="pa-btn pa-btn-red">
              Resume Lesson
            </Go>
          </div>
          <div className="pa-card pa-center">
            <p className="pa-eyebrow">Overall Course Progress</p>
            <p className="pa-kpi" style={{ fontSize: '3rem' }}>
              {overall}%
            </p>
            <Bar pct={overall} label="Overall course progress (sample)" />
            <p className="pa-muted">Sample figure</p>
          </div>
        </div>
        <h2 style={{ margin: '2.5rem 0 0' }}>My Courses</h2>
        <div className="pa-grid pa-grid-tight" style={{ marginTop: '1rem' }}>
          {COURSES.map((c, i) => (
            <article key={c.id} className="pa-card" style={{ '--accent': c.accent, borderTop: `3px solid ${c.accent}` }}>
              <p className="pa-course-no">COURSE {c.no}</p>
              <h3 style={{ fontSize: '1.05rem' }}>{c.title}</h3>
              <div className="pa-push">
                <Bar pct={SAMPLE_PROGRESS[i]} label={`${c.title} progress (sample)`} />
              </div>
              <p className="pa-muted">{SAMPLE_PROGRESS[i]}% complete (sample)</p>
            </article>
          ))}
        </div>
        <div className="pa-grid pa-grid-tight">
          {SHELVES.map((s) => (
            <article key={s} className="pa-card">
              <h3 style={{ fontSize: '1.05rem' }}>{s}</h3>
              <span className="pa-badge">Not yet active</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const KPIS = [
  ['Total registered students', '120'],
  ['Paying students', '45'],
  ['Course sales', '52'],
  ['Book sales', '30'],
  ['Monthly revenue', '$1,000'],
  ['Annual revenue', '$12,000'],
];
const AREAS = [
  'Product management',
  'Pricing management',
  'Student management',
  'Course content management',
  'Discount codes',
  'Refund management',
  'Marketing and advertising analytics',
  'Email communications',
];

export function AdminDashboard() {
  return (
    <section className="pa-sec">
      <div className="pa-wrap">
        <Demo>These are not business results. No students have registered through the Academy and no sales have been made.</Demo>
        <h1 className="pa-h2" style={{ marginTop: '1.5rem' }}>
          Academy Administration
        </h1>
        <div className="pa-rule" />
        <div className="pa-grid pa-grid-tight" style={{ marginTop: 0 }}>
          {KPIS.map(([label, value]) => (
            <article key={label} className="pa-card">
              <span className="pa-badge">Sample</span>
              <p className="pa-kpi">{value}</p>
              <p className="pa-muted">{label}</p>
            </article>
          ))}
        </div>
        <h2 style={{ marginTop: '2.5rem' }}>Course completion rates (sample)</h2>
        {COURSES.map((c, i) => (
          <div key={c.id} style={{ marginTop: '1rem' }}>
            <p className="pa-muted">
              {c.title}: {[40, 55, 30, 20, 35][i]}% (sample)
            </p>
            <Bar pct={[40, 55, 30, 20, 35][i]} label={`${c.title} completion (sample)`} />
          </div>
        ))}
        <div className="pa-grid pa-grid-tight">
          {AREAS.map((a) => (
            <article key={a} className="pa-card">
              <h3 style={{ fontSize: '1.05rem' }}>{a}</h3>
              <span className="pa-badge">Not yet active</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
