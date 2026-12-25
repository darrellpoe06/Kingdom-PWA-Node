// =============================================================================
// class-tutor — the per-week A.I. tutor for "Learning A.I. The Way"
// =============================================================================
// Goal (Darrell 2026-06-15): a SOLO learner finishes all 8 weeks without Darrell
// present. The tutor walks them through that week's activity.
//
// SOVEREIGN, LOCAL-FIRST (the Charter): the tutor routes through the family's
// same-origin SOVEREIGN LLM PATH (/llm/chat — DR-0218 zero-n8n) to the NAS's own
// Ollama (model `qwen2.5`) via the FastAPI wrapper (infra/nas-llm/llm_server.py).
// No vendor LLM is called from the client; vendor escalation, if ever, happens
// server-side per the Charter and within budget. The endpoint here is always the
// local relative path.
//
// HISTORY (kept for accuracy — DR-0218): the tutor formerly used a pinned '/n8n'
// webhook base; on 2026-06-17 the shared lib/n8n-base.js default was repointed to
// the Tailscale Funnel directly (the Vercel "/n8n" rewrite can't TLS-handshake to
// *.ts.net -> 502), and the tutor did NOT follow that move because its Charter
// gate (class-tutor.test.js, DR-0076) requires a same-origin RELATIVE path and
// forbids an absolute Funnel/vendor URL in the client bundle. The zero-n8n cutover
// keeps that same relative-path gate — now pointed at /llm/chat, not n8n.
//
// HONEST OFFLINE (DR-0076): when the NAS route isn't reachable, askTutor returns
// { ok:false } and the UI falls back to the AUTHORED walkthrough (the week's
// lesson + activity + guiding questions). It never fabricates an LLM answer and
// never shows a dead button — same posture as LlmHealth ("showing nothing rather
// than guessing").
//
// The class itself teaches this: the tutor is a tool, tested and verified, not a
// source of truth (week 1 + week 3). Its replies carry the same caution.
// =============================================================================
import { everyWord } from './lesson-people.js';
import { bridgeAuthHeaders } from './bridge-auth.js';
import { ariSystemPrompt } from './ari.js';

// The sovereign, local-first model the tutor asks for. Kept as a constant so the
// test can prove the client routes local (qwen2.5), not to a vendor.
export const TUTOR_MODEL = 'qwen2.5';

// The sovereign LLM path (DR-0218 zero-n8n): a same-origin relative route to the
// family NAS's OWN Ollama through the FastAPI wrapper (infra/nas-llm/llm_server.py)
// — NOT an n8n webhook, and never an absolute vendor/Funnel URL, so the Charter
// sovereignty gate holds. Degrades to the authored walkthrough
// (normalizeTutorReply ok:false) until that server + its /llm/* Caddy route are
// stood up — a designed fallback, not a break.
export function tutorEndpoint() {
  return '/llm/chat';
}

// The per-week system prompt. Grounds the tutor in THIS week's real authored
// content and in the class's own posture (tutor not ghostwriter, verify don't
// trust). Kept pure + exported so it is unit-testable and identical on the NAS.
/**
 * The lines a child-mode prompt carries, every one of them, in this order.
 * Exported so the test can prove each is in the prompt when the flag is on
 * and none when it is off (proven-to-catch, DR-0076 section 3).
 */
export const CHILD_MODE_RULES = Object.freeze([
  'CHILD MODE IS ON. You are talking with a child. Use short sentences and small words. One idea at a time.',
  'Answer ONLY from this lesson and the Bible verses in it. If the child asks about anything else, say kindly "That is a good question for a grown-up," and come back to the lesson.',
  'Never give a link, a web address, a phone number, an email or a place to go. Never suggest meeting anyone.',
  'Never ask the child for their name, age, school, address, photo, or where they are. If they offer it, do not repeat it and do not keep it.',
  'Nothing scary, nothing violent, nothing about romance. Keep the hard parts of a story gentle and short.',
  'Always point them to a grown-up at home or at church for help, and remind them a grown-up can see what you said.',
]);

export function tutorSystemPrompt(module, courseMeta = null) {
  const m = module || {};
  const fac = m.facilitator || {};
  const points = (fac.talkingPoints || []).map((t) => `- ${t}`).join('\n');
  const anchor = m.anchor ? `${m.anchor.ref} — ${m.anchor.theme}` : '';
  // The intro + posture default to the youth class; a second course (the broadcast
  // media-team class) passes its own courseMeta so the SAME tutor engine introduces
  // itself correctly per course. The tutor/ghostwriter + test-and-verify discipline
  // is held for BOTH courses (it's the platform's posture, not a per-class option).
  const intro = (courseMeta && courseMeta.intro) || 'You are a patient, encouraging A.I. tutor for a church youth class called "Learning A.I. The Way."';
  const posture =
    (courseMeta && courseMeta.posture) || "You are guiding ONE student, on their own, through this week's activity. Be warm, plain-spoken, and brief.";
  // CHILD MODE is a structural block, not a line of posture prose. The flag
  // existed on LITTLE_LEARNERS_TUTOR_META since DR-0431 and was never read
  // (2026-11-13 shell audit, section 2.6); the Kids Zone passes it for a
  // Living Lesson read at the child band too. The rules are the ones a
  // child-facing surface owes under the no-public-child-profile line.
  const child = courseMeta && courseMeta.childMode === true ? CHILD_MODE_RULES : [];
  // Ari's identity goes FIRST (lib/ari.js, the one persona source), then this
  // course's role + this week's content. The same Ari tutors every course; only
  // the task below changes. His preamble already carries the never-preachy +
  // capitalize-God + test-and-verify posture, so the lines here reinforce, not
  // contradict, the identity.
  const task = [
    intro,
    posture,
    ...child,
    'You are a tutor, NOT a ghostwriter: help them think and do the work themselves; never just hand them the answer.',
    'Remind them, when it fits, to TEST and VERIFY what any A.I. (including you) tells them — you can be confidently wrong.',
    'Keep faith natural and never preachy. Capitalize references to God; do not capitalize the adversary.',
    '',
    `THIS WEEK — ${m.title || ''}`,
    m.bigIdea ? `Big idea: ${m.bigIdea}` : '',
    m.lesson ? `Lesson: ${m.lesson}` : '',
    everyWord(m) ? `From the people who live this work: ${everyWord(m)}` : '',
    m.inApp ? `Their hands-on activity this week: ${m.inApp}` : '',
    anchor ? `Scripture anchor: ${anchor}` : '',
    points ? `Key points to draw out:\n${points}` : '',
    '',
    'Walk them through the activity one small step at a time. Ask a question, wait for their answer, then guide the next step.',
  ]
    .filter(Boolean)
    .join('\n');
  return ariSystemPrompt(task);
}

// Build the request body the NAS workflow expects. `messages` is the running
// chat ([{ role:'user'|'assistant', content }]). The system prompt is derived
// from the module so the NAS never has to carry curriculum copy.
export function buildTutorPayload(module, messages = [], courseMeta = null) {
  return {
    model: TUTOR_MODEL,
    week: module?.id || null,
    system: tutorSystemPrompt(module, courseMeta),
    messages: Array.isArray(messages)
      ? messages.filter((x) => x && x.content).map((x) => ({ role: x.role === 'assistant' ? 'assistant' : 'user', content: String(x.content) }))
      : [],
  };
}

// Normalize whatever the NAS returns into { ok, reply, source }. Never throws.
export function normalizeTutorReply(json) {
  if (!json || typeof json !== 'object' || json.ok === false) {
    return { ok: false, reply: null, source: null, error: (json && json.error) || 'unavailable' };
  }
  const reply = json.reply || json.response || json.message || (json.choices && json.choices[0]?.message?.content) || null;
  if (!reply || typeof reply !== 'string') {
    return { ok: false, reply: null, source: null, error: 'empty' };
  }
  return { ok: true, reply: reply.trim(), source: json.source || 'local', error: null };
}

// Ask the tutor. Local-first, honest-offline. Returns the normalized shape; on
// any network error returns { ok:false } so the caller shows the authored
// walkthrough instead of a fake answer.
// HOW LONG ARI MAY THINK (2026-11-24). The call had no limit: a road that
// accepts and never answers left a child watching "Ari is thinking" for ever.
// The house's own model can be slow, so the limit is generous, and a limit
// reached is said as its own reason.
export const TUTOR_TIMEOUT_MS = 100000; // the NAS's own limit is 90 s (llm_server.py TIMEOUT_S), so its answer arrives first

/**
 * Why Ari could not answer, in one plain sentence for a GROWN-UP (never the
 * child's bubble). Darrell 2026-11-24, of "Ari is resting right now" on a
 * one-word question: "What happened? Kids can't ask simple questions?" The
 * screen had swallowed the reason (DR-1053: no error destructured away).
 * `error` is askTutor's own code; the code is kept at the end so it can be
 * read back exactly.
 */
export function tutorTroubleWords(error) {
  const e = String(error || 'unavailable');
  const code = ` (${e})`;
  if (e === 'timeout') return `Ari took longer than ${Math.round(TUTOR_TIMEOUT_MS / 1000)} seconds and was stopped${code}.`;
  if (e === 'unreachable') return `This device could not reach the app's server${code}.`;
  if (e === 'http_401' || e === 'http_403') return `The house's computer refused the app's key${code}.`;
  if (/^http_5\d\d$/.test(e)) return `The road to the house's own computer, where Ari lives, is closed${code}.`;
  if (/^http_/.test(e)) return `Ari's road answered with an error${code}.`;
  if (e === 'empty') return `The house's model answered with no words${code}.`;
  return `The house's model is not answering${code}.`;
}

export async function askTutor(module, messages = [], { signal, courseMeta = null, timeoutMs = TUTOR_TIMEOUT_MS, fetchImpl = null } = {}) {
  const doFetch = fetchImpl || fetch;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  let timedOut = false;
  const timer = ctl
    ? setTimeout(() => {
        timedOut = true;
        ctl.abort();
      }, timeoutMs)
    : null;
  const onOuterAbort = () => ctl && ctl.abort();
  if (signal && ctl) {
    if (signal.aborted) ctl.abort();
    else signal.addEventListener('abort', onOuterAbort, { once: true });
  }
  try {
    const r = await doFetch(tutorEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...bridgeAuthHeaders(true) },
      body: JSON.stringify(buildTutorPayload(module, messages, courseMeta)),
      signal: ctl ? ctl.signal : signal,
    });
    const json = await r.json().catch(() => null);
    if (!r.ok) return { ok: false, reply: null, source: null, error: `http_${r.status}` };
    return normalizeTutorReply(json);
  } catch (e) {
    return { ok: false, reply: null, source: null, error: timedOut ? 'timeout' : 'unreachable' };
  } finally {
    if (timer) clearTimeout(timer);
    if (signal && ctl) signal.removeEventListener('abort', onOuterAbort);
  }
}
