// ChurchClasses: the church's classes, from every side (DR-2424).
//
// Darrell 2026-12-26: a place for teachers' and students' records, and an intuitive place to
// understand the flock. One screen: the office sees the flock, a teacher their class, a child or a
// parent their own page. Which of these a person gets is the database's answer (0408).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthChange } from '../lib/supabase.js';
import { KEPT_CHANGED, keptWords } from '../lib/kept.js';
import { HELD_CHANGED } from '../lib/held.js';
import { loadClasses, loadTogether } from '../lib/church-class-sync.js';
import { listInstanceMembersStrict } from '../lib/member-roles.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { LITTLE_LEARNERS_MODULES } from '../lib/little-learners-class.js';
import { SectionTitle } from './shared.jsx';
import Flock from './classes/Flock.jsx';
import ClassRoom from './classes/ClassRoom.jsx';
import ChildCard from './classes/ChildCard.jsx';
import QuestionsAsked from './classes/QuestionsAsked.jsx';
import { LessonsToRead } from './classes/ClassLessons.jsx';
import { TogetherLine, HonorList } from './classes/Together.jsx';
import { Btn, Card, Note, Say } from './classes/ui.jsx';

/** A lesson read in the app arrives as an id; the class sees its title. */
export function withTitles(classes, modules = [...LIVING_LESSONS_MODULES, ...LITTLE_LEARNERS_MODULES]) {
  const titles = new Map(modules.map((m) => [m.id, m.title]));
  return classes.map((c) => ({ ...c, reads: c.reads.map((r) => (r.title ? r : { ...r, title: titles.get(r.lessonId) || '' })) }));
}

function MyPage({ c }) {
  const [together, setTogether] = useState(null);
  useEffect(() => {
    let live = true;
    loadTogether(c.id).then((t) => live && setTogether(t));
    return () => {
      live = false;
    };
  }, [c.id]);
  return (
    <>
      {c.students
        .filter((s) => s.mine)
        .map((s) => (
          <Card key={s.id} title={`${s.name}, ${c.name}`}>
            <ChildCard
              student={s}
              reads={c.reads.filter((r) => r.studentId === s.id)}
              marks={c.marks.filter((m) => m.studentId === s.id)}
              honors={c.honors.filter((h) => h.studentId === s.id)}
            />
            <Say>This is everything the class keeps about {s.name}. To change it or have it erased, ask the teacher or the church office.</Say>
          </Card>
        ))}
      <LessonsToRead c={c} />
      {together && (
        <Card title="Our class together">
          <TogetherLine t={together} />
          <HonorList honors={together.honors || []} />
        </Card>
      )}
    </>
  );
}

export default function ChurchClasses() {
  const [state, setState] = useState(null);
  const [people, setPeople] = useState([]);
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const [asked, setAsked] = useState(null); // a question on its way to becoming this class's lesson

  const load = useCallback(async () => {
    const r = await loadClasses();
    // A re-read that fails keeps what is on the screen; only a first read can say it could not.
    setState((was) => (r.ok || !was || !was.ok ? r : was));
    return r;
  }, []);
  useEffect(() => {
    load();
    const again = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', again);
    window.addEventListener('online', load);
    window.addEventListener(KEPT_CHANGED, load);
    window.addEventListener(HELD_CHANGED, load);
    const off = onAuthChange(() => load());
    return () => {
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('online', load);
      window.removeEventListener(KEPT_CHANGED, load);
      window.removeEventListener(HELD_CHANGED, load);
      if (typeof off === 'function') off();
    };
  }, [load]);
  const office = !!(state && state.office);
  const instanceId = state && state.instanceId;
  useEffect(() => {
    if (!office || !instanceId) return;
    listInstanceMembersStrict(instanceId)
      .then((rows) =>
        setPeople(rows.map((m) => ({ userId: m.userId, name: m.displayName || m.email || 'No name yet' })).sort((a, b) => a.name.localeCompare(b.name)))
      )
      .catch(() => setNote('The list of church members could not be read just now. Open this page again to seat a teacher.'));
  }, [office, instanceId]);

  const act = async (work, said) => {
    setNote('');
    let r;
    try {
      r = await work();
    } catch (e) {
      r = { ok: false, message: String(e?.message || e) };
    }
    if (!r.ok) {
      setNote('That did not save. Check the connection and tap it again.');
      return false;
    }
    await load();
    setNote(said);
    return true;
  };

  const classes = useMemo(() => withTitles((state && state.classes) || []), [state]);
  const taught = classes.filter((c) => c.teaches);
  const mine = classes.filter((c) => c.students.some((s) => s.mine));
  const at = taught.find((c) => c.id === open) || (!office && taught.length === 1 ? taught[0] : null);

  let body;
  if (!state) body = <Say>Opening your classes…</Say>;
  else if (!state.ok)
    body = (
      <Card title="We could not reach the classes just now">
        <Say>Nothing is lost. This is the connection, not an empty class.</Say>
        <Btn main onClick={load}>
          Try again
        </Btn>
      </Card>
    );
  else if (state.reason === 'signed-out')
    body = (
      <Card title="Classes">
        <Say>Sign in to see your class. A teacher sees the children in their own class, and a parent sees their own child.</Say>
      </Card>
    );
  else if (at)
    body = (
      <>
        {(office || taught.length > 1) && <Btn onClick={() => setOpen(null)}>← All classes</Btn>}
        <ClassRoom key={at.id} c={at} office={office} people={people} act={act} note={note} me={state.me} asked={asked} onAskedDone={() => setAsked(null)} />
      </>
    );
  else if (office) body = <Flock classes={classes} people={people} instanceId={instanceId} act={act} onOpen={setOpen} />;
  else if (taught.length)
    body = taught.map((c) => (
      <Btn key={c.id} className="w-full text-left" onClick={() => setOpen(c.id)}>
        {c.name}
      </Btn>
    ));
  else if (!mine.length)
    body = (
      <Card title="Classes">
        <Say>You are not in a class yet. If you teach, or your child comes to one, ask the church office to add you.</Say>
      </Card>
    );

  return (
    <div className="w-full p-4 space-y-3" data-testid="church-classes">
      <SectionTitle>Classes</SectionTitle>
      {state && state.keptAt && <Note>{keptWords(state.keptAt)}</Note>}
      {!at && <Note>{note}</Note>}
      {body}
      {state && state.ok && (office || taught.length > 0) && (
        <QuestionsAsked
          key={`made-${classes.reduce((n, c) => n + (c.lessons || []).filter((l) => l.state === 'ready').length, 0)}`}
          instanceId={instanceId}
          me={state.me}
          classes={at ? [at] : taught}
          onMake={(q, c) => {
            setAsked(q);
            setOpen(c.id);
          }}
        />
      )}
      {state && state.ok && !at && mine.map((c) => <MyPage key={c.id} c={c} />)}
    </div>
  );
}
