// The administrator's calls. Nothing here grants power: every write is refused by the database unless the
// signed-in account is an Academy administrator (migration 0420). Bounded; never throws.
import { COURSES, money } from './catalog.js';
import { refundCheck, REFUND_DAYS } from './refund.js';
import { call, no, NO_ANSWER } from './account.js';
import { MEDIA_BUCKET } from './lms.js';

export const UPLOAD_MS = 600000;
// Loading the book is hundreds of calls, often from a phone: each gets longer, and a silent one is asked again.
export const IMPORT_MS = 60000;
const TRIES = 3;
const rest = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const silent = (r) => !r.ok && r.message.endsWith(NO_ANSWER);
/** Only for a step that is safe to repeat: it runs again while the one trouble is that no answer came. */
async function again(step, wait = 2000) {
  let r = await step();
  for (let n = 1; n < TRIES && silent(r); n++) {
    await rest(wait * n);
    r = await step();
  }
  return r;
}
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
  if (r.ok) {
    const rows = parsed.questions.map((q, i) => ({ quiz_id: id, position: i + 1, prompt: q.prompt, choices: q.choices }));
    r = await call(client.from('academy_quiz_questions').insert(rows).select('id, position'), ms);
  }
  if (r.ok) {
    const at = new Map([].concat(r.data || []).map((row) => [row.position, row.id]));
    const keys = parsed.questions.map((q, i) => ({ question_id: at.get(i + 1), correct: q.correct }));
    r = keys.every((k) => k.question_id)
      ? await call(client.from('academy_quiz_keys').insert(keys), ms)
      : no('The questions were not all saved.');
  }
  if (r.ok) r = await call(client.from('academy_quizzes').update({ status: 'published' }).eq('id', id), ms);
  return r.ok ? { ok: true, id, message: 'Quiz published.' } : { ...no(`The quiz was not published and stays a draft. ${r.message}`), id };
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

/** The SHA-256 of a text, in hex. A corrected file names the text it corrects by this. */
export async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** What one quiz asks, as one string: the order of questions, their words and their choices. */
export const quizWords = (questions) => JSON.stringify(questions.map((q) => [q.prompt, q.choices]));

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
  // A corrected lesson replaces text only while that text is still exactly what the file says it corrects, so a
  // lesson the owner has since edited is never touched.
  for (const l of wanted.filter((x) => x.was && String(bodies.get(x.id) || '').trim())) {
    if ((await sha256(bodies.get(l.id))) === l.was) empty.push(l);
  }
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
        .select('id, user_id, buyer_email, product_id, price_cents, status, test, paid_at, shipped_at')
        .neq('status', 'pending')
        .order('paid_at', { ascending: false }),
      ms
    ),
  ]);
  const bad = [products, files, orders].find((r) => !r.ok);
  return bad || { ok: true, products: products.data || [], files: files.data || [], orders: orders.data || [] };
}

/** What the refund terms give for one order today, from that buyer's own records. Reads only. */
export async function refundFacts(client, order, products, { ms } = {}) {
  const mine = (table, columns) => call(client.from(table).select(columns).eq('user_id', order.user_id), ms);
  const [lessons, progress, downloads, certificates] = await Promise.all([
    call(client.from('academy_lessons').select('course_id').eq('status', 'published'), ms),
    mine('academy_progress', 'lesson_id, completed_at'),
    mine('academy_downloads', 'product_id'),
    mine('academy_certificates', 'course_id, revoked_at'),
  ]);
  const bad = [lessons, progress, downloads, certificates].find((r) => !r.ok);
  if (bad) return bad;
  const size = {};
  for (const l of lessons.data || []) size[l.course_id] = (size[l.course_id] || 0) + 1;
  const found = refundCheck({
    order,
    size,
    prices: Object.fromEntries(products.map((p) => [p.id, p.price_cents])),
    progress: progress.data || [],
    downloads: downloads.data || [],
    certificates: (certificates.data || []).filter((c) => !c.revoked_at),
  });
  const title = (id) => products.find((p) => p.id === id)?.title || id;
  const message = [
    `Day ${found.days} of ${REFUND_DAYS}.`,
    found.downloaded.length ? `Downloaded: ${found.downloaded.map(title).join(', ')}.` : 'Nothing downloaded.',
    found.substantial.length ? `Substantially completed: ${found.substantial.map(title).join(', ')}.` : 'No course substantially completed.',
    `The terms give ${money(found.refundCents / 100)}.`,
  ].join(' ');
  return { ok: true, message, ...found };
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

const dropQuizzes = (client, ids, ms, wait) => again(() => call(client.from('academy_quizzes').delete().in('id', ids), ms), wait);

/** One quiz, tried again when no answer comes. A half-made one is removed first, so it is never there twice. */
async function addQuiz(client, q, { ms, now, wait }) {
  let r;
  for (let n = 0; n < TRIES; n++) {
    r = await createQuiz(client, q.lesson_id, { title: q.title, passPct: q.pass_pct, text: q.text }, { ms, now: now + n * 1000 });
    if (r.ok || !r.id || !silent(r)) return r;
    await rest(wait * (n + 1));
    // The last reply may be the only thing lost: ask whether it was published before making another.
    const at = await again(() => call(client.from('academy_quizzes').select('status').eq('id', r.id), ms), wait);
    if (!at.ok) return r;
    if ([].concat(at.data || [])[0]?.status === 'published') return { ok: true };
    const gone = await dropQuizzes(client, [r.id], ms, wait);
    if (!gone.ok) return r;
  }
  return r;
}

/** Loads quizzes from the owner's private file. A lesson that already has a published quiz keeps it. */
export async function importQuizzes(client, text, { ms = IMPORT_MS, now: now0 = Date.now(), wait = 2000 } = {}) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return no('That file is not a quiz file.');
  }
  if (data?.format !== QUIZ_FORMAT || !Array.isArray(data.quizzes)) return no('That file is not a quiz file.');
  const [lessons, quizzes] = await Promise.all([
    again(() => call(client.from('academy_lessons').select('id'), ms), wait),
    again(() => call(client.from('academy_quizzes').select('id, lesson_id, status'), ms), wait),
  ]);
  const bad = [lessons, quizzes].find((r) => !r.ok);
  if (bad) return bad;
  const have = new Set((lessons.data || []).map((l) => l.id));
  const known = data.quizzes.filter((q) => have.has(q?.lesson_id));
  if (!known.length) return no('Load the lessons first, then the quizzes.');
  const published = new Map((quizzes.data || []).filter((q) => q.status === 'published').map((q) => [q.lesson_id, q.id]));
  // A draft quiz on one of these lessons is what an interrupted load left behind.
  const wantedLessons = new Set(known.map((q) => q.lesson_id));
  const halfMade = (quizzes.data || []).filter((q) => q.status === 'draft' && wantedLessons.has(q.lesson_id)).map((q) => q.id);
  if (halfMade.length) {
    const gone = await dropQuizzes(client, halfMade, ms, wait);
    if (!gone.ok) return gone;
  }
  let done = 0;
  let kept = 0;
  for (const q of known) {
    const taken = published.has(q.lesson_id);
    const old = published.get(q.lesson_id);
    if (taken) {
      // A corrected quiz replaces only the exact one it corrects.
      const now = q.was
        ? await again(() => call(client.from('academy_quiz_questions').select('prompt, choices').eq('quiz_id', old).order('position'), ms), wait)
        : null;
      if (!now?.ok || (await sha256(quizWords(now.data || []))) !== q.was) {
        kept += 1;
        continue;
      }
    }
    const r = await addQuiz(client, q, { ms, now: now0 + done * 10000, wait });
    if (!r.ok) return no(`${done} quizzes loaded, then one failed. ${r.message}`);
    if (taken) {
      const gone = await dropQuizzes(client, [old], ms, wait);
      if (!gone.ok) return no(`${done} quizzes loaded, then an old one could not be removed. ${gone.message}`);
    }
    done += 1;
  }
  return { ok: true, message: `${done} quizzes loaded and published.${kept ? ` ${kept} lessons already had one.` : ''}` };
}

const formatOf = (text) => {
  try {
    return JSON.parse(text)?.format || '';
  } catch {
    return '';
  }
};

/**
 * The owner's one step: from the private files, load the lessons, publish them, load the quizzes and put every
 * course on the owner's own "My courses" page. Safe to run again: nothing is duplicated or overwritten.
 */
export async function loadBook(client, texts, { ms = IMPORT_MS, wait = 2000 } = {}) {
  const lessonFile = texts.find((t) => formatOf(t) === IMPORT_FORMAT);
  const quizFile = texts.find((t) => formatOf(t) === QUIZ_FORMAT);
  if (!lessonFile && !quizFile) return no('Choose your lesson file and your quiz file.');
  const said = [];
  if (lessonFile) {
    const loaded = await again(() => importLessons(client, lessonFile, { ms }), wait);
    if (!loaded.ok) return loaded;
    said.push(loaded.message.replace(' as drafts', ''));
    for (const c of COURSES) {
      const out = await again(() => publishCourseLessons(client, c.id, { ms }), wait);
      if (!out.ok) return no(`${said.join(' ')} Publishing ${c.title} failed. ${out.message}`);
    }
  }
  if (quizFile) {
    const quizzes = await importQuizzes(client, quizFile, { ms, wait });
    if (!quizzes.ok) return no(`${said.join(' ')} ${quizzes.message} Choose both files again: it carries on where it stopped.`);
    said.push(quizzes.message);
  }
  const me = await again(() => call(client.auth.getUser(), ms), wait);
  const id = me.ok ? me.data?.user?.id : null;
  if (id) {
    const row = { user_id: id, product_id: 'complete-academy', source: 'grant', revoked_at: null };
    const mine = await again(() => call(client.from('academy_entitlements').upsert(row, { onConflict: 'user_id,product_id' }), ms), wait);
    if (!mine.ok) return no(`${said.join(' ')} The courses could not be added to your own page. ${mine.message}`);
  }
  const [lessons, quizzes, questions] = await Promise.all([
    again(() => call(client.from('academy_lessons').select('id').eq('status', 'published'), ms), wait),
    again(() => call(client.from('academy_quizzes').select('id').eq('status', 'published'), ms), wait),
    again(() => call(client.from('academy_quiz_questions').select('id, quiz_id'), ms), wait),
  ]);
  if (![lessons, quizzes, questions].every((r) => r.ok)) return { ok: true, message: `${said.join(' ')} The totals could not be read back.` };
  const live = new Set(quizzes.data.map((q) => q.id));
  const asked = questions.data.filter((q) => live.has(q.quiz_id)).length;
  return {
    ok: true,
    message: `${said.join(' ')} Now in the Academy: ${lessons.data.length} published lessons, ${quizzes.data.length} quizzes, ${asked} questions. All five courses are on your My courses page.`,
  };
}
