// Six steps from a question to a lesson, one on the screen at a time, for a teacher with the class around them (DR-2449).
import React, { useEffect, useState } from 'react';
import { MOST, STEPS, keepDraft, lessonsOn, namesIn, openPassage, passageName, stillNeeds } from '../../lib/class-lesson.js';
import { lessonBook } from '../../lib/ask-ari.js';
import { Passage } from './LessonPage.jsx';
import { Btn, Card, FIELD, Note, Say } from './ui.jsx';

function Field({ label, value, onChange, max, rows = 1, placeholder }) {
  const P = { className: FIELD, value, maxLength: max, placeholder, onChange: (e) => onChange(e.target.value) };
  return (
    <label className="block text-sm text-[#1A1815]">
      {label}
      {rows > 1 ? <textarea rows={rows} {...P} /> : <input {...P} />}
    </label>
  );
}

function Lines({ label, items, most, onChange, placeholder, more }) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  return (
    <div className="space-y-2">
      {items.map((x, i) => (
        <div key={i} className="flex gap-2">
          <textarea
            rows={2}
            className={FIELD}
            maxLength={MOST.line}
            value={x}
            aria-label={`${label} ${i + 1}`}
            placeholder={placeholder}
            onChange={(e) => set(i, e.target.value)}
          />
          <Btn aria-label={`Take out ${label.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
            ✕
          </Btn>
        </div>
      ))}
      {items.length < most && <Btn onClick={() => onChange([...items, ''])}>{more}</Btn>}
    </div>
  );
}

/** What our own lessons hold on the question. Offered, never put in by itself. */
function useOurLessons(question, band, book) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let live = true;
    setGot(null);
    if (!question.trim()) return undefined;
    book(band)
      .then((index) => live && setGot(lessonsOn(index, question)))
      .catch(() => live && setGot({ passages: [], things: [] }));
    return () => {
      live = false;
    };
  }, [question, band, book]);
  return got;
}

function WordStep({ d, set, ours }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async (what) => {
    setSaid('');
    if (!passageName(what)) return setSaid('That is not a passage I can find. Try John 3:16-18 or Psalm 23.');
    setBusy(true);
    const r = await openPassage(what);
    setBusy(false);
    if (!r.ok) return setSaid(r.reason);
    if (d.word.includes(r.name)) return setSaid(`${r.name} is already here.`);
    set({ word: [...d.word, r.name] });
    setText('');
    return undefined;
  };
  const offer = ours ? ours.passages.map((p) => passageName(p)).filter((p) => p && !d.word.includes(p)) : [];
  return (
    <>
      {d.word.map((w) => (
        <div key={w} className="space-y-2">
          <Passage name={w} />
          <Btn onClick={() => set({ word: d.word.filter((x) => x !== w) })}>Take out {w}</Btn>
        </div>
      ))}
      {d.word.length < MOST.word && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim() && !busy) add(text);
          }}
        >
          <input className={FIELD} value={text} aria-label="A passage" placeholder="John 3:16-18, or Psalm 23" onChange={(e) => setText(e.target.value)} />
          <button
            type="submit"
            disabled={!text.trim() || busy}
            className="shrink-0 min-h-[44px] px-3 bg-[#1A1815] text-white text-sm disabled:opacity-60 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            Open it
          </button>
        </form>
      )}
      <Note>{said}</Note>
      {offer.length > 0 && d.word.length < MOST.word && (
        <div className="space-y-2">
          <Say>Passages our lessons open on this question. Read one before you choose it.</Say>
          <div className="flex gap-2 flex-wrap">
            {offer.map((p) => (
              <Btn key={p} disabled={busy} onClick={() => add(p)}>
                {p}
              </Btn>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function FoundStep({ d, set, ours }) {
  const put = (i, patch) => set({ found: d.found.map((f, j) => (j === i ? { ...f, ...patch } : f)) });
  const offer = ours ? ours.things.filter((t) => !d.found.some((f) => f.says === t.says)) : [];
  return (
    <>
      {d.found.map((f, i) => (
        <div key={i} className="border border-[#E8E4DC] p-3 space-y-2">
          <Field label="What is true about it" rows={3} max={MOST.line} value={f.says} onChange={(says) => put(i, { says })} />
          <Field label="Who says so" max={MOST.who} value={f.who} placeholder="A book, a person, a website and its date" onChange={(who) => put(i, { who })} />
          <Btn onClick={() => set({ found: d.found.filter((_, j) => j !== i) })}>Take this out</Btn>
        </div>
      ))}
      {d.found.length < MOST.found && <Btn onClick={() => set({ found: [...d.found, { says: '', who: '' }] })}>Add another</Btn>}
      {offer.length > 0 && d.found.length < MOST.found && (
        <div className="space-y-2">
          <Say>Our own lessons say this. Tap one to use it.</Say>
          {offer.map((t) => (
            <Btn key={t.says} className="w-full text-left" onClick={() => set({ found: [...d.found.filter((f) => f.says || f.who), t] })}>
              {t.says} <i>{t.who}</i>
            </Btn>
          ))}
        </div>
      )}
      <Say>Two people saying the same thing is stronger than one. Keep each child’s own story out of it.</Say>
    </>
  );
}

export default function LessonMaker({ c, me = null, start, onKeep, onClose, book = lessonBook }) {
  const [d, setD] = useState(start);
  const [at, setAt] = useState(start.id ? STEPS.length : 0);
  const [kept, setKept] = useState(true);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  // Looked up once the question is settled, not at every letter.
  const [settled, setSettled] = useState(start.question);
  const ours = useOurLessons(settled, c.band, book);
  const set = (patch) => {
    const next = { ...d, ...patch };
    setD(next);
    setKept(keepDraft(me, c.id, next));
  };
  const go = (n) => {
    setSaid('');
    setSettled(d.question);
    setAt(n);
  };
  const needs = stillNeeds(d);
  const names = namesIn(d, c.students);
  const save = async (state) => {
    if (busy) return;
    setBusy(true);
    setSaid('');
    const r = await onKeep(d, state);
    if (!r.ok) {
      setBusy(false);
      setSaid(
        kept
          ? 'That did not save to the church yet. It is safe on this phone. Check the connection and tap it again.'
          : 'That did not save. Stay on this page, check the connection and tap it again.'
      );
    }
  };
  const step = STEPS[at];
  return (
    <Card title={step ? `${at + 1}. ${step.title}` : 'Look it over'} data-testid="lesson-maker">
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="The steps">
        {[...STEPS, { key: 'end', title: 'Look it over' }].map((s, i) => (
          <button
            key={s.key}
            type="button"
            aria-label={`${i + 1}. ${s.title}`}
            aria-current={i === at ? 'step' : undefined}
            onClick={() => go(i)}
            className={`min-h-[44px] text-sm border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] ${i === at ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#C9BFA8]'}`}
          >
            {i < STEPS.length ? i + 1 : '✓'}
          </button>
        ))}
      </div>
      {step && <Say>{step.way}</Say>}
      {step?.key === 'ask' && (
        <>
          <Field label="Our question" rows={3} max={MOST.question} value={d.question} onChange={(question) => set({ question })} />
          <Field
            label="A short name for the lesson"
            max={MOST.title}
            value={d.title}
            placeholder="It can wait until the end"
            onChange={(title) => set({ title })}
          />
        </>
      )}
      {step?.key === 'word' && <WordStep d={d} set={set} ours={ours} />}
      {step?.key === 'found' && <FoundStep d={d} set={set} ours={ours} />}
      {step?.key === 'talk' && (
        <>
          <Lines label="Question" items={d.talk} most={MOST.talk} more="Add a question" onChange={(talk) => set({ talk })} />
          <Field label="What we came to see" rows={5} max={MOST.said} value={d.said} onChange={(said2) => set({ said: said2 })} />
          <Say>Families in this class can read this. Leave out names.</Say>
        </>
      )}
      {step?.key === 'live' && <Field label="This week we will" rows={3} max={MOST.live} value={d.live} onChange={(live) => set({ live })} />}
      {step?.key === 'teach' && (
        <Lines
          label="They can tell"
          items={d.teach}
          most={MOST.teach}
          more="Add another"
          placeholder="Tell someone at home why we pray."
          onChange={(teach) => set({ teach })}
        />
      )}
      {!step && (
        <>
          <Field label="The name of the lesson" max={MOST.title} value={d.title} onChange={(title) => set({ title })} />
          {needs.length > 0 && (
            <div className="space-y-2">
              <Say>It still needs:</Say>
              <div className="flex gap-2 flex-wrap">
                {needs.map((n) => (
                  <Btn key={n.say} onClick={() => go(n.step)}>
                    {n.say}
                  </Btn>
                ))}
              </div>
            </div>
          )}
          {names.length > 0 && (
            <Note>It says {names.join(' and ')}. If that is a child in this class, take the name out. If it is someone in the Word, leave it.</Note>
          )}
          <Btn main disabled={busy || needs.length > 0} className="w-full" onClick={() => save('ready')}>
            I have read it, and it is ready for my class
          </Btn>
        </>
      )}
      <Note>{said}</Note>
      <div className="flex gap-2 flex-wrap">
        {at > 0 && <Btn onClick={() => go(at - 1)}>Back</Btn>}
        {step && (
          <Btn main onClick={() => go(at + 1)}>
            Next
          </Btn>
        )}
        <Btn disabled={busy} onClick={() => save('working')}>
          {d.state === 'ready' ? 'Save, and take it back from the class for now' : 'Save and finish later'}
        </Btn>
        <Btn onClick={onClose}>Close</Btn>
      </div>
      <Say>{kept ? 'Kept on this phone as you write.' : 'This phone is not keeping it as you write, so save before you leave.'}</Say>
    </Card>
  );
}
