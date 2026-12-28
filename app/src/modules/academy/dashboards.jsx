// Design preview only. Every figure on this page is made up and says so; it reads and writes no record.
import React from 'react';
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
