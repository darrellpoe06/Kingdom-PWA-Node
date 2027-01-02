// The student dashboard and the lesson reader. Every figure comes from the student's own rows.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go, useNav } from './nav.jsx';
import { CONTACT_EMAIL, COURSES, courseById, toolById } from './catalog.js';
import { useSession, Frame } from './Account.jsx';
import * as L from './lms.js';
import { Quiz, Certificate } from './Assess.jsx';
import ReadAloud from './ReadAloud.jsx';
import LessonText from './LessonText.jsx';
import { CHAPTER_TOOLS } from './chapterTools.js';
import Downloads from './Downloads.jsx';
import { usePaidReturn } from './paidReturn.js';

const FOCUS = 'focus:outline focus:outline-2';
const SAVE_EVERY = 15; // seconds of playback between position saves

const Bar = ({ pct, label }) => (
  <div className="pa-bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
    <i style={{ width: `${pct}%` }} />
  </div>
);

const SignIn = ({ title }) => (
  <Frame title={title} lead="Sign in to continue.">
    <p className="pa-row">
      <Go to="login" className="pa-btn pa-btn-red">
        Sign in
      </Go>
    </p>
  </Frame>
);

const Said = ({ result }) => (
  <p role="status" className={result && !result.ok ? 'pa-said pa-said-no' : 'pa-said'}>
    {result?.message || ''}
  </p>
);

const PAID = {
  waiting: 'Thank you. We are waiting for Square to confirm your payment. This page updates by itself.',
  paid: 'Payment received. Your purchase is below.',
  late: `Square has not confirmed the payment yet. Reload this page in a few minutes, or write to ${CONTACT_EMAIL}.`,
};

export function Dashboard() {
  const session = useSession();
  const [lib, setLib] = useState(null);
  const user = session?.user;
  const uid = user?.id;
  const paid = usePaidReturn(uid);
  useEffect(() => {
    if (!uid) return undefined;
    let on = true;
    L.loadLibrary(supabase, user).then((r) => on && setLib(r));
    return () => {
      on = false;
    };
  }, [uid, paid]); // eslint-disable-line react-hooks/exhaustive-deps
  if (session === undefined) return <Frame title="My courses" lead="One moment…" />;
  if (!session) return <SignIn title="My courses" />;
  const mine = lib?.ok ? COURSES.filter((c) => lib.held.includes(c.id) || lib.lessons.some((l) => l.course_id === c.id)) : [];
  return (
    <section className="pa-sec">
      <div className="pa-wrap">
        <h1 className="pa-h2">My courses</h1>
        {paid && (
          <p role="status" className="pa-demo">
            {PAID[paid]}
          </p>
        )}
        <div className="pa-rule" />
        {!lib && <p role="status">Loading your courses…</p>}
        {lib && !lib.ok && <Said result={lib} />}
        {lib?.ok && !mine.length && <p className="pa-lead">You do not have a course yet.</p>}
        <div className="pa-grid pa-grid-tight">
          {mine.map((c) => {
            const lessons = lib.lessons.filter((l) => l.course_id === c.id);
            const next = L.resumeAt(lessons, lib.progress);
            const pct = L.percent(lessons, lib.progress);
            return (
              <article key={c.id} className="pa-card" style={{ borderTop: `3px solid ${c.accent}` }}>
                <h2 style={{ fontSize: '1.15rem' }}>{c.title}</h2>
                {lessons.length ? (
                  <>
                    <Bar pct={pct} label={`${c.title} progress`} />
                    <p className="pa-muted">{pct}% complete</p>
                    {next && (
                      <Go to="lesson" id={next.id} className="pa-btn pa-btn-red">
                        Continue learning
                      </Go>
                    )}
                    {lib.held.includes(c.id) ? (
                      <Certificate courseId={c.id} issued={lib.certificates.find((x) => x.course_id === c.id)} ready={pct === 100} />
                    ) : (
                      <p className="pa-muted">Free preview. Enroll to open the whole course.</p>
                    )}
                    <ul className="pa-list">
                      {lessons.map((l) => (
                        <li key={l.id}>
                          {lib.progress.some((p) => p.lesson_id === l.id && p.completed_at) ? '✓ ' : ''}
                          <Go to="lesson" id={l.id}>
                            {l.title}
                          </Go>
                          {l.status === 'draft' ? ' (draft)' : ''}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="pa-muted">Lessons are not published yet.</p>
                )}
              </article>
            );
          })}
        </div>
        <Downloads key={paid === 'paid' ? 'paid' : 'held'} />
        <p className="pa-row">
          <Go to="account">My account</Go>
        </p>
      </div>
    </section>
  );
}

function Media({ file, captions, start, onTime, player }) {
  const last = useRef(start);
  const Tag = file.kind === 'video' ? 'video' : 'audio';
  return (
    <Tag
      ref={player}
      controls
      preload="metadata"
      src={file.url}
      crossOrigin="anonymous"
      style={{ width: '100%' }}
      controlsList={file.downloadable ? undefined : 'nodownload'}
      onLoadedMetadata={(e) => {
        if (start > 0 && start < e.currentTarget.duration) e.currentTarget.currentTime = start;
      }}
      onTimeUpdate={(e) => {
        const t = e.currentTarget.currentTime;
        if (Math.abs(t - last.current) >= SAVE_EVERY) {
          last.current = t;
          onTime(t);
        }
      }}
      onPause={(e) => onTime(e.currentTarget.currentTime)}
    >
      {captions.map((c) => (
        <track key={c.id} kind="captions" src={c.url} srcLang="en" label="English" default />
      ))}
    </Tag>
  );
}

function Notes({ user, lessonId, first, player }) {
  const [notes, setNotes] = useState(first);
  const [text, setText] = useState('');
  const [said, setSaid] = useState(null);
  const refresh = async () => {
    const r = await L.loadNotes(supabase, user, lessonId);
    if (r.ok) setNotes(r.notes);
  };
  const add = async (e) => {
    e.preventDefault();
    const r = await L.addNote(supabase, user, lessonId, { body: text });
    setSaid(r);
    if (r.ok) {
      setText('');
      await refresh();
    }
  };
  const mark = async () => {
    const at = player.current?.currentTime;
    const r = await L.addNote(supabase, user, lessonId, { kind: 'bookmark', body: at > 0 ? L.bookmarkAt(at) : 'This lesson' });
    setSaid(r);
    if (r.ok) await refresh();
  };
  const jump = (seconds) => {
    if (player.current) player.current.currentTime = seconds;
  };
  const remove = async (id) => {
    const r = await L.removeNote(supabase, user, id);
    if (r.ok) await refresh();
    else setSaid(r);
  };
  return (
    <div className="pa-form">
      <h2 style={{ fontSize: '1.15rem', margin: 0 }}>My notes and bookmarks</h2>
      <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={mark}>
        Bookmark this spot
      </button>
      <ul className="pa-list">
        {notes.map((n) => (
          <li key={n.id}>
            {n.kind === 'bookmark' && L.secondsOf(n.body) != null ? (
              <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={() => jump(L.secondsOf(n.body))}>
                Go to {n.body.slice(3)}
              </button>
            ) : (
              <span>{n.kind === 'bookmark' ? `Bookmark: ${n.body}` : n.body}</span>
            )}{' '}
            <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={() => window.confirm('Delete this note?') && remove(n.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <form className="pa-form" onSubmit={add}>
        <label className="pa-field" htmlFor="note">
          <span>New note</span>
          <textarea id="note" rows={4} maxLength={L.NOTE_MAX} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className={`pa-btn pa-btn-line ${FOCUS}`}>
          Save note
        </button>
        <Said result={said} />
      </form>
    </div>
  );
}

export function Lesson() {
  const session = useSession();
  const { id } = useNav();
  const [state, setState] = useState(null);
  const [done, setDone] = useState(false);
  const [said, setSaid] = useState(null);
  const user = session?.user;
  const uid = user?.id;
  const player = useRef(null);
  useEffect(() => {
    if (!uid || !id) return undefined;
    let on = true;
    setState(null);
    setSaid(null);
    L.loadLesson(supabase, user, id).then((r) => {
      if (!on) return;
      setState(r);
      setDone(Boolean(r.progress?.completed_at));
    });
    return () => {
      on = false;
    };
  }, [uid, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const onTime = useCallback((t) => user && L.savePosition(supabase, user, id, t).then((r) => r.ok || setSaid(r)), [uid, id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (session === undefined) return <Frame title="Lesson" lead="One moment…" />;
  if (!session) return <SignIn title="Lesson" />;
  if (!state) return <Frame title="Lesson" lead={id ? 'Loading…' : 'Choose a lesson from your courses.'} />;
  if (!state.ok) return <Frame title="Lesson" lead={state.message} />;
  const { lesson, files } = state;
  const captions = files.filter((f) => f.kind === 'captions');
  const mark = async () => {
    const r = await L.setComplete(supabase, user, id, !done);
    if (r.ok) setDone(!done);
    setSaid(r.ok ? { ok: true, message: done ? 'Marked not complete.' : 'Marked complete.' } : r);
  };
  return (
    <section className="pa-sec">
      <div className="pa-wrap">
        <p className="pa-row">
          <Go to="dashboard">Back to my courses</Go>
        </p>
        <p className="pa-eyebrow">
          {courseById(lesson.course_id)?.title} · Chapter {lesson.chapter}
        </p>
        <h1 className="pa-h2">{lesson.title}</h1>
        <div className="pa-rule" />
        {files
          .filter((f) => f.kind === 'video' || f.kind === 'audio')
          .map((f) => (
            <Media key={f.id} player={player} file={f} captions={captions} start={state.progress?.position_seconds || 0} onTime={onTime} />
          ))}
        <ReadAloud key={lesson.id} text={lesson.body} />
        {state.missingFiles && <p className="pa-said pa-said-no">Some files for this lesson could not be opened. Reload to try again.</p>}
        <LessonText key={`text-${id}`} body={lesson.body} user={user} lessonId={id} />
        {files
          .filter((f) => f.kind === 'document')
          .map((f, i) => (
            <p key={f.id}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="pa-btn pa-btn-line">
                Open document {i + 1}
              </a>
            </p>
          ))}
        <button type="button" className={`pa-btn pa-btn-red ${FOCUS}`} onClick={mark}>
          {done ? 'Mark as not complete' : 'Mark as complete'}
        </button>
        <Said result={said} />
        <Quiz key={`quiz-${id}`} lessonId={id} />
        {(CHAPTER_TOOLS[lesson.chapter] || []).length > 0 && (
          <>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 0 }}>Calculators for this chapter</h2>
            <p className="pa-row">
              {CHAPTER_TOOLS[lesson.chapter].map((tool) => (
                <Go key={tool} to="tool" id={tool} className="pa-btn pa-btn-line">
                  {toolById(tool).name}
                </Go>
              ))}
            </p>
          </>
        )}
        <nav className="pa-row" aria-label="Lessons before and after">
          {state.previous && (
            <Go to="lesson" id={state.previous.id} className="pa-btn pa-btn-line">
              Previous: {state.previous.title}
            </Go>
          )}
          {state.next && (
            <Go to="lesson" id={state.next.id} className="pa-btn pa-btn-red">
              Next: {state.next.title}
            </Go>
          )}
        </nav>
        <Notes key={id} user={user} lessonId={id} first={state.notes} player={player} />
      </div>
    </section>
  );
}
