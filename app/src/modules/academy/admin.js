// The administrator's calls. Nothing here grants power: every write is refused by the database unless the
// signed-in account is an Academy administrator (migration 0420). Bounded; never throws.
import { COURSES } from './catalog.js';
import { call, no } from './account.js';
import { MEDIA_BUCKET } from './lms.js';

export const UPLOAD_MS = 600000;
const KINDS = { mp3: 'audio', m4a: 'audio', wav: 'audio', mp4: 'video', webm: 'video', vtt: 'captions', pdf: 'document' };
export const kindOf = (name) => KINDS[String(name).split('.').pop().toLowerCase()] || null;
export const safeName = (name) => String(name).replace(/[^A-Za-z0-9._-]+/g, '-');
const ok = (message, r) => (r.ok ? { ok: true, message } : r);
const stamp = () => new Date().toISOString();

export async function amAdmin(client, { ms } = {}) {
  const r = await call(client.rpc('academy_is_admin'), ms);
  return r.ok ? { ok: true, admin: r.data === true } : r;
}

export async function loadLessons(client, courseId, { ms } = {}) {
  const r = await call(
    client
      .from('academy_lessons')
      .select('id, chapter, position, title, body, status, free_preview')
      .eq('course_id', courseId)
      .order('chapter')
      .order('position'),
    ms
  );
  return r.ok ? { ok: true, lessons: r.data || [] } : r;
}

/** Draft lessons from the book's own section headings. Lessons already there are left as they are. */
export const outline = (courseId) =>
  (COURSES.find((c) => c.id === courseId)?.chapters || []).flatMap((ch) =>
    ch.lessons.map((title, i) => ({ id: `${courseId}-c${ch.n}-${i + 1}`, course_id: courseId, chapter: ch.n, position: i + 1, title, status: 'draft' }))
  );

export async function createOutline(client, courseId, { ms } = {}) {
  const rows = outline(courseId);
  if (!rows.length) return no('Choose a course first.');
  return ok('Draft lessons are ready.', await call(client.from('academy_lessons').upsert(rows, { onConflict: 'id', ignoreDuplicates: true }), ms));
}

export async function saveLesson(client, id, { title, body, status, free_preview }, { ms } = {}) {
  if (!String(title || '').trim()) return no('A lesson needs a title.');
  if (status === 'published' && !String(body || '').trim()) {
    const media = await call(client.from('academy_media').select('id').eq('lesson_id', id), ms);
    if (!media.ok) return media;
    if (!media.data?.length) return no('Add text or a file before publishing.');
  }
  const patch = { title: title.trim(), body: body || '', status, free_preview: Boolean(free_preview), updated_at: stamp() };
  const r = await call(client.from('academy_lessons').update(patch).eq('id', id).select('id'), ms);
  if (!r.ok) return r;
  return r.data?.length ? { ok: true, message: status === 'published' ? 'Saved and published.' : 'Saved as a draft.' } : no('Nothing was saved.');
}

export async function addFile(client, lessonId, file, { ms = UPLOAD_MS, now = Date.now() } = {}) {
  const kind = file && kindOf(file.name);
  if (!kind) return no('Choose an mp3, m4a, wav, mp4, webm, vtt or pdf file.');
  const path = `${lessonId}/${now}-${safeName(file.name)}`;
  const up = await call(client.storage.from(MEDIA_BUCKET).upload(path, file), ms);
  if (!up.ok) return up;
  const row = await call(client.from('academy_media').insert({ lesson_id: lessonId, kind, path }));
  // A file with no record can be opened by nobody, so do not leave it behind.
  if (!row.ok) await call(client.storage.from(MEDIA_BUCKET).remove([path]));
  return ok('File added.', row);
}

/** One block per question: the question, then choices, "*" before the right one and "-" before the rest. */
export function parseQuiz(text) {
  const blocks = String(text || '')
    .split(/\n\s*\n/)
    .map((b) =>
      b
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
    )
    .filter((b) => b.length);
  if (!blocks.length) return no('Write at least one question.');
  const questions = [];
  for (const [n, [prompt, ...lines]] of blocks.entries()) {
    const choices = lines.filter((l) => /^[*-]/.test(l));
    if (choices.length !== lines.length || choices.length < 2 || choices.length > 8 || choices.filter((l) => l[0] === '*').length !== 1)
      return no(`Question ${n + 1} needs 2 to 8 choices, each starting with "-", and exactly one starting with "*".`);
    questions.push({ prompt, choices: choices.map((l) => l.slice(1).trim()), correct: choices.findIndex((l) => l[0] === '*') });
  }
  return { ok: true, questions };
}

export async function createQuiz(client, lessonId, { title, passPct, text }, { ms, now = Date.now() } = {}) {
  const parsed = parseQuiz(text);
  if (!parsed.ok) return parsed;
  const pass = Number(passPct);
  if (!String(title || '').trim()) return no('A quiz needs a title.');
  if (!(pass >= 1 && pass <= 100)) return no('The pass mark is a number from 1 to 100.');
  const id = `${lessonId}-quiz-${now}`;
  // Draft until every question and answer is in; a draft cannot be taken.
  let r = await call(client.from('academy_quizzes').insert({ id, lesson_id: lessonId, title: title.trim(), pass_pct: Math.round(pass) }), ms);
  for (const [i, q] of parsed.questions.entries()) {
    if (!r.ok) break;
    r = await call(
      client
        .from('academy_quiz_questions')
        .insert({ quiz_id: id, position: i + 1, prompt: q.prompt, choices: q.choices })
        .select('id')
        .maybeSingle(),
      ms
    );
    if (r.ok) r = await call(client.from('academy_quiz_keys').insert({ question_id: r.data?.id, correct: q.correct }), ms);
  }
  if (r.ok) r = await call(client.from('academy_quizzes').update({ status: 'published' }).eq('id', id), ms);
  return r.ok ? { ok: true, message: 'Quiz published.' } : no(`The quiz was not published and stays a draft. ${r.message}`);
}

export async function loadPeople(client, { ms } = {}) {
  const [students, held, certificates, orders] = await Promise.all([
    call(client.from('academy_customers').select('user_id, full_name, created_at').order('created_at', { ascending: false }), ms),
    call(client.from('academy_entitlements').select('id, user_id, product_id, source, revoked_at'), ms),
    call(client.from('academy_certificates').select('id, holder_name, course_title, issued_at, revoked_at').order('issued_at', { ascending: false }), ms),
    call(client.from('academy_orders').select('price_cents').eq('status', 'paid').eq('test', false), ms),
  ]);
  const bad = [students, held, certificates, orders].find((r) => !r.ok);
  if (bad) return bad;
  return { ok: true, students: students.data || [], held: held.data || [], certificates: certificates.data || [], sales: orders.data || [] };
}

export async function grant(client, userId, productId, held, { ms } = {}) {
  if (!userId || !productId) return no('Choose a student and a product.');
  const had = held.find((h) => h.user_id === userId && h.product_id === productId);
  if (had && !had.revoked_at) return no('That student already has it.');
  const write = had
    ? client.from('academy_entitlements').update({ revoked_at: null }).eq('id', had.id)
    : client.from('academy_entitlements').insert({ user_id: userId, product_id: productId, source: 'grant' });
  return ok('Access given.', await call(write, ms));
}

export async function removeAccess(client, id, { ms } = {}) {
  return ok('Access removed.', await call(client.from('academy_entitlements').update({ revoked_at: stamp() }).eq('id', id), ms));
}
export async function withdrawCertificate(client, id, { ms } = {}) {
  return ok('Certificate withdrawn.', await call(client.from('academy_certificates').update({ revoked_at: stamp() }).eq('id', id), ms));
}

export const IMPORT_FORMAT = 'poe-academy-lessons';

/**
 * Loads lessons from the owner's private file. New lessons arrive as drafts. A lesson that already has text
 * is never overwritten, and only lessons named in the course outline are accepted.
 */
export async function importLessons(client, text, { ms } = {}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return no('That file is not a lesson file.');
  }
  if (data?.format !== IMPORT_FORMAT || !Array.isArray(data.lessons)) return no('That file is not a lesson file.');
  const known = new Map(COURSES.flatMap((c) => outline(c.id)).map((l) => [l.id, l]));
  const wanted = data.lessons.filter((l) => known.has(l?.id) && typeof l.body === 'string' && l.body.trim());
  if (!wanted.length) return no('The file holds no lessons this Academy recognises.');
  const have = await call(client.from('academy_lessons').select('id, body'), ms);
  if (!have.ok) return have;
  const bodies = new Map((have.data || []).map((l) => [l.id, l.body]));
  const fresh = wanted.filter((l) => !bodies.has(l.id)).map((l) => ({ ...known.get(l.id), body: l.body }));
  if (fresh.length) {
    const r = await call(client.from('academy_lessons').insert(fresh), UPLOAD_MS);
    if (!r.ok) return r;
  }
  const empty = wanted.filter((l) => bodies.has(l.id) && !String(bodies.get(l.id) || '').trim());
  for (const l of empty) {
    const r = await call(client.from('academy_lessons').update({ body: l.body, updated_at: stamp() }).eq('id', l.id), ms);
    if (!r.ok) return r;
  }
  const kept = wanted.length - fresh.length - empty.length;
  return { ok: true, message: `${fresh.length + empty.length} lessons loaded as drafts.${kept ? ` ${kept} already had text and were left as they are.` : ''}` };
}

/** Publishes every draft lesson of a course that has text. */
export async function publishCourseLessons(client, courseId, { ms } = {}) {
  const r = await call(
    client
      .from('academy_lessons')
      .update({ status: 'published', updated_at: stamp() })
      .eq('course_id', courseId)
      .eq('status', 'draft')
      .neq('body', '')
      .select('id'),
    ms
  );
  return r.ok ? { ok: true, message: `${r.data?.length || 0} lessons published.` } : r;
}

export async function loadStore(client, { ms } = {}) {
  const [products, files, orders] = await Promise.all([
    call(client.from('academy_products').select('id, kind, title, price_cents, status').order('title'), ms),
    call(client.from('academy_product_files').select('id, product_id, label, path'), ms),
    call(
      client
        .from('academy_orders')
        .select('id, buyer_email, product_id, price_cents, status, test, paid_at, shipped_at')
        .neq('status', 'pending')
        .order('paid_at', { ascending: false }),
      ms
    ),
  ]);
  const bad = [products, files, orders].find((r) => !r.ok);
  return bad || { ok: true, products: products.data || [], files: files.data || [], orders: orders.data || [] };
}

export async function setOnSale(client, productId, onSale, { ms } = {}) {
  const r = await call(
    client
      .from('academy_products')
      .update({ status: onSale ? 'published' : 'draft', updated_at: stamp() })
      .eq('id', productId),
    ms
  );
  return ok(onSale ? 'On sale once checkout is open.' : 'Taken off sale.', r);
}

export async function addProductFile(client, productId, file, { ms = UPLOAD_MS, now = Date.now() } = {}) {
  if (!file || !/\.(pdf|epub|mp3|m4a|m4b|zip)$/i.test(file.name)) return no('Choose a pdf, epub, mp3, m4a, m4b or zip file.');
  const path = `products/${productId}/${now}-${safeName(file.name)}`;
  const up = await call(client.storage.from(MEDIA_BUCKET).upload(path, file), ms);
  if (!up.ok) return up;
  const row = await call(client.from('academy_product_files').insert({ product_id: productId, path, label: file.name.slice(0, 200) }));
  if (!row.ok) await call(client.storage.from(MEDIA_BUCKET).remove([path]));
  return ok('File added.', row);
}

export async function removeProductFile(client, { id, path }, { ms } = {}) {
  const r = await call(client.from('academy_product_files').delete().eq('id', id), ms);
  if (r.ok) await call(client.storage.from(MEDIA_BUCKET).remove([path]), ms);
  return ok('File removed.', r);
}

export async function markShipped(client, orderId, { ms } = {}) {
  return ok('Marked shipped.', await call(client.from('academy_orders').update({ shipped_at: stamp() }).eq('id', orderId), ms));
}

export const QUIZ_FORMAT = 'poe-academy-quizzes';

/** Loads quizzes from the owner's private file. A lesson that already has a published quiz keeps it. */
export async function importQuizzes(client, text, { ms, now = Date.now() } = {}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return no('That file is not a quiz file.');
  }
  if (data?.format !== QUIZ_FORMAT || !Array.isArray(data.quizzes)) return no('That file is not a quiz file.');
  const [lessons, quizzes] = await Promise.all([
    call(client.from('academy_lessons').select('id'), ms),
    call(client.from('academy_quizzes').select('lesson_id, status'), ms),
  ]);
  const bad = [lessons, quizzes].find((r) => !r.ok);
  if (bad) return bad;
  const have = new Set((lessons.data || []).map((l) => l.id));
  const known = data.quizzes.filter((q) => have.has(q?.lesson_id));
  if (!known.length) return no('Load the lessons first, then the quizzes.');
  const taken = new Set((quizzes.data || []).filter((q) => q.status === 'published').map((q) => q.lesson_id));
  let done = 0;
  for (const q of known.filter((x) => !taken.has(x.lesson_id))) {
    const r = await createQuiz(client, q.lesson_id, { title: q.title, passPct: q.pass_pct, text: q.text }, { ms, now });
    if (!r.ok) return no(`${done} quizzes loaded, then one failed. ${r.message}`);
    done += 1;
  }
  const kept = known.length - done;
  return { ok: true, message: `${done} quizzes loaded and published.${kept ? ` ${kept} lessons already had one.` : ''}` };
}
