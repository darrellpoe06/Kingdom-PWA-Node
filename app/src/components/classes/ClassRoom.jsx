// A teacher's class: who is here, what we read, how each child is growing, who to call.
import React, { useState } from 'react';
import { COMES_BY, PARENT_YES, churchDay, classTogether, whoToCall, teachAgain, earnedHonors } from '../../lib/church-class.js';
import { markHere, recordReads, takeBackRead, giveHonor, takeBackHonor, addStudent, changeStudent, eraseStudent } from '../../lib/church-class-sync.js';
import MarkALesson from './MarkALesson.jsx';
import ChildCard from './ChildCard.jsx';
import ClassLessons from './ClassLessons.jsx';
import { TogetherLine, HonorList, ShowTheClass, ShowButton } from './Together.jsx';
import { Btn, Card, FIELD, Note, Say, many } from './ui.jsx';

/** What a teacher gave credit for, then what the record itself earned, by first name. Only good work is ever here. */
export function classHonors(c) {
  const given = [...c.honors]
    .sort((a, b) => (a.on < b.on ? 1 : -1))
    .slice(0, 20)
    .map((h) => ({ name: c.students.find((s) => s.id === h.studentId)?.name, words: h.words }));
  const earned = c.students.flatMap((s) => earnedHonors(c.reads.filter((r) => r.studentId === s.id)).map((words) => ({ name: s.name, words })));
  return [...given.filter((h) => h.name), ...earned];
}

function Options({ label, value, list, onChange }) {
  return (
    <label className="block text-sm text-[#1A1815]">
      {label}
      <select className={FIELD} value={value} onChange={(e) => onChange(e.target.value)}>
        {list.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function AddChild({ onAdd }) {
  const [f, setF] = useState({ name: '', comesBy: 'van', parentYes: 'sent' });
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Card title="Add a child">
      <form
        className="space-y-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (f.name.trim() && (await onAdd(f))) set('name')('');
        }}
      >
        <input
          className={FIELD}
          value={f.name}
          maxLength={40}
          onChange={(e) => set('name')(e.target.value)}
          placeholder="First name, and one letter if two share it"
          aria-label="The child's first name"
        />
        <Options label="How they come" value={f.comesBy} list={COMES_BY} onChange={set('comesBy')} />
        <Options label="Their parent said yes" value={f.parentYes} list={PARENT_YES} onChange={set('parentYes')} />
        <button
          type="submit"
          disabled={!f.name.trim()}
          className="w-full min-h-[44px] bg-[#1A1815] text-white text-sm disabled:opacity-60 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        >
          Add to the class
        </button>
      </form>
      <Say>No account or phone is needed. Keep it to a first name: no last names, health or family matters here.</Say>
    </Card>
  );
}

function Child({ c, s, office, people, act }) {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState('');
  const [sure, setSure] = useState(false);
  const mine = (rows) => rows.filter((r) => r.studentId === s.id);
  const honors = mine(c.honors);
  return (
    <li className="border border-[#E8E4DC]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full min-h-[48px] px-3 text-left text-base text-[#1A1815] flex justify-between items-center focus:outline focus:outline-2 focus:outline-[#B85838]"
      >
        <b>{s.name}</b>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="p-3 space-y-3 border-t border-[#E8E4DC]">
          <ChildCard student={s} reads={mine(c.reads)} marks={mine(c.marks)} honors={honors} onTakeBack={(r) => act(() => takeBackRead(r.id), 'Taken back.')} />
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (words.trim() && (await act(() => giveHonor(c.id, s.id, words, churchDay()), `Honor given to ${s.name}.`))) setWords('');
            }}
          >
            <input
              className={FIELD}
              maxLength={160}
              value={words}
              onChange={(e) => setWords(e.target.value)}
              placeholder="Give credit: what did they do well?"
              aria-label={`Give ${s.name} credit`}
            />
            <button
              type="submit"
              disabled={!words.trim()}
              className="shrink-0 min-h-[44px] px-3 bg-[#1A1815] text-white text-sm disabled:opacity-60 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
            >
              Give
            </button>
          </form>
          {honors.map((h) => (
            <Btn key={h.id} onClick={() => act(() => takeBackHonor(h.id), 'Taken back.')}>
              Take back “{h.words}”
            </Btn>
          ))}
          <Options label="How they come" value={s.comesBy} list={COMES_BY} onChange={(v) => act(() => changeStudent(s.id, { comes_by: v }), 'Saved.')} />
          <Options
            label="Their parent said yes"
            value={s.parentYes}
            list={PARENT_YES}
            onChange={(v) => act(() => changeStudent(s.id, { parent_yes: v }), 'Saved.')}
          />
          {office && (
            <>
              {[
                ['The child’s own sign-in', 'user_id', s.userId],
                ['Their parent’s sign-in', 'guardian_user_id', s.guardianId],
              ].map(([label, col, value]) => (
                <Options
                  key={col}
                  label={label}
                  value={value || ''}
                  list={[{ key: '', label: 'None' }, ...people.map((p) => ({ key: p.userId, label: p.name }))]}
                  onChange={(v) => act(() => changeStudent(s.id, { [col]: v || null }), 'Saved.')}
                />
              ))}
              <Say>With a sign-in, what the child reads in the app counts here, and a parent sees this one child.</Say>
            </>
          )}
          <div className="flex gap-2 flex-wrap">
            <Btn onClick={() => act(() => changeStudent(s.id, { active: false }), `${s.name} is off the list. The record is kept.`)}>Take off the list</Btn>
            {office && !sure && <Btn onClick={() => setSure(true)}>Erase this record</Btn>}
          </div>
          {office && sure && (
            <div className="border border-[#B85838] p-3 space-y-2">
              <p className="text-sm text-[#1A1815]">Erase everything kept about {s.name}: every lesson, score and honor? It cannot be brought back.</p>
              <div className="flex gap-2">
                <Btn onClick={() => act(() => eraseStudent(s.id), 'Erased.')}>Yes, erase it</Btn>
                <Btn main onClick={() => setSure(false)}>
                  Keep it
                </Btn>
              </div>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export default function ClassRoom({ c, office = false, people = [], act, note = '', me = null, asked = null, onAskedDone }) {
  const [day, setDay] = useState(churchDay());
  const [show, setShow] = useState(false);
  const here = new Set(c.marks.filter((m) => m.day === day && m.present).map((m) => m.studentId));
  const together = classTogether(c);
  const honors = classHonors(c);
  const call = whoToCall(c);
  const again = teachAgain(c);
  return (
    <div className="space-y-3" data-testid="class-room">
      <Card title={c.name}>
        <Say>{[c.meets, many(c.students.length, 'child', 'children'), c.teachers.map((t) => t.name).join(', ')].filter(Boolean).join(' · ')}</Say>
        <TogetherLine t={together} />
        <HonorList honors={honors.slice(0, 5)} />
        <ShowButton onClick={() => setShow(true)} />
        <Note>{note}</Note>
      </Card>
      {c.students.length > 0 && (
        <>
          <Card title="Who is here">
            <label className="block text-sm text-[#1A1815]">
              Class day
              <input type="date" className={FIELD} value={day} max={churchDay()} onChange={(e) => e.target.value && setDay(e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {c.students.map((s) => (
                <Btn key={s.id} on={here.has(s.id)} aria-pressed={here.has(s.id)} onClick={() => act(() => markHere(c.id, s.id, day, !here.has(s.id)), '')}>
                  {here.has(s.id) ? '✓ ' : ''}
                  {s.name}
                </Btn>
              ))}
            </div>
            <Say>{here.size ? `${here.size} of ${c.students.length} here.` : 'Tap each child as they come in.'}</Say>
          </Card>
          <MarkALesson
            band={c.band}
            students={c.students}
            hereIds={c.students.filter((s) => here.has(s.id)).map((s) => s.id)}
            onSave={(l, kids) => act(() => recordReads(c.id, l, day, kids), `Saved for ${many(kids.length, 'child', 'children')}.`)}
          />
        </>
      )}
      <ClassLessons
        c={c}
        me={me}
        day={day}
        hereIds={c.students.filter((s) => here.has(s.id)).map((s) => s.id)}
        act={act}
        asked={asked}
        onAskedDone={onAskedDone}
      />
      {call.length > 0 && (
        <Card title="Give them a call">
          <ul className="space-y-1">
            {call.map((s) => (
              <li key={s.id} className="text-sm text-[#1A1815]">
                <b>{s.name}</b>: {s.lastSeen ? `not seen in ${s.days} days` : `added ${s.days} days ago, not seen yet`}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {again.length > 0 && (
        <Card title="Worth teaching again">
          <ul className="space-y-1">
            {again.slice(0, 5).map((l) => (
              <li key={l.lessonId} className="text-sm text-[#1A1815]">
                {l.title || 'A lesson'}: {l.children} children, {l.average}% together
              </li>
            ))}
          </ul>
        </Card>
      )}
      {c.students.length > 0 && (
        <Card title="The children">
          <ul className="space-y-2">
            {c.students.map((s) => (
              <Child key={s.id} c={c} s={s} office={office} people={people} act={act} />
            ))}
          </ul>
        </Card>
      )}
      <AddChild onAdd={(f) => act(() => addStudent(c.id, f), `${f.name.trim()} is in the class.`)} />
      <Say>
        If you think a child is being hurt, do not write it here. Call the Illinois child abuse hotline, 800-252-2873, day or night. If a child is in danger
        now, call 911.
      </Say>
      {show && <ShowTheClass name={c.name} together={together} honors={honors} onClose={() => setShow(false)} />}
    </div>
  );
}
