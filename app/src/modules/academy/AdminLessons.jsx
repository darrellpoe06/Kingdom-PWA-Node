// Lessons, their files and quizzes. What is typed here goes to the database, never to the code repository.
import React, { useCallback, useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { COURSES } from './catalog.js';
import * as A from './admin.js';

const FOCUS = 'focus:outline focus:outline-2';
export const Said = ({ result }) => (
  <p role="status" className={result && !result.ok ? 'pa-said pa-said-no' : 'pa-said'}>
    {result?.message || ''}
  </p>
);

/** Runs one action, holds the button while it works, and keeps what was said. */
export function useAction(after) {
  const [said, setSaid] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (action) => {
    setBusy(true);
    setSaid(null);
    const r = await action();
    setSaid(r);
    setBusy(false);
    if (r.ok) await after?.();
    return r;
  };
  return { said, busy, run };
}

function LessonEditor({ lesson, onSaved }) {
  const [v, setV] = useState(lesson);
  const [quiz, setQuiz] = useState({ title: 'Check your understanding', passPct: 70, text: '' });
  const save = useAction(onSaved);
  const file = useAction();
  const make = useAction();
  const set = (k) => (e) => setV((was) => ({ ...was, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  return (
    <div className="pa-card">
      <form
        className="pa-form"
        onSubmit={(e) => {
          e.preventDefault();
          save.run(() => A.saveLesson(supabase, lesson.id, v));
        }}
      >
        <label className="pa-field">
          <span>Title</span>
          <input value={v.title} onChange={set('title')} />
        </label>
        <label className="pa-field">
          <span>Lesson text (leave a blank line between paragraphs)</span>
          <textarea rows={12} value={v.body} onChange={set('body')} />
        </label>
        <label className="pa-check">
          <input
            type="checkbox"
            checked={v.status === 'published'}
            onChange={(e) => setV((w) => ({ ...w, status: e.target.checked ? 'published' : 'draft' }))}
          />
          <span>Published: students who own the course can read it</span>
        </label>
        <label className="pa-check">
          <input type="checkbox" checked={v.free_preview} onChange={set('free_preview')} />
          <span>Free preview: any signed-in person can read it</span>
        </label>
        <button type="submit" className={`pa-btn pa-btn-red ${FOCUS}`} disabled={save.busy}>
          Save lesson
        </button>
        <Said result={save.said} />
      </form>
      <label className="pa-field">
        <span>Add audio, video, captions (vtt) or a PDF</span>
        <input
          type="file"
          accept=".mp3,.m4a,.wav,.mp4,.webm,.vtt,.pdf"
          disabled={file.busy}
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) file.run(() => A.addFile(supabase, lesson.id, chosen));
          }}
        />
      </label>
      {file.busy && <p role="status">Uploading…</p>}
      <Said result={file.said} />
      <form
        className="pa-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await make.run(() => A.createQuiz(supabase, lesson.id, quiz));
          if (r.ok) setQuiz((q) => ({ ...q, text: '' }));
        }}
      >
        <h3 style={{ margin: 0 }}>Add a quiz</h3>
        <label className="pa-field">
          <span>Quiz title</span>
          <input value={quiz.title} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} />
        </label>
        <label className="pa-field">
          <span>Pass mark (percent)</span>
          <input type="number" min="1" max="100" value={quiz.passPct} onChange={(e) => setQuiz({ ...quiz, passPct: e.target.value })} />
        </label>
        <label className="pa-field">
          <span>Questions: the question, then choices. Start the right one with * and the others with -. Blank line between questions.</span>
          <textarea rows={8} value={quiz.text} onChange={(e) => setQuiz({ ...quiz, text: e.target.value })} />
        </label>
        <button type="submit" className={`pa-btn pa-btn-line ${FOCUS}`} disabled={make.busy}>
          Publish quiz
        </button>
        <Said result={make.said} />
      </form>
    </div>
  );
}

export default function AdminLessons() {
  const [course, setCourse] = useState(COURSES[0].id);
  const [state, setState] = useState(null);
  const [open, setOpen] = useState('');
  const load = useCallback(async () => setState(await A.loadLessons(supabase, course)), [course]);
  useEffect(() => {
    setState(null);
    setOpen('');
    load();
  }, [load]);
  const create = useAction(load);
  const bulk = useAction(load);
  const lessons = state?.ok ? state.lessons : [];
  return (
    <div className="pa-form">
      <h2 style={{ margin: 0 }}>Lessons</h2>
      <label className="pa-field">
        <span>Load the whole book: choose your lesson file and your quiz file together</span>
        <input
          type="file"
          multiple
          accept=".json,application/json"
          disabled={bulk.busy}
          onChange={(e) => {
            const chosen = [...(e.target.files || [])];
            if (chosen.length) bulk.run(async () => A.loadBook(supabase, await Promise.all(chosen.map((f) => f.text()))));
          }}
        />
      </label>
      <label className="pa-field">
        <span>Load lessons from your book file (all courses at once)</span>
        <input
          type="file"
          accept=".json,application/json"
          disabled={bulk.busy}
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) bulk.run(async () => A.importLessons(supabase, await chosen.text()));
          }}
        />
      </label>
      <label className="pa-field">
        <span>Load quizzes from your quiz file, after the lessons</span>
        <input
          type="file"
          accept=".json,application/json"
          disabled={bulk.busy}
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) bulk.run(async () => A.importQuizzes(supabase, await chosen.text()));
          }}
        />
      </label>
      {bulk.busy && <p role="status">Working…</p>}
      <Said result={bulk.said} />
      <label className="pa-field">
        <span>Course</span>
        <select value={course} onChange={(e) => setCourse(e.target.value)}>
          {COURSES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      {!state && <p role="status">Loading lessons…</p>}
      {state && !state.ok && <Said result={state} />}
      {state?.ok && !lessons.length && (
        <button
          type="button"
          className={`pa-btn pa-btn-line ${FOCUS}`}
          disabled={create.busy}
          onClick={() => create.run(() => A.createOutline(supabase, course))}
        >
          Create draft lessons from the book’s section headings
        </button>
      )}
      <Said result={create.said} />
      {lessons.some((l) => l.status === 'draft' && l.body) && (
        <button
          type="button"
          className={`pa-btn pa-btn-line ${FOCUS}`}
          disabled={bulk.busy}
          onClick={() => window.confirm('Publish every lesson of this course that has text?') && bulk.run(() => A.publishCourseLessons(supabase, course))}
        >
          Publish this course’s lessons
        </button>
      )}
      <ul className="pa-list" style={{ paddingLeft: 0 }}>
        {lessons.map((l) => (
          <li key={l.id} style={{ listStyle: 'none' }}>
            <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? '' : l.id)}>
              Chapter {l.chapter}: {l.title} ({l.status})
            </button>
            {open === l.id && <LessonEditor lesson={l} onSaved={load} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
