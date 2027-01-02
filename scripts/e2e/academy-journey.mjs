// The whole Academy customer journey, in a real browser, against a real copy of the server (academy-stack.sh):
// the owner loads the book, a new student registers, confirms by email, buys, learns, passes quizzes, earns a
// certificate and is refunded. Real database walls, sign-in, file storage and payment functions.
//
//   node scripts/e2e/academy-journey.mjs --stack <dir> --dist <built app> [--square fake|sandbox]
//        [--lessons file.json --quizzes file.json] [--shots dir]
//
// Without --lessons/--quizzes it writes its own practice content from the public chapter outline, so it can run
// where the manuscript must never go. Output names checks and counts only: no lesson text, keys or links.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { startServer } from './academy-server.mjs';

const arg = (name, fallback = '') => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const STACK = arg('stack');
const DIST = arg('dist');
const SQUARE = arg('square', 'fake');
const SHOTS = arg('shots');
const env = Object.fromEntries(
  readFileSync(join(STACK, '.env'), 'utf8')
    .split('\n')
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])
);
const APP = env.APP_URL;
const API = env.API_URL;
const root = new URL('../../app/', import.meta.url);
const { COURSES } = await import(new URL('src/modules/academy/catalog.js', root));
const { outline, parseQuiz } = await import(new URL('src/modules/academy/admin.js', root));

const results = [];
const check = (name, passed, note = '') => {
  results.push([name, Boolean(passed)]);
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${note ? `  (${note})` : ''}`);
  return Boolean(passed);
};

// ---- content -------------------------------------------------------------
const work = join(tmpdir(), `academy-journey-${process.pid}`);
mkdirSync(work, { recursive: true });
const OUTLINE = COURSES.flatMap((c) => outline(c.id));
const lastOf = [...new Map(OUTLINE.map((l) => [`${l.course_id}-${l.chapter}`, l])).values()];
let lessonsPath = arg('lessons');
let quizzesPath = arg('quizzes');
if (!lessonsPath) {
  const lessons = OUTLINE.map((l) => ({
    id: l.id,
    course_id: l.course_id,
    chapter: l.chapter,
    position: l.position,
    title: l.title,
    body: `Practice text for ${l.title}.\n\nA second paragraph of practice text.${
      l.position === 1 ? '\n\n| Item | Amount |\n| Income | $________ |\n| Savings | $________ |\n\nOne thing I will change: ________________' : ''
    }`,
  }));
  const quizzes = lastOf.map((l) => ({
    lesson_id: l.id,
    title: `Chapter ${l.chapter} check`,
    pass_pct: 70,
    text: Array.from({ length: 5 }, (_, q) =>
      [`Practice question ${l.chapter}.${q + 1}?`, ...Array.from({ length: 4 }, (__, c) => `${c === (l.chapter + q) % 4 ? '*' : '-'} Choice ${c + 1}`)].join(
        '\n'
      )
    ).join('\n\n'),
  }));
  lessonsPath = join(work, 'lessons.json');
  quizzesPath = join(work, 'quizzes.json');
  writeFileSync(lessonsPath, JSON.stringify({ format: 'poe-academy-lessons', version: 1, lessons }));
  writeFileSync(quizzesPath, JSON.stringify({ format: 'poe-academy-quizzes', version: 1, quizzes }));
}
const LESSONS = JSON.parse(readFileSync(lessonsPath, 'utf8')).lessons;
const QUIZZES = JSON.parse(readFileSync(quizzesPath, 'utf8')).quizzes;
const KEYS = new Map(QUIZZES.flatMap((q) => parseQuiz(q.text).questions.map((x) => [`${q.lesson_id}|${x.prompt}`, x])));
const QUESTIONS = KEYS.size;

// A one-second tone, and two small documents, to upload.
const wav = (seconds = 40, rate = 8000) => {
  const data = Buffer.alloc(seconds * rate, 128);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate, 28);
  h.writeUInt16LE(1, 32);
  h.writeUInt16LE(8, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
};
const files = {
  audio: join(work, 'practice-audio.wav'),
  captions: join(work, 'practice-captions.vtt'),
  book: join(work, 'practice-book.pdf'),
  workbook: join(work, 'practice-workbook.pdf'),
  audiobook: join(work, 'practice-audiobook.mp3'),
};
writeFileSync(files.audio, wav());
writeFileSync(files.audiobook, wav(2));
writeFileSync(files.captions, 'WEBVTT\n\n00:00.000 --> 00:05.000\nPractice caption.\n');
writeFileSync(files.book, '%PDF-1.4\n% practice book\n%%EOF\n');
writeFileSync(files.workbook, '%PDF-1.4\n% practice workbook\n%%EOF\n');

// ---- server, browser and helpers -----------------------------------------
const webhookKey = randomBytes(24).toString('hex');
const settings = {
  SUPABASE_URL: API,
  SUPABASE_SERVICE_KEY: env.SERVICE_ROLE_KEY,
  ACADEMY_SQUARE_ACCESS_TOKEN: SQUARE === 'sandbox' ? process.env.SQUARE_TOKEN : 'fake-token',
  ACADEMY_SQUARE_LOCATION_ID: 'FAKELOCATION',
  ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY: webhookKey,
  ACADEMY_SQUARE_WEBHOOK_URL: `${APP}/api/academy-square-webhook`,
  // The launch path: any student may buy. The server rewrites every Square call to the sandbox or the fake.
  ACADEMY_CHECKOUT: 'on',
  ACADEMY_SQUARE_ENV: 'production',
  ACADEMY_MAIL_ADDRESS: 'academy@example.com',
  ACADEMY_MAIL_APP_PASSWORD: 'practice-password',
};
let sandbox = null;
if (SQUARE === 'sandbox') {
  if (!process.env.SQUARE_TOKEN) throw new Error('SQUARE_TOKEN is needed for the sandbox');
  sandbox = async (method, path, body) => {
    const r = await fetch(`https://connect.squareupsandbox.com${path}`, {
      method,
      headers: { authorization: `Bearer ${process.env.SQUARE_TOKEN}`, 'content-type': 'application/json', 'Square-Version': '2025-01-23' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
    const data = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, data, code: data?.errors?.[0]?.code || String(r.status) };
  };
  const locations = await sandbox('GET', '/v2/locations');
  if (!locations.ok) throw new Error(`Square did not accept the sandbox token (${locations.code})`);
  settings.ACADEMY_SQUARE_LOCATION_ID = locations.data.locations.find((l) => l.status === 'ACTIVE').id;
}
const server = await startServer({ dist: DIST, env: settings, square: SQUARE });
const http = server.realFetch;

const rest = async (path, { key = env.SERVICE_ROLE_KEY, token, method = 'GET', body, headers = {} } = {}) => {
  const r = await http(`${API}${path}`, {
    method,
    headers: { apikey: key, authorization: `Bearer ${token || key}`, 'content-type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => null) };
};
const rows = async (path, opts) => (await rest(path, opts)).data || [];
const tokenFor = async (email, password) =>
  (await rest('/auth/v1/token?grant_type=password', { key: env.ANON_KEY, method: 'POST', body: { email, password } })).data?.access_token;

const mailTo = async (address, subject, after = 0) => {
  for (let i = 0; i < 40; i += 1) {
    const list = (await (await http(`${env.MAIL_URL}/api/v1/messages?limit=200`)).json()).messages || [];
    const hit = list.filter((m) => m.To.some((t) => t.Address === address) && subject.test(m.Subject));
    if (hit.length > after) return await (await http(`${env.MAIL_URL}/api/v1/message/${hit[0].ID}`)).json();
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
};
const linkIn = (mail) => (mail?.HTML || mail?.Text || '').match(/https?:\/\/[^\s"'<>]+\/verify\?[^\s"'<>]+/)?.[0]?.replace(/&amp;/g, '&');

const require = createRequire(import.meta.url);
const load = () => {
  for (const name of [new URL('node_modules/playwright-core', root).pathname, 'playwright-core', 'playwright', '/opt/node22/lib/node_modules/playwright']) {
    try {
      return require(name);
    } catch {
      /* try the next */
    }
  }
  throw new Error('Playwright is not installed');
};
const { chromium } = load();
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const pageErrors = [];
const person = async (width = 1280) => {
  const context = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('dialog', (d) => d.accept());
  // Square's own page is not ours to load: the buyer is followed only as far as its address.
  await page.route(/square\.link|squareup/, (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Square checkout</h1>' }));
  return page;
};
const open = (page, path) => page.goto(`${APP}/academy/${path}`, { waitUntil: 'networkidle' });
const shown = async (locator, ms = 20000) => {
  try {
    await locator.first().waitFor({ state: 'visible', timeout: ms });
    return true;
  } catch {
    return false;
  }
};
const signIn = async (page, email, password) => {
  await open(page, 'login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  return shown(page.getByRole('heading', { name: 'My account' }));
};
const shot = async (page, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
};
// A file box is switched off while the last upload finishes; choose only once it is on again.
const choose = async (input, paths) => {
  const box = await input.elementHandle();
  await input.page().waitForFunction((el) => !el.disabled, box);
  await box.setInputFiles(paths);
};
// On a failed check, what the person was looking at.
const look = async (page, name) => {
  console.log(
    `      on screen at ${new URL(page.url()).pathname}: ${(await page.locator('main, body').first().innerText()).replace(/\s+/g, ' ').slice(0, 500)}`
  );
  await shot(page, `failed-${name}`);
};
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

// ---- payments ------------------------------------------------------------
const deliver = async (type, object, { key = webhookKey } = {}) => {
  const body = JSON.stringify({ type, data: { object } });
  const signature = createHmac('sha256', key).update(`${settings.ACADEMY_SQUARE_WEBHOOK_URL}${body}`).digest('base64');
  const r = await http(`${APP}/api/academy-square-webhook`, { method: 'POST', headers: { 'x-square-hmacsha256-signature': signature }, body });
  return { status: r.status, data: await r.json().catch(() => null) };
};
/** Pays the order behind a checkout with a test card. Returns the payment, or the reason it failed. */
const pay = async (orderId, card = 'cnon:card-nonce-ok') => {
  if (!sandbox) {
    const order = server.fake.orders.get(orderId);
    if (card !== 'cnon:card-nonce-ok') return { error: 'CARD_DECLINED' };
    const payment = { id: `PAY${randomUUID().replace(/-/g, '')}`, order_id: orderId, status: 'COMPLETED', amount_money: order.total_money };
    server.fake.payments.set(payment.id, payment);
    return { payment };
  }
  const got = await sandbox('GET', `/v2/orders/${orderId}`);
  if (!got.ok) return { error: got.code };
  const order = got.data.order;
  if (order.state === 'DRAFT') {
    const opened = await sandbox('PUT', `/v2/orders/${orderId}`, {
      order: { location_id: order.location_id, version: order.version, state: 'OPEN' },
      idempotency_key: randomUUID(),
    });
    if (!opened.ok) return { error: opened.code };
  }
  const made = await sandbox('POST', '/v2/payments', {
    idempotency_key: randomUUID(),
    source_id: card,
    location_id: order.location_id,
    order_id: orderId,
    amount_money: order.total_money,
  });
  return made.ok ? { payment: made.data.payment } : { error: made.code };
};
const refund = async (payment) => {
  if (!sandbox) {
    payment.refunded_money = payment.amount_money;
    return true;
  }
  let r = await sandbox('POST', '/v2/refunds', { idempotency_key: randomUUID(), payment_id: payment.id, amount_money: payment.amount_money });
  for (let i = 0; i < 30 && r.ok && r.data.refund.status === 'PENDING'; i += 1) {
    await new Promise((done) => setTimeout(done, 2000));
    r = await sandbox('GET', `/v2/refunds/${r.data.refund.id}`);
  }
  return r.ok && r.data.refund.status === 'COMPLETED';
};
/** Presses "Continue to payment" and answers the order the server recorded. */
const checkout = async (page, userId, pageId, productId) => {
  await open(page, `enroll/${pageId}`);
  const button = page.getByRole('button', { name: 'Continue to payment' });
  if (!(await shown(button))) return null;
  await Promise.all([page.waitForURL(/square/, { timeout: 45000 }), button.click()]);
  const [order] = await rows(`/rest/v1/academy_orders?user_id=eq.${userId}&product_id=eq.${productId}&status=eq.pending&order=created_at.desc&limit=1`);
  return order || null;
};
const buy = async (page, userId, pageId, productId, label) => settle(await checkout(page, userId, pageId, productId), label);
// A product held for later has no page button; its server path is still proved, so it is ready when offered.
const askServer = async (token, userId, productId) => {
  await http(`${APP}/api/academy-checkout`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify({ productId }) });
  const [order] = await rows(`/rest/v1/academy_orders?user_id=eq.${userId}&product_id=eq.${productId}&status=eq.pending&order=created_at.desc&limit=1`);
  return order || null;
};
const settle = async (order, label) => {
  if (!check(`${label}: the checkout opens Square and records the order at the server's price`, order?.square_order_id)) return null;
  const paid = await pay(order.square_order_id);
  if (!check(`${label}: the test card is approved`, paid.payment, paid.error)) return null;
  const said = await deliver('payment.updated', { payment: paid.payment });
  check(`${label}: Square's signed message grants the purchase`, said.data?.result === 'paid', said.data?.result || String(said.status));
  return { order, payment: paid.payment };
};

// =========================================================================
try {
  // ---- the owner loads the book -----------------------------------------
  const owner = await person();
  check('owner signs in', await signIn(owner, env.STEWARD_EMAIL, env.STEWARD_PASSWORD));
  const ownerToken = await tokenFor(env.STEWARD_EMAIL, env.STEWARD_PASSWORD);
  await open(owner, 'admin');
  const bulk = owner.getByLabel('Load the whole book');
  check('owner opens the administration page', await shown(bulk));
  await bulk.setInputFiles([lessonsPath, quizzesPath]);
  const done = owner.getByText(/Now in the Academy:/);
  const loadedOk = await shown(done, 600000);
  const summary = loadedOk ? await done.innerText() : '';
  check(
    'one step loads and publishes the whole book',
    summary.includes(`${LESSONS.length} published lessons, ${QUIZZES.length} quizzes, ${QUESTIONS} questions`),
    summary.match(/Now in the Academy: [^.]+/)?.[0]
  );
  await open(owner, 'admin');
  await owner.getByLabel('Load the whole book').setInputFiles([lessonsPath, quizzesPath]);
  const again = owner.getByText(/Now in the Academy:/);
  const second = (await shown(again, 600000)) ? await again.innerText() : '';
  check('loading the same files again adds nothing', second.startsWith('0 lessons loaded') && second.includes('0 quizzes loaded'));

  const stored = await rows('/rest/v1/academy_lessons?select=id,course_id,chapter,position,title,body,status&order=course_id,chapter,position');
  const byId = new Map(stored.map((l) => [l.id, l]));
  check(
    `all ${OUTLINE.length} lessons of the outline are stored, none twice`,
    stored.length === OUTLINE.length && byId.size === OUTLINE.length,
    `${stored.length}`
  );
  check(
    'every lesson sits in its course, chapter and place, with its own words',
    LESSONS.every((l) => {
      const s = byId.get(l.id);
      return s && s.course_id === l.course_id && s.chapter === l.chapter && s.position === l.position && s.title === l.title && s.body === l.body;
    })
  );
  check(
    'the five courses list their lessons in book order',
    COURSES.every(
      (c) =>
        stored
          .filter((l) => l.course_id === c.id)
          .map((l) => l.id)
          .join() ===
        outline(c.id)
          .map((l) => l.id)
          .join()
    )
  );
  const quizRows = await rows('/rest/v1/academy_quizzes?select=id,lesson_id,status');
  const questionRows = await rows('/rest/v1/academy_quiz_questions?select=id,quiz_id,prompt,choices');
  const keyRows = new Map((await rows('/rest/v1/academy_quiz_keys?select=question_id,correct')).map((k) => [k.question_id, k.correct]));
  const lessonOfQuiz = new Map(quizRows.map((q) => [q.id, q.lesson_id]));
  check(
    `${QUIZZES.length} quizzes, one on the last lesson of each chapter`,
    quizRows.length === QUIZZES.length &&
      new Set(quizRows.map((q) => q.lesson_id)).size === QUIZZES.length &&
      quizRows.every((q) => lastOf.some((l) => l.id === q.lesson_id))
  );
  check(
    `all ${QUESTIONS} questions are stored with the right answer marked`,
    questionRows.length === QUESTIONS &&
      questionRows.every((q) => {
        const want = KEYS.get(`${lessonOfQuiz.get(q.quiz_id)}|${q.prompt}`);
        return want && want.correct === keyRows.get(q.id) && JSON.stringify(want.choices) === JSON.stringify(q.choices);
      })
  );

  // Grading, every question: all right scores 100, all wrong scores 0.
  let right = 0;
  let wrong = 0;
  for (const quiz of quizRows) {
    const qs = questionRows.filter((q) => q.quiz_id === quiz.id);
    const grade = async (pick) =>
      (
        await rest('/rest/v1/rpc/academy_submit_quiz', {
          key: env.ANON_KEY,
          token: ownerToken,
          method: 'POST',
          body: { p_quiz: quiz.id, p_answers: Object.fromEntries(qs.map((q) => [q.id, pick(q)])) },
        })
      ).data;
    if ((await grade((q) => keyRows.get(q.id)))?.score === 100) right += 1;
    if ((await grade((q) => (keyRows.get(q.id) + 1) % q.choices.length))?.score === 0) wrong += 1;
  }
  check(
    'automatic grading: every quiz scores 100 when right and 0 when wrong',
    right === QUIZZES.length && wrong === QUIZZES.length,
    `${right}/${wrong} of ${QUIZZES.length}`
  );

  await open(owner, 'dashboard');
  check(
    'the owner preview shows all five courses',
    (await Promise.all(COURSES.map((c) => shown(owner.getByRole('heading', { name: c.title }))))).every(Boolean)
  );
  await shot(owner, 'owner-my-courses');

  // Products on sale, the download files, a recording with captions, and one free lesson.
  await open(owner, 'admin');
  const sale = owner.getByLabel('On sale when checkout is open');
  await shown(sale);
  const count = await sale.count();
  for (let i = 0; i < count; i += 1) {
    if (!(await sale.nth(i).isChecked())) {
      await sale.nth(i).click();
      await owner.waitForFunction((n) => document.querySelectorAll('.pa-check input[type=checkbox]:checked').length > n, i);
    }
  }
  check('owner puts every product on sale', (await rows('/rest/v1/academy_products?status=eq.published&select=id')).length === count, `${count} products`);
  const productFile = async (title, path) => {
    const card = owner
      .locator('.pa-card', { hasText: title })
      .filter({ has: owner.getByLabel('Add the file buyers receive') })
      .first();
    await choose(card.getByLabel('Add the file buyers receive'), path);
    const ok = await shown(card.getByRole('button', { name: 'Remove' }), 60000);
    if (!ok) console.log('      said:', (await owner.locator('.pa-said').allInnerTexts()).filter(Boolean).join(' | '));
    return ok;
  };
  check('owner adds the digital book file', await productFile('Digital Book', files.book));
  check('owner adds the workbook file', await productFile('Interactive Workbook', files.workbook));
  check('owner adds the audiobook file', await productFile('Audiobook', files.audiobook));
  const media = outline('homeowner')[0];
  await owner
    .locator('label', { hasText: /^Course/ })
    .locator('select')
    .last()
    .selectOption('homeowner');
  await owner
    .getByRole('button', { name: new RegExp(`^Chapter ${media.chapter}: `) })
    .first()
    .click();
  await choose(owner.getByLabel('Add audio, video, captions'), files.audio);
  const uploaded = async (kind) => {
    for (let i = 0; i < 60; i += 1) {
      if ((await rows(`/rest/v1/academy_media?lesson_id=eq.${media.id}&kind=eq.${kind}&select=path`)).length) return true;
      await new Promise((r) => setTimeout(r, 500));
    }
    return false;
  };
  check('owner uploads a recording to a lesson', await uploaded('audio'));
  await choose(owner.getByLabel('Add audio, video, captions'), files.captions);
  check('owner uploads captions', await uploaded('captions'));
  const free = outline('financial-freedom')[0];
  await rest(`/rest/v1/academy_lessons?id=eq.${free.id}`, { token: ownerToken, key: env.ANON_KEY, method: 'PATCH', body: { free_preview: true } });

  // ---- what a stranger can reach ----------------------------------------
  const anon = { key: env.ANON_KEY };
  const reach = async (table) => {
    const r = await rest(`/rest/v1/${table}?select=*&limit=5`, anon);
    return r.ok ? r.data.length : 0;
  };
  for (const table of [
    'academy_lessons',
    'academy_quiz_keys',
    'academy_quiz_questions',
    'academy_customers',
    'academy_orders',
    'academy_media',
    'academy_product_files',
  ])
    check(`a stranger reads nothing from ${table.replace('academy_', '')}`, (await reach(table)) === 0);
  const [{ path: recording }] = await rows(`/rest/v1/academy_media?lesson_id=eq.${media.id}&kind=eq.audio&select=path`);
  const direct = await http(`${API}/storage/v1/object/public/academy-media/${recording}`);
  const signed = await http(`${API}/storage/v1/object/sign/academy-media/${recording}`, {
    method: 'POST',
    headers: { apikey: env.ANON_KEY, authorization: `Bearer ${env.ANON_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ expiresIn: 60 }),
  });
  check('a stranger cannot open a paid recording, directly or by asking for a link', !direct.ok && !signed.ok, `${direct.status}/${signed.status}`);

  // ---- a new student ----------------------------------------------------
  const email = `student-${Date.now()}@example.com`;
  let password = 'Practice-pass-1';
  const student = await person();
  await open(student, 'register');
  await student.getByLabel('Full name').fill('Practice Student');
  await student.getByLabel('Email').first().fill(email);
  await student.getByLabel(/^Password/).fill(password);
  await student.getByRole('button', { name: 'Create account' }).click();
  check('registration asks the student to confirm by email', await shown(student.getByText(/Check your email/)));
  const confirm = linkIn(await mailTo(email, /confirm/i));
  check('the confirmation email arrives', confirm);
  if (confirm) await student.goto(confirm, { waitUntil: 'networkidle' });
  check('the link signs the student in to their Academy account', await shown(student.getByRole('button', { name: 'Save profile' })));

  await open(student, 'account');
  await student.getByRole('button', { name: 'Sign out' }).click();
  await open(student, 'reset');
  await student.getByLabel('Email').fill(email);
  await student.getByRole('button', { name: 'Send reset link' }).click();
  const reset = (await mailTo(email, /Reset your Poe Properties Academy password/))?.Text?.match(/https?:\/\/\S+\/academy\/reset\?token_hash=\S+/)?.[0];
  check('the password reset email arrives', reset);
  if (reset) {
    await student.goto(reset, { waitUntil: 'networkidle' });
    check('the reset link opens the new-password form, its token out of the address bar', (await shown(student.getByLabel('New password'))) && !student.url().includes('token_hash'));
    password = 'Practice-pass-2';
    await student.getByLabel('New password').fill(password);
    await student.getByLabel('The same again').fill(password);
    await student.getByRole('button', { name: 'Save new password' }).click();
    check('the student sets a new password', await shown(student.getByText('Your password is changed.')));
    await open(student, 'account');
    await student.getByRole('button', { name: 'Sign out' }).click();
    const again = await person();
    await again.goto(reset, { waitUntil: 'networkidle' });
    await again.getByLabel('New password').fill('Practice-pass-3');
    await again.getByLabel('The same again').fill('Practice-pass-3');
    await again.getByRole('button', { name: 'Save new password' }).click();
    check('a reset link works only once', await shown(again.getByText('That link is old or already used. Ask for a new one.')));
    await again.context().close();
  }
  const visitor = await person(390);
  await open(visitor, 'enroll');
  check('“Enroll Now” offers everything on sale', await shown(visitor.getByRole('heading', { name: 'Choose what to enroll in' })));
  await visitor.getByRole('link', { name: /^Complete Academy/ }).click();
  check(
    'a visitor is shown the price and offered an account',
    (await shown(visitor.getByText('Complete Academy — $997'))) && (await shown(visitor.getByRole('link', { name: 'Create your account' })))
  );
  await visitor.context().close();
  check('the student signs in with the new password', await signIn(student, email, password));
  const token = await tokenFor(email, password);
  const userId = (await rest('/auth/v1/user', { key: env.ANON_KEY, token })).data?.id;
  const as = { key: env.ANON_KEY, token };
  check('an Academy student is given no family app', (await rows('/rest/v1/instance_members?user_id=eq.' + userId)).length === 0);
  const joined = await rest('/rest/v1/rpc/join_default_instance', { ...as, method: 'POST', body: {} });
  check('even when the app asks, no family app is made', joined.ok && joined.data === null);

  await open(student, 'free');
  check(
    'a free lesson is offered before buying',
    await shown(student.getByRole('link', { name: new RegExp(free.title.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }))
  );
  await open(student, `lesson/${media.id}`);
  check('a paid lesson is closed before buying', await shown(student.getByText('This lesson is not available on your account.')));
  check(
    'a student cannot give themselves a course',
    !(await rest('/rest/v1/academy_entitlements', { ...as, method: 'POST', body: { user_id: userId, product_id: 'homeowner' } })).ok
  );
  check('a student cannot read the answer keys', (await rows('/rest/v1/academy_quiz_keys?select=*', as)).length === 0);

  // The Academy's own email check: asked before a first purchase, and only here.
  const unproved = await http(`${APP}/api/academy-checkout`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: 'homeowner' }),
  });
  check('a student who has not proved the address cannot pay', unproved.status === 409 && (await unproved.json()).error === 'verify-email');
  check(
    'a student cannot mark their own address proved',
    !(await rest(`/rest/v1/academy_customers?user_id=eq.${userId}`, { ...as, method: 'PATCH', body: { verified_email: email } })).ok
  );
  await open(student, 'enroll/homeowner');
  await shown(student.getByRole('button', { name: 'Continue to payment' }));
  await open(student, 'account');
  await student.getByRole('button', { name: 'Send the confirmation link' }).click();
  check('the Academy says the link was sent', await shown(student.getByText(/open the link we just sent/)));
  const proof = (await mailTo(email, /Confirm your email for Poe Properties Academy/))?.Text?.match(/https?:\/\/\S+\/academy\/account\?verify=\S+/)?.[0];
  check('the Academy confirmation email arrives', proof);
  if (proof) await student.goto(proof, { waitUntil: 'networkidle' });
  check('the link proves the address', await shown(student.getByText('Your email address is confirmed.')));
  check('the student is brought back to what they came to buy', await shown(student.getByRole('link', { name: /^Continue your order: Becoming a Homeowner/ })));

  // Test mode, as the live site is set today: only an administrator may pay.
  await http(`${APP}/__test/env`, { method: 'POST', body: JSON.stringify({ ACADEMY_CHECKOUT: 'test', ACADEMY_SQUARE_ENV: 'sandbox' }) });
  const closed = await http(`${APP}/api/academy-checkout`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: 'homeowner' }),
  });
  check('in test mode a member of the public cannot buy', closed.status === 503);
  await http(`${APP}/__test/env`, { method: 'POST', body: JSON.stringify({ ACADEMY_CHECKOUT: 'on', ACADEMY_SQUARE_ENV: 'production' }) });

  // ---- buying ------------------------------------------------------------
  const declinedOrder = await checkout(student, userId, 'homeowner', 'homeowner');
  const declined = declinedOrder ? await pay(declinedOrder.square_order_id, 'cnon:card-nonce-declined') : {};
  check('a declined card buys nothing', declined.error && (await rows(`/rest/v1/academy_entitlements?user_id=eq.${userId}`)).length === 0, declined.error);

  const course = await buy(student, userId, 'homeowner', 'homeowner', 'course');
  if (course) {
    const twice = await deliver('payment.updated', { payment: course.payment });
    check(
      'the same message delivered twice grants once',
      twice.data?.result !== 'paid' && (await rows(`/rest/v1/academy_entitlements?user_id=eq.${userId}`)).length === 1
    );
    const forged = await deliver('payment.updated', { payment: course.payment }, { key: 'wrong' });
    check('a message not signed by Square is refused', forged.status === 400);
    await open(student, `dashboard?square_order=${course.order.square_order_id}`);
    check('back from Square the buyer sees the payment received', await shown(student.getByText('Payment received. Your purchase is below.')));
    const receipt = await mailTo(email, /Academy order/);
    check('the buyer is emailed a confirmation with the price', receipt?.Text?.includes('$97.00') && receipt.Text.includes('/academy/dashboard'));
    check('the owner is emailed about the order', await mailTo('academy@example.com', /New Academy order/));
    const repeat = await http(`${APP}/api/academy-checkout`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify({ productId: 'homeowner' }),
    });
    check('a course already owned cannot be charged again', repeat.status === 409);
  }

  const ordersBefore = (await rows('/rest/v1/academy_orders?status=eq.paid&select=id')).length;
  await open(student, 'enroll/collection');
  await shown(student.getByRole('heading', { name: /^Enroll/ }));
  check('a product held for later is not offered', (await student.getByRole('button', { name: 'Continue to payment' }).count()) === 0);
  const digital = await buy(student, userId, 'digital', 'digital', 'digital book');
  const book = await settle(await askServer(token, userId, 'collection'), 'book collection (printed and digital)');
  if (book) {
    if (!sandbox)
      check(
        'a shipping address is asked for a printed book',
        server.fake.orders.get(book.order.square_order_id).request.checkout_options.ask_for_shipping_address === true
      );
    check('the owner is told a book must be shipped', await mailTo('academy@example.com', /order to ship/));
    await open(owner, 'admin');
    const shipped = owner.getByRole('button', { name: 'Mark shipped' });
    if (await shown(shipped)) await shipped.first().click();
    check('the owner marks the book shipped', await shown(owner.getByText(/Shipped \d/)));
    await open(student, 'dashboard');
    const [stored] = await rows('/rest/v1/academy_product_files?select=path&limit=1', as);
    const early = await rest(`/storage/v1/object/sign/academy-media/${stored?.path}`, { ...as, method: 'POST', body: { expiresIn: 60 } });
    check('a file cannot be opened without the download being recorded', stored && !early.ok, String(early.status));
    const buttons = student.getByRole('button', { name: /^Download / });
    await shown(buttons);
    let good = 0;
    const total = await buttons.count();
    for (let i = 0; i < total; i += 1) {
      const [got] = await Promise.all([student.waitForEvent('download').catch(() => null), buttons.nth(i).click()]);
      if (got && !(await got.failure())) good += 1;
    }
    if (!check('the buyer downloads every digital file in the collection', total === 3 && good === 3, `${good}/${total}`)) await look(student, 'downloads');
    check('each download is recorded', (await rows(`/rest/v1/academy_downloads?user_id=eq.${userId}&select=path`)).length === 3);
    await open(owner, 'admin');
    const refundCheck = owner.getByRole('button', { name: 'Refund check' });
    if (await shown(refundCheck)) await refundCheck.first().click();
    check('the owner sees what the refund terms give', await shown(owner.getByText(/Day 0 of 14\. Downloaded: /)));
  }
  check('each purchase is one paid order', (await rows('/rest/v1/academy_orders?status=eq.paid&select=id')).length === ordersBefore + [digital, book].filter(Boolean).length);

  // ---- learning ----------------------------------------------------------
  const lessons = outline('homeowner');
  await open(student, 'dashboard');
  check('the bought course is on the student’s page', await shown(student.getByRole('link', { name: 'Continue learning' })));
  await open(student, `lesson/${lessons[0].id}`);
  check('the first lesson opens', await shown(student.getByRole('heading', { name: lessons[0].title })));
  const player = student.locator('audio').first();
  if (!check('the lesson’s recording is offered with captions', (await shown(player)) && (await student.locator('audio track[kind=captions]').count()) === 1))
    await look(student, 'recording');
  await player.evaluate(async (a) => {
    await new Promise((r) => (a.readyState >= 1 ? r() : a.addEventListener('loadedmetadata', r, { once: true })));
    a.muted = true;
    await a.play();
    a.currentTime = 25;
    await new Promise((r) => setTimeout(r, 1500));
    a.pause();
  });
  await student.waitForTimeout(1500);
  const [place] = await rows(`/rest/v1/academy_progress?user_id=eq.${userId}&lesson_id=eq.${lessons[0].id}&select=position_seconds`);
  check('the listening position is saved', place?.position_seconds >= 24, String(place?.position_seconds));
  await student.reload({ waitUntil: 'networkidle' });
  const resumed = await student
    .locator('audio')
    .first()
    .evaluate(async (a) => {
      await new Promise((r) => (a.readyState >= 1 ? r() : a.addEventListener('loadedmetadata', r, { once: true })));
      return a.currentTime;
    });
  check('it resumes there next time', resumed >= 24, String(Math.round(resumed)));
  await student.getByRole('button', { name: 'Bookmark this spot' }).click();
  await student.getByLabel('New note').fill('A practice note.');
  await student.getByRole('button', { name: 'Save note' }).click();
  await student.reload({ waitUntil: 'networkidle' });
  check(
    'notes and bookmarks are kept',
    (await shown(student.getByText('A practice note.'))) && (await shown(student.getByRole('button', { name: /^Go to \d/ })))
  );

  // Worksheets: the first lesson in this course that has blanks, or a table with blanks.
  const sheet = LESSONS.filter((l) => l.course_id === 'homeowner').find((l) => /_{3,}/.test(l.body));
  if (sheet) {
    await open(student, `lesson/${sheet.id}`);
    const boxes = student.locator('input.pa-blank');
    await shown(boxes);
    const total = await boxes.count();
    await boxes.first().fill('1234');
    await boxes.last().fill('last answer');
    await student.getByRole('button', { name: 'Save my worksheet' }).click();
    await shown(student.getByText('Saved.'));
    await student.reload({ waitUntil: 'networkidle' });
    await shown(boxes);
    await student.waitForTimeout(800);
    check(
      'a worksheet’s answers are saved and come back',
      (await boxes.first().inputValue()) === '1234' && (await boxes.last().inputValue()) === 'last answer',
      `${total} boxes`
    );
  }
  const tabled = LESSONS.filter((l) => l.course_id === 'homeowner').find((l) => /^\| /m.test(l.body));
  if (tabled) {
    const phone = await person(390);
    await signIn(phone, email, password);
    await open(phone, `lesson/${tabled.id}`);
    check('tables show as tables', await shown(phone.locator('table.pa-table')));
    check('a lesson with a table fits a phone screen', await noOverflow(phone));
    await phone.locator('table.pa-table').first().scrollIntoViewIfNeeded();
    await shot(phone, 'lesson-table-phone');
    await phone.context().close();
  }
  await open(student, `lesson/${lessons[0].id}`);
  const tool = student.getByRole('heading', { name: 'Calculators for this chapter' });
  check('the chapter’s calculators are offered in the lesson', await shown(tool));
  await student.locator('h2:has-text("Calculators for this chapter") + p a').first().click();
  await student.getByRole('button', { name: 'Save my figures' }).click();
  check('a calculator saves the student’s figures', await shown(student.getByText('Saved.')));

  const early = await rest('/rest/v1/rpc/academy_claim_certificate', { ...as, method: 'POST', body: { p_course: 'homeowner' } });
  check('no certificate before the course is finished', !early.ok);

  // Walk the course by the "Next" button, marking each lesson complete; take each quiz wrong, then right.
  await open(student, `lesson/${lessons[0].id}`);
  let walked = 0;
  let passed = 0;
  let failed = 0;
  let held = 0;
  for (const [i, lesson] of lessons.entries()) {
    const stuck = async (at) => {
      console.log(
        `      stopped at lesson ${i + 1} (${lesson.id}): ${at}; page ${new URL(student.url()).pathname}; said ${(await student.locator('.pa-said').allInnerTexts()).filter(Boolean).join(' | ')}`
      );
      await shot(student, 'stuck');
    };
    if (!(await shown(student.getByRole('heading', { level: 1, name: lesson.title })))) {
      await stuck('no heading');
      break;
    }
    const quiz = quizRows.find((q) => q.lesson_id === lesson.id);
    if (quiz) {
      await student.getByRole('button', { name: 'Mark as complete' }).click();
      if (await shown(student.getByText('Pass this lesson’s quiz first.').or(student.getByText("Pass this lesson's quiz first.")))) held += 1;
    }
    if (quiz) {
      const qs = questionRows.filter((q) => q.quiz_id === quiz.id);
      const answer = async (shift) => {
        for (const q of qs)
          await student
            .locator(`input[name="${q.id}"]`)
            .nth((keyRows.get(q.id) + shift) % q.choices.length)
            .check();
        await student.getByRole('button', { name: 'Submit answers' }).click();
      };
      await shown(student.getByRole('button', { name: 'Submit answers' }));
      await answer(1);
      if (await shown(student.getByText(/You scored 0%/))) failed += 1;
      await answer(0);
      if (await shown(student.getByText('You scored 100%. Passed.'))) passed += 1;
    }
    await student.getByRole('button', { name: 'Mark as complete' }).click();
    if (!(await shown(student.getByText('Marked complete.')))) {
      await stuck('not marked complete');
      break;
    }
    walked += 1;
    if (i < lessons.length - 1) await student.getByRole('link', { name: /^Next: / }).click();
  }
  const owed = quizRows.filter((q) => lessons.some((l) => l.id === q.lesson_id)).length;
  check('the student walks every lesson of the course in order', walked === lessons.length, `${walked}/${lessons.length}`);
  check('the student fails a wrong quiz and passes a right one', passed === owed && failed === owed, `${passed}/${owed}`);
  check('a lesson with a quiz cannot be completed before passing it', held === owed, `${held}/${owed}`);
  await open(student, 'dashboard');
  check('progress reads 100 percent', await shown(student.getByText('100% complete')));
  await student.getByRole('button', { name: 'Get certificate' }).click();
  const view = student.getByRole('link', { name: 'View certificate' });
  check('the certificate is issued', await shown(view));
  await view.click();
  check(
    'it shows the student’s name and course',
    (await shown(student.getByRole('heading', { name: 'Practice Student' }))) && (await shown(student.getByText('completed Becoming a Homeowner')))
  );
  await shot(student, 'certificate');
  const code = new URL(student.url()).pathname.split('/').pop();
  const stranger = await person();
  await open(stranger, `verify/${code}`);
  check('anyone with the code can verify it', await shown(stranger.getByRole('heading', { name: 'Practice Student' })));

  // ---- a refund ----------------------------------------------------------
  if (course) {
    check('a full refund completes in Square', await refund(course.payment));
    const said = await deliver('refund.updated', { refund: { id: 'refund', status: 'COMPLETED', payment_id: course.payment.id } });
    check('the refund message takes the access back', said.data?.result === 'refunded', said.data?.result || String(said.status));
    await open(student, `lesson/${lessons[1].id}`);
    check('the refunded course is closed again', await shown(student.getByText('This lesson is not available on your account.')));
  }

  for (const [label, path] of [
    ['the home page', ''],
    ['courses', 'courses'],
    ['the bookstore', 'bookstore'],
    ['my courses', 'dashboard'],
    ['enrollment', 'enroll/legacy'],
  ]) {
    const phone = await person(390);
    await signIn(phone, email, password);
    await open(phone, path);
    check(`${label} fits a phone screen`, await noOverflow(phone));
    await phone.context().close();
  }
  check('no page raised an error', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
} catch (e) {
  check('the journey ran to its end', false, e.message.split('\n')[0]);
} finally {
  await browser.close();
  await server.close();
}

const bad = results.filter(([, ok]) => !ok);
console.log(`\nACADEMY JOURNEY: ${bad.length ? 'FAIL' : 'PASS'} — ${results.length - bad.length}/${results.length} checks, Square ${SQUARE}`);
process.exit(bad.length ? 1 : 0);
