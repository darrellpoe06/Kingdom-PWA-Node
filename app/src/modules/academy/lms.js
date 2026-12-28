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
  const [held, lessons, progress] = await Promise.all([
    call(client.from('academy_entitlements').select('product_id, revoked_at').eq('user_id', user.id), ms),
    call(client.from('academy_lessons').select('id, course_id, chapter, position, title, status, free_preview').order('chapter').order('position'), ms),
    call(client.from('academy_progress').select('lesson_id, completed_at, updated_at').eq('user_id', user.id), ms),
  ]);
  const bad = [held, lessons, progress].find((r) => !r.ok);
  if (bad) return bad;
  return { ok: true, held: coursesHeld(held.data), lessons: lessons.data || [], progress: progress.data || [] };
}

export async function loadLesson(client, user, id, { ms } = {}) {
  const one = await call(client.from('academy_lessons').select('id, course_id, chapter, title, body, status').eq('id', id).maybeSingle(), ms);
  if (!one.ok) return one;
  if (!one.data) return no('This lesson is not available on your account.');
  const [media, progress, notes] = await Promise.all([
    call(client.from('academy_media').select('id, kind, path, downloadable').eq('lesson_id', id).order('created_at'), ms),
    call(client.from('academy_progress').select('position_seconds, completed_at').eq('user_id', user.id).eq('lesson_id', id).maybeSingle(), ms),
    loadNotes(client, user, id, { ms }),
  ]);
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
