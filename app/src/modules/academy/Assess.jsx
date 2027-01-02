// Quizzes and completion certificates. The database grades and issues (migration 0420); these screens ask.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go, useNav } from './nav.jsx';
import { Frame } from './Account.jsx';
import * as L from './lms.js';
import { testLeftOpen, useTestTaking } from '../../lib/somebody-here.js';

const FOCUS = 'focus:outline focus:outline-2';
const CREDENTIAL_NOTE = 'A certificate of completion from Poe Properties Academy. It is not an academic credential or a license.';

const Said = ({ result }) => (
  <p role="status" className={result && !result.ok ? 'pa-said pa-said-no' : 'pa-said'}>
    {result?.message || ''}
  </p>
);

function OneQuiz({ quiz }) {
  const [answers, setAnswers] = useState(() => testLeftOpen(`academy:${quiz.id}`)?.answers || {});
  const [said, setSaid] = useState(null);
  const [busy, setBusy] = useState(false);
  useTestTaking(`academy:${quiz.id}`, answers, quiz.questions.length, { done: !!said?.graded });
  const all = quiz.questions.every((q) => answers[q.id] !== undefined);
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await L.submitQuiz(supabase, quiz.id, answers);
    setSaid(r.ok ? { ok: r.data.passed, graded: true, message: `You scored ${r.data.score}%. ${r.data.passed ? 'Passed.' : `${r.data.passPct}% passes.`}` } : r);
    setBusy(false);
  };
  return (
    <form className="pa-form" onSubmit={send}>
      <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{quiz.title}</h2>
      {quiz.questions.map((q) => (
        <fieldset key={q.id} style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>{q.prompt}</legend>
          {q.choices.map((choice, i) => (
            <label key={i} className="pa-check">
              <input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))} />
              <span>{choice}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <button type="submit" className={`pa-btn pa-btn-line ${FOCUS}`} disabled={!all || busy}>
        {busy ? 'Grading…' : 'Submit answers'}
      </button>
      <Said result={said} />
    </form>
  );
}

export function Quiz({ lessonId }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    let on = true;
    L.loadQuizzes(supabase, lessonId).then((r) => on && setState(r));
    return () => {
      on = false;
    };
  }, [lessonId]);
  if (!state) return null;
  if (!state.ok) return <Said result={{ ok: false, message: `The quiz could not load. ${state.message}` }} />;
  return state.quizzes.map((q) => <OneQuiz key={q.id} quiz={q} />);
}

/** On a course card: the certificate already issued, or the button to ask for one. */
export function Certificate({ courseId, issued, ready }) {
  const [code, setCode] = useState(issued && !issued.revoked_at ? issued.verify_code : '');
  const [said, setSaid] = useState(null);
  if (issued?.revoked_at) return <p className="pa-muted">The certificate for this course was withdrawn.</p>;
  if (code)
    return (
      <Go to="verify" id={code} className="pa-btn pa-btn-line">
        View certificate
      </Go>
    );
  if (!ready) return null;
  const claim = async () => {
    const r = await L.claimCertificate(supabase, courseId);
    if (r.ok) setCode(r.data.verifyCode);
    else setSaid(r);
  };
  return (
    <>
      <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={claim}>
        Get certificate
      </button>
      <Said result={said} />
    </>
  );
}

export function Verify() {
  const { id, go } = useNav();
  const [code, setCode] = useState(id || '');
  const [found, setFound] = useState(null);
  useEffect(() => {
    if (!id) return undefined;
    let on = true;
    setFound(null);
    L.verifyCertificate(supabase, id).then((r) => on && setFound(r));
    return () => {
      on = false;
    };
  }, [id]);
  const c = found?.ok ? found.data : null;
  return (
    <Frame title="Verify a certificate">
      <form
        className="pa-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) go('verify', code.trim());
        }}
      >
        <label className="pa-field" htmlFor="code">
          <span>Certificate code</span>
          <input id="code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
        </label>
        <button type="submit" className={`pa-btn pa-btn-line ${FOCUS}`}>
          Check
        </button>
      </form>
      <div role="status">
        {id && !found && <p>Checking…</p>}
        {found && !found.ok && <p className="pa-said pa-said-no">{found.message}</p>}
        {found?.ok && !c && <p className="pa-said pa-said-no">No certificate has that code.</p>}
        {c && (
          <div className="pa-card pa-frame pa-center">
            <p className="pa-eyebrow">{c.issuedBy}</p>
            {c.revoked && <p className="pa-said pa-said-no">This certificate was withdrawn.</p>}
            <h2>{c.holderName}</h2>
            <p>completed {c.courseTitle}</p>
            <p className="pa-muted">{new Date(c.issuedAt).toLocaleDateString('en-US', { timeZone: 'America/Chicago', dateStyle: 'long' })}</p>
            <p className="pa-muted">{CREDENTIAL_NOTE}</p>
          </div>
        )}
      </div>
      {c && !c.revoked && (
        <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={() => window.print()}>
          Print
        </button>
      )}
    </Frame>
  );
}
