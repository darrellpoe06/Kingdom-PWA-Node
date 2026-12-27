// =============================================================================
// InstitutePath — why the Word is the foundation, and the path to a certificate (DR-2432)
// =============================================================================
// Darrell 2026-12-27: people should look forward to ministry training and be able to see the foundations, how the Word
// is used to create the courses, and why it matters as the foundation; and the core that must be passed should be
// mapped out and measured in a way that makes sense to someone who wants a certificate from the Church of the Living God.
//
// Every number here is counted from lib/institute-core.js and from the reader's own passed tests. The path says
// "proposed" until the office records the Bishop's approval.
import React, { useMemo, useState } from 'react';
import {
  coreLessonIds,
  coreProgress,
  coreStanding,
  CORE_VERSION,
  FOUNDATION,
  HOW_A_COURSE_IS_MADE,
  WHY_MINISTRY,
  WHY_THE_WORD,
} from '../../lib/institute-core.js';
import { lessonHere } from '../../lib/lesson-here.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#CFA63C]';
const day = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
};

function Verse({ quote, verse }) {
  return (
    <p className="ip-verse">
      “{quote}” <cite>{verse}</cite>
    </p>
  );
}

function Stage({ stage, n, titles, openFirst }) {
  return (
    <details className="ip-stage" data-testid={`institute-path-${stage.key}`} {...(openFirst ? { open: true } : {})}>
      <summary className={FOCUS}>
        <span className="is-rec-what">
          <b>
            {n}. {stage.title}
          </b>
          <small>{stage.blurb}</small>
        </span>
        <span className="is-rec-pct">
          {stage.passed} of {stage.total}
          <span className="sr-only"> tests passed</span>
        </span>
      </summary>
      <ul className="is-rec-list">
        {stage.lessons.map(({ id, passed }) => {
          const l = titles.get(id);
          return (
            <li key={id}>
              <a className={FOCUS} href={lessonHere({ courseKey: l && l.courseKey, lessonId: id, course: l && l.courseRef })}>
                <span className={passed ? 'is-rec-tick' : 'is-rec-tick ip-todo'} aria-hidden="true">
                  {passed ? '✓' : ''}
                </span>
                <span className="is-rec-what">
                  <b>{(l && l.title) || id}</b>
                  {l && l.course && <small>{l.course}</small>}
                </span>
                <span className="is-rec-pct">{passed ? 'Passed' : 'Open'}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export default function InstitutePath({
  programs = [],
  titles = new Map(),
  passed = new Set(),
  signedIn = false,
  cores = [],
  isOffice = false,
  bishop = 'the Bishop',
  busy = false,
  onApprove = null,
}) {
  const [pick, setPick] = useState((programs[0] && programs[0].key) || '');
  const program = programs.find((p) => p.key === pick) || programs[0] || null;
  const p = useMemo(() => (program ? coreProgress(program.key, passed) : null), [program, passed]);
  if (!program || !p) return null;
  const row = cores.find((c) => c.program_key === program.key) || null;
  const standing = coreStanding(program.key, row);
  const next = p.next ? titles.get(p.next) : null;
  const pct = p.total ? Math.floor((p.passed / p.total) * 100) : 0;
  const firstOpen = p.stages.findIndex((s) => !s.done);
  return (
    <div className="lc-stack" data-testid="institute-path">
      <section className="lc-card" aria-labelledby="ip-why-h">
        <h3 id="ip-why-h" className="lc-h3">
          Why the Word is the foundation
        </h3>
        {WHY_THE_WORD.map((w) => (
          <div key={w.title} className="ip-point">
            <b className="lc-prog-t">{w.title}</b>
            <p className="lc-p">{w.body}</p>
            <Verse quote={w.quote} verse={w.ref} />
          </div>
        ))}
      </section>

      <section className="lc-card" aria-labelledby="ip-how-h">
        <h3 id="ip-how-h" className="lc-h3">
          How a course here is made
        </h3>
        <ol className="ip-steps">
          {HOW_A_COURSE_IS_MADE.map((s) => (
            <li key={s.title}>
              <b>{s.title}.</b> {s.body}
            </li>
          ))}
        </ol>
      </section>

      <section className="lc-card" aria-labelledby="ip-min-h">
        <h3 id="ip-min-h" className="lc-h3">
          What ministry training is for
        </h3>
        <p className="lc-p">{WHY_MINISTRY.body}</p>
        <Verse quote={WHY_MINISTRY.quote} verse={WHY_MINISTRY.ref} />
      </section>

      <section className="lc-card" aria-labelledby="ip-path-h">
        <h3 id="ip-path-h" className="lc-h3">
          The path to your certificate
        </h3>
        <p className="lc-p">
          {FOUNDATION.length} foundation courses that everyone takes, then {p.stages.length - FOUNDATION.length} more for the certificate you choose. That is{' '}
          {p.total} lessons, and each one has its own test to pass. Every other lesson stays open to you, as much as you want.
        </p>
        <div className="lc-inst-btns" role="group" aria-label="Choose a certificate">
          {programs.map((q) => (
            <button
              key={q.key}
              type="button"
              aria-pressed={q.key === program.key}
              onClick={() => setPick(q.key)}
              className={`lc-btn ${q.key === program.key ? 'lc-btn-gold' : 'lc-btn-ghost'} ${FOCUS}`}
              data-testid={`institute-path-pick-${q.key}`}
            >
              {q.title}
            </button>
          ))}
        </div>
        <p className="lc-notice ip-standing" data-testid="institute-path-standing">
          {standing === 'approved'
            ? `Approved by the church office on ${day(row.approved_at)}. A certificate is earned on exactly these lessons.`
            : standing === 'changed'
              ? `The list below was updated after the office approved an earlier one. The approved one of ${row.lesson_ids.length} lessons stands until the new one is approved.`
              : `Proposed. It becomes the requirement when ${bishop} approves it.`}
        </p>
        <p className="ip-count" data-testid="institute-path-count">
          <b>
            {p.passed} of {p.total}
          </b>{' '}
          tests passed
        </p>
        <div
          className="ip-bar"
          role="progressbar"
          aria-label={`${program.title} certificate`}
          aria-valuemin={0}
          aria-valuemax={p.total}
          aria-valuenow={p.passed}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
        {!signedIn && <p className="lc-small mt-2">Sign in so that every test you pass is kept on your own account.</p>}
        {p.next ? (
          <a
            className={`lc-btn lc-btn-gold ip-next ${FOCUS}`}
            href={lessonHere({ courseKey: next && next.courseKey, lessonId: p.next, course: next && next.courseRef })}
            data-testid="institute-path-next"
          >
            {p.passed ? 'Next lesson' : 'Start here'}: {(next && next.title) || p.next}
          </a>
        ) : (
          <p className="lc-p">Every test on this path is passed. Well done. The church office issues the certificate.</p>
        )}
        <div className="ip-stages">
          {p.stages.map((s, i) => (
            <Stage key={`${program.key}-${s.key}`} stage={s} n={i + 1} titles={titles} openFirst={i === firstOpen} />
          ))}
        </div>
        {isOffice && onApprove && standing !== 'approved' && (
          <div className="ip-office" data-testid="institute-path-office">
            <p className="lc-small">
              For the office: press this only after {bishop} has said yes to these {p.total} lessons. From then on, everyone who applies for {program.title} is
              held to them. It can be changed later, and people who already applied keep the list they started with.
            </p>
            <button
              type="button"
              disabled={busy}
              className={`lc-btn lc-btn-ghost ${FOCUS}`}
              onClick={() => onApprove({ programKey: program.key, version: CORE_VERSION, lessonIds: coreLessonIds(program.key) })}
            >
              Record the approval for {program.title}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
