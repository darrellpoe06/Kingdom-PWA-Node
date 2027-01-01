// church-class-sync: the class records, read and written (DR-2424, migration 0408).
// The database decides who may see a child; this only asks. A read that could not be made says so
// and is never shown as an empty class (DR-1053).
import supabase from './supabase.js';
import { held, withHeld } from './held.js';
import { ask, askRoleIn } from './church-access.js';
import { churchInstanceResolve } from './church-instance.js';
import { askKept } from './kept.js';
import { churchDay } from './church-class.js';
import { fromRow, toRow } from './class-lesson.js';

const day = (iso) => (iso ? churchDay(new Date(iso)) : null);

/** Pure. The rows of the six tables, as whole classes. Exported for tests. */
export function toClasses({ classes = [], teachers = [], students = [], marks = [], reads = [], honors = [], appReads = [], lessons = [], me = null, office = false }) {
  const of = (rows, id) => rows.filter((r) => r.class_id === id);
  return classes.map((c) => {
    const seats = of(teachers, c.id).map((t) => ({ userId: t.user_id, name: t.display_name }));
    return {
      id: c.id,
      name: c.name,
      band: c.age_band,
      meets: c.meets || '',
      active: c.active !== false,
      teachers: seats,
      teaches: office || seats.some((t) => t.userId === me),
      students: of(students, c.id)
        .filter((s) => s.active !== false)
        .map((s) => ({
          id: s.id,
          name: s.first_name,
          comesBy: s.comes_by,
          parentYes: s.parent_yes,
          userId: s.user_id,
          guardianId: s.guardian_user_id,
          addedOn: day(s.created_at),
          mine: me !== null && (s.user_id === me || s.guardian_user_id === me),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      marks: of(marks, c.id).map((m) => ({ studentId: m.student_id, day: m.class_date, present: m.present !== false })),
      reads: [
        ...of(reads, c.id)
          .filter((r) => !r.taken_back)
          .map((r) => ({
            id: r.id,
            studentId: r.student_id,
            lessonId: r.lesson_id,
            title: r.lesson_title || '',
            readOn: r.read_on,
            score: r.score_pct,
            at: r.marked_at,
          })),
        ...appReads
          .filter((r) => r.classId === c.id)
          .map((r) => ({ id: null, studentId: r.student_id, lessonId: r.lesson_id, title: '', readOn: r.read_on, score: r.score_pct, inApp: true })),
      ],
      // null: the lessons could not be read just now, which is not the same as none.
      lessons: lessons === null ? null : of(lessons, c.id).map(fromRow),
      honors: of(honors, c.id)
        .filter((h) => !h.taken_back)
        .map((h) => ({ id: h.id, studentId: h.student_id, words: h.words, on: h.given_on })),
    };
  });
}

/** Every class this person may see: { ok, classes, office, instanceId, me } or { ok:false, reason }. */
export async function loadClasses() {
  const r = await askKept('classes', async () => {
    const x = await loadLive();
    // Only a signed-in person's own classes are kept; everything else is passed through as it was.
    return x.ok && x.me ? { ok: true, value: x } : { ok: false, reason: 'passed-through', live: x };
  });
  if (r.ok) return withWaiting(r.kept ? { ...r.value, keptAt: r.at } : r.value);
  return r.live || { ok: false, reason: r.reason };
}
/** The classes as they will be once what waits on this phone is sent (DR-2466). */
function withWaiting(x) {
  if (!x || !x.rows) return x; // kept before the rows were, or no classes
  const { rows, ...rest } = x;
  const lay = (table, was) => (was === null ? null : withHeld(table, was));
  const classes = lay('church_classes', rows.classes).filter((c) => c.active !== false);
  return {
    ...rest,
    classes: toClasses({
      ...rows,
      classes,
      students: lay('church_class_students', rows.students),
      marks: lay('church_class_marks', rows.marks),
      reads: lay('church_class_reads', rows.reads),
      honors: lay('church_class_honors', rows.honors),
      lessons: lay('church_class_lessons', rows.lessons),
    }),
  };
}
async function loadLive() {
  const { data: s } = await supabase.auth.getSession();
  const me = s?.session?.user?.id || null;
  if (!me) return { ok: true, classes: [], office: false, me: null, reason: 'signed-out' };
  const home = await churchInstanceResolve();
  if (!home.ok) return { ok: false, reason: home.reason };
  if (!home.value) return { ok: true, classes: [], office: false, me, reason: 'no-church' };
  const role = await askRoleIn(home.value, 'classes');
  if (!role.ok) return { ok: false, reason: role.reason };
  const office = role.value === 'owner' || role.value === 'admin';
  const base = await ask(() => supabase.from('church_classes').select('*').eq('instance_id', home.value).eq('active', true).order('name'));
  if (!base.ok) return { ok: false, reason: base.reason };
  const classes = base.value || [];
  const ids = classes.map((c) => c.id);
  if (!ids.length) return { ok: true, classes: [], office, me, instanceId: home.value };
  const all = async (table, sort) => {
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const r = await ask(() => {
        let q = supabase.from(table).select('*').in('class_id', ids);
        for (const k of sort) q = q.order(k);
        return q.range(from, from + 999);
      });
      if (!r.ok) return r;
      rows.push(...(r.value || []));
      if ((r.value || []).length < 1000) return { ok: true, value: rows };
    }
  };
  const [teachers, students, marks, reads, honors, ...apps] = await Promise.all([
    all('church_class_teachers', ['class_id', 'user_id']),
    all('church_class_students', ['id']),
    all('church_class_marks', ['student_id', 'class_date']),
    all('church_class_reads', ['id']),
    all('church_class_honors', ['id']),
    ...ids.map((id) => ask(() => supabase.rpc('class_app_reads', { p_class: id }))),
  ]);
  const bad = [teachers, students, marks, reads, honors, ...apps].find((r) => !r.ok);
  if (bad) return { ok: false, reason: bad.reason };
  const made = await all('church_class_lessons', ['id']);
  const appReads = apps.flatMap((r, i) => (r.value || []).map((x) => ({ ...x, classId: ids[i] })));
  return {
    ok: true,
    office,
    me,
    instanceId: home.value,
    rows: {
      classes,
      teachers: teachers.value,
      students: students.value,
      marks: marks.value,
      reads: reads.value,
      honors: honors.value,
      appReads,
      lessons: made.ok ? made.value.sort((a, b) => (a.changed_at < b.changed_at ? 1 : -1)) : null,
      me,
      office,
    },
  };
}

/** The class as one, for a child or a parent who may not read the other children. */
export async function loadTogether(classId) {
  const r = await ask(() => supabase.rpc('class_together', { p_class: classId }));
  return r.ok ? r.value : null;
}

/** What children asked that no lesson answers yet, newest first. No name is in it, because none was kept (0410). */
export async function loadQuestions(instanceId) {
  const r = await ask(() =>
    supabase
      .from('lesson_questions')
      .select('id, question, band, lesson_id, times, last_on')
      .eq('instance_id', instanceId)
      .eq('state', 'waiting')
      .order('last_on', { ascending: false })
      .order('times', { ascending: false })
      .limit(100)
  );
  return r.ok ? { ok: true, questions: r.value || [] } : { ok: false, reason: r.reason };
}
/** Its lesson starts now, already approved (0485, DR-2629). */
export const questionToLesson = async (id) => {
  const { data, error } = await supabase.rpc('question_to_lesson', { p_id: id });
  return { ok: !error && data === true };
};
export const decideQuestion = async (id, state, me) => done(await held.from('lesson_questions').update({ state, decided_by: me }).eq('id', id));

const done = ({ error }) => (error ? { ok: false, message: error.message } : { ok: true });

export const addClass = async (instanceId, { name, band, meets }) =>
  done(await held.from('church_classes').insert({ instance_id: instanceId, name: name.trim(), age_band: band, meets: (meets || '').trim() }));
export const changeClass = async (id, patch) => done(await held.from('church_classes').update(patch).eq('id', id));
export const seatTeacher = async (classId, person) =>
  done(await supabase.from('church_class_teachers').upsert({ class_id: classId, user_id: person.userId, display_name: person.name }));
export const unseatTeacher = async (classId, userId) =>
  done(await supabase.from('church_class_teachers').delete().eq('class_id', classId).eq('user_id', userId));
export const addStudent = async (classId, { name, comesBy, parentYes }) =>
  done(await held.from('church_class_students').insert({ class_id: classId, first_name: name.trim(), comes_by: comesBy, parent_yes: parentYes }));
export const changeStudent = async (id, patch) => done(await held.from('church_class_students').update(patch).eq('id', id));
export const eraseStudent = async (id) => done(await held.from('church_class_students').delete().eq('id', id));
export const markHere = async (classId, studentId, onDay, present) =>
  done(await held.from('church_class_marks').upsert({ class_id: classId, student_id: studentId, class_date: onDay, present }));
export const recordReads = async (classId, lesson, onDay, children) =>
  done(
    await held.from('church_class_reads').insert(
      children.map((c) => ({
        class_id: classId,
        student_id: c.id,
        lesson_id: lesson.lessonId,
        lesson_title: (lesson.title || '').slice(0, 200),
        read_on: onDay,
        score_pct: c.score,
      }))
    )
  );
export const takeBackRead = async (id) => done(await held.from('church_class_reads').update({ taken_back: true }).eq('id', id));
export const giveHonor = async (classId, studentId, words, onDay) =>
  done(await held.from('church_class_honors').insert({ class_id: classId, student_id: studentId, words: words.trim(), given_on: onDay }));
export const takeBackHonor = async (id) => done(await held.from('church_class_honors').update({ taken_back: true }).eq('id', id));

/** Keep a class's own lesson (0411). `state` 'ready' is the teacher's word that the class may use it; the database notes who said so. */
export async function saveLesson(classId, draft, state = 'working') {
  const row = { ...toRow(draft), state };
  const q = draft.id
    ? held.from('church_class_lessons').update(row).eq('id', draft.id)
    : held.from('church_class_lessons').insert({ ...row, class_id: classId });
  const { data, error } = await q.select('*').maybeSingle();
  return error || !data ? { ok: false, message: error ? error.message : 'nothing was kept' } : { ok: true, lesson: fromRow(data) };
}
export const putLessonAway = async (id) => done(await held.from('church_class_lessons').update({ state: 'put-away' }).eq('id', id));
