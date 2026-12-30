// The lessons a class made itself: begin one, go on with one, open one, show it to the room (DR-2449).
import React, { useEffect, useRef, useState } from 'react';
import { begun, blankLesson, draftHere, keepDraft, widerWords, namesIn } from '../../lib/class-lesson.js';
import { decideQuestion, putLessonAway, recordReads, saveLesson } from '../../lib/church-class-sync.js';
import { relayThought } from '../../lib/agent-inbox-sync.js';
import { BANDS } from '../../lib/church-class.js';
import LessonMaker from './LessonMaker.jsx';
import { LessonPage, ShowTheLesson } from './LessonPage.jsx';
import { Btn, Card, Note, Say, many } from './ui.jsx';

/** What a child or a parent sees: the lessons the teacher said are ready. */
export function LessonsToRead({ c }) {
  const [open, setOpen] = useState('');
  const ready = (c.lessons || []).filter((l) => l.state === 'ready');
  if (!ready.length) return null;
  return (
    <Card title="Lessons our class made">
      {ready.map((l) => (
        <div key={l.id} className="space-y-3">
          <Btn className="w-full text-left" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? '' : l.id)}>
            {l.title}
          </Btn>
          {open === l.id && <LessonPage l={l} />}
        </div>
      ))}
    </Card>
  );
}

function OneLesson({ l, c, day, hereIds, act, onChange, onShow, send }) {
  const [sure, setSure] = useState(false);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const key = `class-${l.id}`;
  const left = hereIds.filter((id) => !c.reads.some((r) => r.studentId === id && r.lessonId === key && r.readOn === day));
  const names = namesIn(l, c.students);
  const ask = async () => {
    setBusy(true);
    let ok;
    try {
      const band = (BANDS.find((b) => b.key === c.band) || {}).label;
      const r = await send({ body: widerWords(l, band), tags: ['lesson'], source: 'class-lesson' });
      ok = !!(r && r.ok);
    } catch {
      ok = false;
    }
    setBusy(false);
    setSure(false);
    setSaid(ok ? 'Sent. It waits for approval before anyone outside the class sees it.' : 'That did not send. Check the connection and tap it again.');
  };
  return (
    <div className="space-y-3 border border-[#E8E4DC] p-3">
      <LessonPage l={l} />
      <div className="flex gap-2 flex-wrap">
        <Btn main onClick={onShow}>
          Show it to the class
        </Btn>
        <Btn onClick={onChange}>Change it</Btn>
        {left.length > 0 && (
          <Btn
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await act(
                () =>
                  recordReads(
                    c.id,
                    { lessonId: key, title: l.title },
                    day,
                    left.map((id) => ({ id, score: null }))
                  ),
                `Saved for ${many(left.length, 'child', 'children')}.`
              );
              setBusy(false);
            }}
          >
            We did this one: {many(left.length, 'child', 'children')} here
          </Btn>
        )}
        <Btn disabled={busy} onClick={() => setSure(true)}>
          Ask for it to be for everyone
        </Btn>
        <Btn disabled={busy} onClick={() => act(() => putLessonAway(l.id), 'Put away. It is kept.')}>
          Put it away
        </Btn>
      </div>
      {sure && (
        <div className="border border-[#B85838] p-3 space-y-2">
          <p className="text-sm text-[#1A1815]">
            This sends the lesson to be looked at for the whole church. What the class came to see stays here in the class.
            {names.length > 0 && ` It says ${names.join(' and ')}. If that is a child in this class, change it first.`}
          </p>
          <div className="flex gap-2 flex-wrap">
            <Btn main disabled={busy} onClick={ask}>
              Send it
            </Btn>
            <Btn disabled={busy} onClick={() => setSure(false)}>
              Not now
            </Btn>
          </div>
        </div>
      )}
      <Note>{said}</Note>
    </div>
  );
}

export default function ClassLessons({
  c,
  me = null,
  day,
  hereIds = [],
  act,
  asked = null,
  onAskedDone,
  save = saveLesson,
  decide = decideQuestion,
  send = relayThought,
}) {
  const [draft, setDraft] = useState(null);
  const [open, setOpen] = useState('');
  const [show, setShow] = useState(null);
  const [said, setSaid] = useState('');
  const [toss, setToss] = useState(false);
  const waiting = draftHere(me, c.id);
  const box = useRef(null);
  const start = (d) => {
    setSaid('');
    setDraft(d);
    setTimeout(() => box.current && box.current.scrollIntoView && box.current.scrollIntoView({ block: 'start' }), 0);
  };
  // A question the children asked opens the maker with that question in it, and never writes over a lesson half made.
  useEffect(() => {
    if (!asked) return;
    const kept = draftHere(me, c.id);
    if (begun(kept) && kept.questionId !== asked.id) {
      start(kept);
      setSaid('You had a lesson half made, so here it is. Finish it or save it, then tap the question again.');
    } else start(begun(kept) ? kept : blankLesson({ question: asked.question, questionId: asked.id }));
    if (onAskedDone) onAskedDone();
  }, [asked]); // eslint-disable-line react-hooks/exhaustive-deps

  const keep = async (d, state) => {
    let r;
    try {
      r = await save(c.id, d, state);
    } catch {
      r = { ok: false };
    }
    if (!r.ok) return r;
    keepDraft(me, c.id, null);
    if (state === 'ready' && d.questionId) await decide(d.questionId, 'lesson', me).catch(() => {});
    setDraft(null);
    setOpen(state === 'ready' ? r.lesson.id : '');
    await act(
      async () => ({ ok: true }),
      state === 'ready' ? 'The lesson is ready for your class.' : 'Saved. You can go on with it from any phone you sign in on.'
    );
    return r;
  };
  const lessons = c.lessons || [];
  const ready = lessons.filter((l) => l.state === 'ready');
  const working = lessons.filter((l) => l.state === 'working');
  const away = lessons.filter((l) => l.state === 'put-away');
  return (
    <div ref={box} style={{ scrollMarginTop: '5rem' }}>
      {draft ? (
        <>
          <Note>{said}</Note>
          <LessonMaker c={c} me={me} start={draft} onKeep={keep} onClose={() => setDraft(null)} />
        </>
      ) : (
        <Card title="Lessons our class makes" data-testid="class-lessons">
          <Say>Turn what your class asked into a lesson, the Word first. Only this class sees it.</Say>
          {begun(waiting) ? (
            <Btn main onClick={() => start(waiting)}>
              Go on with “{waiting.title || waiting.question || 'the lesson you began'}”
            </Btn>
          ) : null}
          {begun(waiting) && !toss && <Btn onClick={() => setToss(true)}>Start over instead</Btn>}
          {begun(waiting) && toss && (
            <div className="border border-[#B85838] p-3 space-y-2">
              <p className="text-sm text-[#1A1815]">
                {waiting.id
                  ? 'Let go of what you changed on this phone? The lesson as it was last saved stays.'
                  : 'Let go of this one? It was never saved, so it cannot be brought back.'}
              </p>
              <div className="flex gap-2 flex-wrap">
                <Btn
                  onClick={() => {
                    keepDraft(me, c.id, null);
                    setToss(false);
                  }}
                >
                  Yes, let it go
                </Btn>
                <Btn main onClick={() => setToss(false)}>
                  Keep it
                </Btn>
              </div>
            </div>
          )}
          {!begun(waiting) && (
            <Btn main onClick={() => start(blankLesson())}>
              Make a lesson
            </Btn>
          )}
          {c.lessons === null && <Say>The lessons already made could not be read just now. You can still begin one.</Say>}
          {working
            .filter((l) => !waiting || waiting.id !== l.id)
            .map((l) => (
              <Btn key={l.id} className="w-full text-left" onClick={() => start(blankLesson(l))} disabled={begun(waiting)}>
                Still making: {l.title}
              </Btn>
            ))}
          {ready.map((l) => (
            <div key={l.id} className="space-y-2">
              <Btn className="w-full text-left" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? '' : l.id)}>
                {l.title}
              </Btn>
              {open === l.id && (
                <OneLesson
                  l={l}
                  c={c}
                  day={day}
                  hereIds={hereIds}
                  act={act}
                  send={send}
                  onShow={() => setShow(l)}
                  onChange={() => {
                    if (begun(waiting) && waiting.id !== l.id) {
                      start(waiting);
                      setSaid('You had a lesson half made, so here it is. Finish it or save it, then change the other one.');
                    } else start(blankLesson(l));
                  }}
                />
              )}
            </div>
          ))}
          {away.length > 0 && (
            <details>
              <summary className="min-h-[44px] flex items-center text-sm text-[#5A5751] cursor-pointer">Put away ({away.length})</summary>
              <div className="space-y-2">
                {away.map((l) => (
                  <Btn key={l.id} className="w-full text-left" disabled={begun(waiting)} onClick={() => start(blankLesson({ ...l, state: 'working' }))}>
                    {l.title}
                  </Btn>
                ))}
              </div>
            </details>
          )}
        </Card>
      )}
      {show && <ShowTheLesson l={show} onClose={() => setShow(null)} />}
    </div>
  );
}
