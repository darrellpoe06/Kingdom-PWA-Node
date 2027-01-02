// Lessons, progress and notes. What a person may see is decided by the database's row rules (DR-2456):
// these calls ask, and the answer is only ever what that person holds. Bounded; never throws.
import { COURSES } from './catalog.js';
import { call, no } from './account.js';

export const MEDIA_BUCKET = 'academy-media';
export const LINK_SECONDS = 3600;
export const NOTE_MAX = 8000;
const BUNDLE = 'complete-academy'; // mirrors the bundle in migration 0419 (pinned by a test)

/** Course ids this person holds, from their own live purchases or grants. */
export const coursesHeld = (rows) => {
  const held = new Set((rows || []).filter((r) => !r.revoked_at).map((r) => r.product_id));
  return COURSES.filter((c) => held.has(BUNDLE) || held.has(c.id)).map((c) => c.id);
};

/** Percent of the listed lessons marked complete. */
export const percent = (lessons, progress) => {
  if (!lessons.length) return 0;
  const done = new Set(progress.filter((p) => p.completed_at).map((p) => p.lesson_id));
  return Math.round((lessons.filter((l) => done.has(l.id)).length / lessons.length) * 100);
};

/** The unfinished lesson touched last, else the first unfinished one. */
export const resumeAt = (lessons, progress) => {
  const done = new Set(progress.filter((p) => p.completed_at).map((p) => p.lesson_id));
  const open = lessons.filter((l) => !done.has(l.id));
  const last = [...progress].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).find((p) => open.some((l) => l.id === p.lesson_id));
  return (last && open.find((l) => l.id === last.lesson_id)) || open[0] || null;
};

export async function loadLibrary(client, user, { ms } = {}) {
  const [held, lessons, progress, certificates] = await Promise.all([
    call(client.from('academy_entitlements').select('product_id, revoked_at').eq('user_id', user.id), ms),
    call(client.from('academy_lessons').select('id, course_id, chapter, position, title, status, free_preview').order('chapter').order('position'), ms),
    call(client.from('academy_progress').select('lesson_id, completed_at, updated_at').eq('user_id', user.id), ms),
    call(client.from('academy_certificates').select('course_id, verify_code, revoked_at').eq('user_id', user.id), ms),
  ]);
  const bad = [held, lessons, progress].find((r) => !r.ok);
  if (bad) return bad;
  // Certificates are extra: a failure there must not hide the courses.
  return { ok: true, held: coursesHeld(held.data), lessons: lessons.data || [], progress: progress.data || [], certificates: certificates.data || [] };
}

export async function loadLesson(client, user, id, { ms } = {}) {
  const one = await call(client.from('academy_lessons').select('id, course_id, chapter, title, body, status').eq('id', id).maybeSingle(), ms);
  if (!one.ok) return one;
  if (!one.data) return no('This lesson is not available on your account.');
  const [media, progress, notes, siblings] = await Promise.all([
    call(client.from('academy_media').select('id, kind, path, downloadable').eq('lesson_id', id).order('created_at'), ms),
    call(client.from('academy_progress').select('position_seconds, completed_at').eq('user_id', user.id).eq('lesson_id', id).maybeSingle(), ms),
    loadNotes(client, user, id, { ms }),
    call(client.from('academy_lessons').select('id, title').eq('course_id', one.data.course_id).order('chapter').order('position'), ms),
  ]);
  const order = Array.isArray(siblings.data) ? siblings.data : [];
  const at = order.findIndex((l) => l.id === id);
  const files = [];
  for (const m of media.data || []) {
    // A short-lived address, signed only if the storage rules let this person read the file.
    const link = await call(
      client.storage.from(MEDIA_BUCKET).createSignedUrl(m.path, LINK_SECONDS, m.downloadable && m.kind === 'document' ? { download: true } : undefined),
      ms
    );
    if (link.ok && link.data?.signedUrl) files.push({ ...m, url: link.data.signedUrl });
  }
  return {
    ok: true,
    lesson: one.data,
    files,
    missingFiles: !media.ok || files.length < (media.data || []).length,
    progress: progress.data || null,
    notes: notes.notes || [],
    previous: at > 0 ? order[at - 1] : null,
    next: at >= 0 ? order[at + 1] || null : null,
  };
}

const stamp = () => new Date().toISOString();
const keep = (client, row, ms) => call(client.from('academy_progress').upsert({ ...row, updated_at: stamp() }, { onConflict: 'user_id,lesson_id' }), ms);

export const savePosition = (client, user, lessonId, seconds, { ms } = {}) =>
  keep(client, { user_id: user.id, lesson_id: lessonId, position_seconds: Math.max(0, Math.floor(seconds) || 0) }, ms);

export const setComplete = (client, user, lessonId, done, { ms } = {}) =>
  keep(client, { user_id: user.id, lesson_id: lessonId, completed_at: done ? stamp() : null }, ms);

export async function loadNotes(client, user, lessonId, { ms } = {}) {
  const r = await call(
    client.from('academy_notes').select('id, kind, body, created_at').eq('user_id', user.id).eq('lesson_id', lessonId).order('created_at'),
    ms
  );
  return r.ok ? { ok: true, notes: r.data || [] } : r;
}

export async function addNote(client, user, lessonId, { body, kind = 'note' }, { ms } = {}) {
  const text = String(body || '').trim();
  if (!text) return no('Write something first.');
  const r = await call(client.from('academy_notes').insert({ user_id: user.id, lesson_id: lessonId, kind, body: text.slice(0, NOTE_MAX) }), ms);
  return r.ok ? { ok: true, message: kind === 'bookmark' ? 'Bookmarked.' : 'Note saved.' } : r;
}

export async function removeNote(client, user, id, { ms } = {}) {
  const r = await call(client.from('academy_notes').delete().eq('id', id).eq('user_id', user.id), ms);
  return r.ok ? { ok: true } : r;
}

/** The published quizzes of one lesson with their questions. The answer key never comes to the browser. */
export async function loadQuizzes(client, lessonId, { ms } = {}) {
  const q = await call(client.from('academy_quizzes').select('id, title, pass_pct').eq('lesson_id', lessonId).order('id'), ms);
  if (!q.ok) return q;
  const quizzes = [];
  for (const quiz of q.data || []) {
    const r = await call(client.from('academy_quiz_questions').select('id, prompt, choices').eq('quiz_id', quiz.id).order('position').order('id'), ms);
    if (!r.ok) return r;
    if (r.data?.length) quizzes.push({ ...quiz, questions: r.data });
  }
  return { ok: true, quizzes };
}

/** The database grades; answers are { questionId: choiceNumber }. */
export const submitQuiz = (client, quizId, answers, { ms } = {}) => call(client.rpc('academy_submit_quiz', { p_quiz: quizId, p_answers: answers }), ms);
export const claimCertificate = (client, courseId, { ms } = {}) => call(client.rpc('academy_claim_certificate', { p_course: courseId }), ms);
export const verifyCertificate = (client, code, { ms } = {}) => call(client.rpc('academy_verify_certificate', { p_code: String(code || '').trim() }), ms);

/** Bookmarks in audio or video are written as "At 3:05"; this reads the seconds back. */
export const bookmarkAt = (seconds) => `At ${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export const secondsOf = (body) => {
  const m = /^At (\d+):([0-5]\d)$/.exec(body || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** A tool's or worksheet's saved figures: the person's own row, nobody else's. */
export async function loadAnswers(client, user, key, { ms } = {}) {
  const r = await call(client.from('academy_worksheet_answers').select('answers').eq('user_id', user.id).eq('worksheet_key', key).maybeSingle(), ms);
  return r.ok ? { ok: true, answers: r.data?.answers || null } : r;
}

export async function saveAnswers(client, user, key, answers, { ms } = {}) {
  if (!user) return no('Sign in to save.');
  const row = { user_id: user.id, worksheet_key: key, answers, updated_at: new Date().toISOString() };
  const r = await call(client.from('academy_worksheet_answers').upsert(row, { onConflict: 'user_id,worksheet_key' }), ms);
  return r.ok ? { ok: true, message: 'Saved.' } : r;
}

/** The buyer's files. An address is made only when one is asked for. */
export async function loadDownloads(client, { ms } = {}) {
  const r = await call(client.from('academy_product_files').select('id, product_id, label, path').order('label'), ms);
  return r.ok ? { ok: true, files: r.data || [] } : r;
}

/** Records that the file was taken (the refund terms turn on it), then makes its short-lived address. */
export async function openDownload(client, file, { ms } = {}) {
  const kept = await call(client.rpc('academy_record_download', { p_file: file.id }), ms);
  if (!kept.ok) return kept;
  const link = await call(client.storage.from(MEDIA_BUCKET).createSignedUrl(file.path, LINK_SECONDS, { download: true }), ms);
  return link.ok && link.data?.signedUrl ? { ok: true, url: link.data.signedUrl } : no('The file could not be opened. Please try again.');
}

/** The buyer's own order, by Square's number: 'pending', 'paid' or 'refunded'. */
export async function loadOrder(client, squareOrder, { ms } = {}) {
  const r = await call(client.from('academy_orders').select('id, status, price_cents, test').eq('square_order_id', squareOrder).maybeSingle(), ms);
  return r.ok ? { ok: true, order: r.data || null } : r;
}

/** Published lessons the steward marked as free. The database answers only a signed-in person. */
export async function loadFreeLessons(client, { ms } = {}) {
  return call(
    client
      .from('academy_lessons')
      .select('id, course_id, chapter, title')
      .eq('free_preview', true)
      .eq('status', 'published')
      .order('chapter')
      .order('position'),
    ms
  );
}
