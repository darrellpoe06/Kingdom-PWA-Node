// =============================================================================
// Engagement - the in-app Engagement wedge: a daily Trivia loop + a basic
// two-way message thread, both on the existing Supabase feedback/realtime
// pattern (RLS-scoped per instance; INSERT-streamed via postgres_changes).
//
// Trivia renders the LIVE trivia_questions row when one exists (BG's own
// questions via engagement-sync.getActiveQuestion, live by default, gated only
// by the deterministic fidelity check); otherwise the authored John-18 anchor
// set below, dated honestly. The message thread is bound to subscribeMessages()
// so every signed-in family member sees the same lane live.
//
// Accessibility: white cards / #1A1815 body text (>= 16:1), #5A5751 secondary
// (~7:1), green #166534 + terracotta #B85838 verdicts (true red stays reserved
// for the Blood — DR-0099; 2026-07-28 review), all interactive
// elements keyboard-reachable with a visible #B85838 focus outline, labelled
// inputs, and aria-live regions for the verdict + the live thread.
// =============================================================================

import { holdEnter } from '../lib/enter-sends.js';
import React, { useEffect, useMemo, useState } from 'react';
import MessageWords from './MessageWords.jsx';
import { SectionTitle } from './shared.jsx';
import SectionTabs from './SectionTabs.jsx';
import TriviaToday from './TriviaToday.jsx';
import { onAuthChange } from '../lib/supabase.js';
import DirectMessages from './DirectMessages.jsx';
import MyProfile from './MyProfile.jsx';
import { ProfileAvatar } from './ProfileCard.jsx';
import { useProfiles, preferredName } from '../lib/use-profiles.js';
import { loadMyProfile } from '../lib/profiles-sync.js';
import { publishDmPublicKey, loadDmContacts, loadDmInvited } from '../lib/direct-messages-sync.js';
import {
  uploadTriviaAnswer, sendMessage, subscribeMessages,
  getActiveQuestion, getRecentQuestions, chooseTriviaSource,
} from '../lib/engagement-sync.js';
import { newestFirst } from '../lib/newest-first.js';

// -----------------------------------------------------------------------------
// FALLBACK trivia + sermon anchor. This is a FIXED anchor set from a specific
// message (John 18 / I Peter 5), NOT freshly-generated daily content — so the UI
// shows its real date and does not claim "today" (Darrell 2026-06-15: reports must
// be real, never painted freshness). It renders ONLY when today's set (TriviaToday, DR-2598) cannot load and no live
// row exists for the church instance: TriviaCard fetches the live source first
// (engagement-sync.getActiveQuestion — BG's OWN questions, live by default, no
// human-approval gate; the deterministic chooseTriviaSource/checkQuestionFidelity
// pair is the only thing between the row and the card). A live question renders
// with its OWN real date + provenance from the row; this anchor set stays honest
// about being an anchor set whenever it's what shows.
// -----------------------------------------------------------------------------
const ANCHOR_ISO = '2026-06-10';
const TODAY_ISO = ANCHOR_ISO; // kept so the question ids below stay stable

const SERMON_ANCHOR = {
  reference: 'I Peter 5',
  title: 'Let Go and Let God Help You',
};

/** Honest, human-readable date for the trivia anchor (UTC, no "today" claim). */
function fmtAnchor(iso) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  return new Date(t).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** Normalize a free-text answer for forgiving comparison. */
function normalize(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TRIVIA = [
  {
    id: `john18-${TODAY_ISO}-q1`,
    prompt: 'What was the name of the servant whose ear Peter cut off?',
    scripture: 'John 18:10',
    placeholder: 'Type the name...',
    accept: (n) => n.includes('malchus'),
    answerLabel: 'Malchus (John 18:10).',
  },
  {
    id: `john18-${TODAY_ISO}-q2`,
    prompt: 'What did Jesus tell Peter to do?',
    scripture: 'John 18:11',
    placeholder: 'In your own words...',
    accept: (n) =>
      n.includes('sword') || n.includes('sheath') || (n.includes('put') && n.includes('away')),
    answerLabel:
      'Put the sword away (John 18:11). Jesus then healed the servant’s ear (Luke 22:51).',
  },
];

// -----------------------------------------------------------------------------
// Trivia card — live-source switch. Fetches the active trivia_questions row (and
// the recent history) on mount and whenever auth flips, the same signedIn keying
// MessageThread uses for its subscription. The pure chooseTriviaSource decides:
// a real, fidelity-passing row renders live; anything else falls back to the
// authored anchor set with its honest dating. Both paths write answers through
// the same uploadTriviaAnswer lane.
// -----------------------------------------------------------------------------
export function TriviaCard({ signedIn }) {
  const [liveQuestion, setLiveQuestion] = useState(null);
  const [recentQuestions, setRecentQuestions] = useState([]);

  useEffect(() => {
    let alive = true;
    if (!signedIn) {
      // Signed out there is no instance to read from — the anchor set shows.
      setLiveQuestion(null);
      setRecentQuestions([]);
      return undefined;
    }
    getActiveQuestion().then((q) => { if (alive) setLiveQuestion(q); });
    getRecentQuestions(6).then((qs) => { if (alive) setRecentQuestions(qs); });
    return () => { alive = false; };
  }, [signedIn]);

  const source = chooseTriviaSource(liveQuestion);
  // The Bishop's own question first when there is one, then today's set from our lessons (DR-2598).
  return (
    <>
      {source.mode === 'live' ? <LiveTriviaCard question={source.question} recent={recentQuestions} /> : null}
      <TriviaToday signedIn={signedIn} backup={source.mode === 'live' ? null : <AnchorTriviaCard signedIn={signedIn} />} />
    </>
  );
}

// -----------------------------------------------------------------------------
// Live trivia card — renders one real trivia_questions row: BG's own question,
// its own scripture ref, and its own real message date/provenance (never the
// anchor's copy). Multiple choice (the row shape carries labeled choices);
// grading is app-side against correct_choice, answers flow through the same
// uploadTriviaAnswer path with question_uuid tying the answer to the row.
// -----------------------------------------------------------------------------
const SOURCE_LABELS = {
  'bg-email': "Bishop Gwin's own question",
  youtube: 'from the message broadcast',
};

function LiveTriviaCard({ question, recent }) {
  // result: { key, correct } for the picked choice; resets when the row changes.
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); }, [question.id]);

  const correctChoice = (question.choices || []).find(
    (ch) => String(ch.key) === String(question.correctChoice)
  );
  const dateIso = question.messageDate || question.activeDate;
  const sourceLabel = SOURCE_LABELS[question.source];
  const history = (recent || []).filter((q) => q.id !== question.id);

  function pick(choice) {
    const correct = String(choice.key) === String(question.correctChoice);
    setResult({ key: choice.key, correct });
    // Best-effort write; question_uuid ties the answer to the stored row.
    uploadTriviaAnswer({
      questionId: String(question.id),
      questionUuid: question.id,
      answer: choice.label,
      isCorrect: correct,
    });
  }

  return (
    <section aria-labelledby="trivia-heading" className="bg-white border border-[#1A1815] p-5 mb-6">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1">
        Featured Trivia{question.scriptureRef ? <> &middot; {question.scriptureRef}</> : null}
      </div>
      <h3
        id="trivia-heading"
        className="text-xl mb-1"
        style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}
      >
        {question.prompt}
      </h3>
      {/* Real provenance from the row — no date is painted when the row has none. */}
      {(dateIso || sourceLabel) && (
        <p className="text-[0.6875rem] text-[#5A5751] mb-4" style={{ fontFamily: '"Fraunces", serif' }}>
          {dateIso ? `From the message of ${fmtAnchor(dateIso)}` : 'From the pastor’s message'}
          {sourceLabel ? ` · ${sourceLabel}` : ''}.
        </p>
      )}

      <ul className="space-y-2">
        {(question.choices || []).map((choice) => {
          const picked = result && String(result.key) === String(choice.key);
          return (
            <li key={choice.key}>
              <button
                type="button"
                onClick={() => pick(choice)}
                aria-pressed={!!picked}
                className={`w-full text-left border px-3 py-2 text-sm focus:outline focus:outline-2 focus:outline-[#B85838] ${
                  picked
                    ? 'bg-[#1A1815] text-white border-[#1A1815]'
                    : 'border-[#1A1815] text-[#1A1815] hover:bg-[#FAF8F4]'
                }`}
                style={{ fontFamily: '"Fraunces", serif' }}
              >
                <span className="text-[0.6875rem] uppercase tracking-wider mr-2">{String(choice.key)}.</span>
                {choice.label}
              </button>
            </li>
          );
        })}
      </ul>

      {result && (
        <div role="status" className="mt-3 text-sm" style={{ fontFamily: '"Fraunces", serif' }}>
          {result.correct ? (
            <p className="text-[#166534] font-semibold">
              &#10003; Correct &mdash; {correctChoice ? correctChoice.label : String(question.correctChoice)}
              {question.scriptureRef ? ` (${question.scriptureRef})` : ''}.
            </p>
          ) : (
            <p className="text-[#B85838] font-semibold">
              Not quite. The answer is {correctChoice ? correctChoice.label : String(question.correctChoice)}
              {question.scriptureRef ? ` (${question.scriptureRef})` : ''}.
            </p>
          )}
          {question.note && <p className="text-[#5A5751] mt-1">{question.note}</p>}
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-5 pt-4 border-t border-[#E8E4DC]">
          <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#5A5751] font-semibold mb-2">
            Recent questions
          </div>
          <ul className="space-y-1">
            {history.map((q) => (
              <li key={q.id} className="text-xs text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
                {q.prompt}
                {q.messageDate ? ` — ${fmtAnchor(q.messageDate)}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

// -----------------------------------------------------------------------------
// Anchor trivia card — the honest fallback (see the anchor-set note above).
// -----------------------------------------------------------------------------
function AnchorTriviaCard({ signedIn }) {
  // answers: { [questionId]: { text, correct } }
  const [answers, setAnswers] = useState({});
  const [drafts, setDrafts] = useState({});

  function setDraft(id, text) {
    setDrafts((d) => ({ ...d, [id]: text }));
  }

  async function submit(q) {
    const text = (drafts[q.id] || '').trim();
    if (!text) return;
    const correct = q.accept(normalize(text));
    setAnswers((a) => ({ ...a, [q.id]: { text, correct } }));
    // Best-effort write; no-ops cleanly when signed out.
    uploadTriviaAnswer({ questionId: q.id, answer: text, isCorrect: correct });
  }

  return (
    <section aria-labelledby="trivia-heading" className="bg-white border border-[#1A1815] p-5 mb-6">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1">
        Featured Trivia &middot; {SERMON_ANCHOR.reference}
      </div>
      <h3
        id="trivia-heading"
        className="text-xl mb-1"
        style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}
      >
        {SERMON_ANCHOR.title}
      </h3>
      <p className="text-xs text-[#5A5751] mb-1" style={{ fontFamily: '"Fraunces", serif' }}>
        Two questions from the garden arrest &mdash; John 18. Answer below.
      </p>
      <p className="text-[0.6875rem] text-[#5A5751] mb-4" style={{ fontFamily: '"Fraunces", serif' }}>
        From the message of {fmtAnchor(ANCHOR_ISO)}. Today&rsquo;s questions did not load; open this page again for them.
      </p>

      <ol className="space-y-5">
        {TRIVIA.map((q, i) => {
          const result = answers[q.id];
          const inputId = `trivia-${q.id}`;
          return (
            <li key={q.id}>
              <label
                htmlFor={inputId}
                className="block text-sm mb-2"
                style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}
              >
                <span className="text-[#5A5751] mr-1">{i + 1}.</span>
                {q.prompt}{' '}
                <span className="text-[0.6875rem] uppercase tracking-wider text-[#5A5751]">
                  ({q.scripture})
                </span>
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(q);
                }}
                className="flex gap-2 flex-wrap"
              >
                <input
                  id={inputId}
                  type="text"
                  value={drafts[q.id] || ''}
                  onChange={(e) => setDraft(q.id, e.target.value)}
                  placeholder={q.placeholder}
                  autoComplete="off"
                  className="flex-grow min-w-[180px] border border-[#1A1815] px-3 py-2 text-sm text-[#1A1815] placeholder-[#5A5751] focus:outline focus:outline-2 focus:outline-[#B85838]"
                />
                <button
                  type="submit"
                  className="bg-[#1A1815] text-white px-4 py-2 text-xs uppercase tracking-wider font-semibold hover:bg-[#B85838] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
                >
                  {result ? 'Resubmit' : 'Submit'}
                </button>
              </form>

              {result && (
                <div role="status" className="mt-2 text-sm" style={{ fontFamily: '"Fraunces", serif' }}>
                  {result.correct ? (
                    <p className="text-[#166534] font-semibold">
                      &#10003; Correct &mdash; {q.answerLabel}
                    </p>
                  ) : (
                    <p className="text-[#B85838] font-semibold">
                      Not quite. The answer is {q.answerLabel}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!signedIn && (
        <p className="mt-4 text-xs text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
          You can play now &mdash; sign in (top of the page) so your answers are recorded for the church.
        </p>
      )}
    </section>
  );
}

// -----------------------------------------------------------------------------
// Live message thread
// -----------------------------------------------------------------------------
function MessageThread({ signedIn }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  // The face beside every family message (Darrell 2026-09-09: "users like to
  // see their picture") — one cached read per person who has spoken.
  const speakerIds = useMemo(() => messages.map((m) => m && m.userId), [messages]);
  const threadProfiles = useProfiles(speakerIds);

  useEffect(() => {
    if (!signedIn) {
      setMessages([]);
      return undefined;
    }
    const unsubscribe = subscribeMessages((items) => setMessages(items));
    return unsubscribe;
  }, [signedIn]);

  async function handleSend(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const result = await sendMessage(text);
    // Clear the draft ONLY on a real upload. The old `|| result?.skipped`
    // branch also cleared on insert-error/no-church, silently swallowing the
    // person's words (2026-07-03 claims audit). A signed-out skip keeps the
    // draft too — the sign-in note below the box already explains why.
    if (result?.uploaded) { setDraft(''); setSendError(null); }
    else setSendError(result?.skipped === 'signed-out'
      ? 'Sign in with your church account to send — your message is still here.'
      : `Could not send (${result?.skipped || 'error'}) — your message is still here.`);
    setSending(false);
  }

  return (
    <section aria-labelledby="thread-heading" className="bg-white border border-[#1A1815] p-5">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1">
        Church Family Thread &middot; Live
      </div>
      <h3
        id="thread-heading"
        className="text-xl mb-3"
        style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}
      >
        Two-way messages
      </h3>

      {!signedIn ? (
        <p className="text-sm text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
          Sign in (top of the page) to read and post in the live family thread.
        </p>
      ) : (
        <>
          <form onSubmit={handleSend} className="flex gap-2 flex-wrap mb-3">
            <label htmlFor="thread-input" className="sr-only">
              Message to the family thread
            </label>
            <input
              id="thread-input"
              onKeyDown={holdEnter}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              autoComplete="off"
              disabled={sending}
              className="flex-grow min-w-[180px] border border-[#1A1815] px-3 py-2 text-sm text-[#1A1815] placeholder-[#5A5751] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="bg-[#1A1815] text-white px-4 py-2 text-xs uppercase tracking-wider font-semibold hover:bg-[#B85838] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </form>
          {sendError && (
            <p role="status" className="mb-2 text-[0.6875rem] text-[#B85838]" style={{ fontFamily: '"Fraunces", serif' }}>{sendError}</p>
          )}
          <div
            role="log"
            aria-live="polite"
            aria-label="Message thread"
            className="border border-[#E8E4DC] bg-[#FAF8F4] p-3 mb-3 max-h-72 overflow-y-auto space-y-2"
          >
            {messages.length === 0 ? (
              <p className="text-xs text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
                No messages from the family yet — yours can be the first. Say hello above.
              </p>
            ) : (
              newestFirst(messages).map((m) => (
                <div key={m.id} className="text-sm">
                  <span className="inline-block align-middle mr-1.5">
                    <ProfileAvatar profile={threadProfiles[m.userId] || { displayName: m.displayName }} size={22} />
                  </span>
                  <span
                    className="font-semibold text-[#1A1815]"
                    style={{ fontFamily: '"Fraunces", serif' }}
                  >
                    {preferredName(threadProfiles[m.userId], m.displayName)}
                    {m.mine && (
                      <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] ml-1">
                        (you)
                      </span>
                    )}
                  </span>
                  <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] ml-2">
                    {formatTime(m.createdAt)}
                  </span>
                  <p className="text-[#1A1815] break-words" style={{ fontFamily: '"Fraunces", serif' }}>
                    <MessageWords text={m.body} />
                  </p>
                </div>
              ))
            )}
            {/* The house's standing WELCOME stands under the family's own words (Darrell
                2026-07-08: "Add an initial welcome message and filler to the
                public space"). Rendered as the house speaking — clearly ours,
                never a painted user message (DR-0076). */}
            <div className="border-l-2 border-[#5A6E3D] bg-white px-2.5 py-2">
              <span className="text-[0.625rem] uppercase tracking-wider text-[#5A6E3D] font-semibold">The Church of the Living God · welcome</span>
              <p className="text-sm text-[#1A1815] mt-0.5" style={{ fontFamily: '"Fraunces", serif' }}>
                Welcome to the family thread — we&apos;re glad you&apos;re here. This is the church family&apos;s living room: say hello, share a praise report, ask for prayer, or pass a word along. Everyone signed in sees it live. To reach one person privately, use the Message a member tab.
              </p>
              <p className="text-[0.6875rem] text-[#5A5751] mt-1 italic" style={{ fontFamily: '"Fraunces", serif' }}>
                A few ways to start: introduce yourself and your house · share what Yahweh did this week · ask the family to stand with you in prayer · invite someone to Sunday.
              </p>
            </div>
          </div>

        </>
      )}
    </section>
  );
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

// -----------------------------------------------------------------------------
// Direct — message ONE member, privately (Darrell 2026-09-09, from the church
// door: "why can't I send a message to a user?!"). The family thread above is
// the living room — everyone signed in sees it. This is the 1:1 the app has
// carried since DR-0181 (`direct_messages`, RLS + users_can_dm) but had only
// surfaced in the bus ministry, the choir and the app-wide Messages view —
// never on the church's own Engagement tab, where he went looking for it.
// The roster is the server's word, not ours: list_dm_contacts mirrors
// users_can_dm (a leader may message anyone in the church; anyone may message
// a leader; roster to roster), and list_dm_invited shows the people on their
// way. The panel never decides who may talk to whom.
// -----------------------------------------------------------------------------
function DirectPanel({ signedIn }) {
  const [contacts, setContacts] = useState([]);
  const [invited, setInvited] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [editingMe, setEditingMe] = useState(false);
  // My own face on the fold that edits it — the picture a person saved is the
  // first thing they look for (Darrell 2026-09-09).
  const [me, setMe] = useState(null);
  useEffect(() => {
    if (!signedIn) { setMe(null); return undefined; }
    let alive = true;
    loadMyProfile().then((p) => { if (alive) setMe(p || null); }).catch(() => {});
    return () => { alive = false; };
  }, [signedIn, editingMe]);

  useEffect(() => {
    if (!signedIn) { setContacts([]); setInvited([]); setLoaded(false); return undefined; }
    let alive = true;
    publishDmPublicKey().catch(() => {});
    Promise.all([
      loadDmContacts().catch(() => []),
      loadDmInvited().catch(() => []),
    ]).then(([c, i]) => { if (!alive) return; setContacts(c); setInvited(i); setLoaded(true); });
    return () => { alive = false; };
  }, [signedIn]);

  return (
    <section aria-labelledby="direct-heading" className="bg-white border border-[#1A1815] p-5">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1">
        One member &middot; Private
      </div>
      <h3 id="direct-heading" className="text-xl mb-1" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
        Message a member
      </h3>
      <p className="text-sm text-[#5A5751] mb-3" style={{ fontFamily: '"Fraunces", serif' }}>
        Between you and one person — &ldquo;between thee and him alone&rdquo; (Matthew 18:15). Pick a name to start, or open a conversation you already have.
      </p>
      {!signedIn ? (
        <p className="text-sm text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
          Sign in (top of the page) to message a member.
        </p>
      ) : (
        <>
          {loaded && contacts.length === 0 && invited.length === 0 && (
            <p className="text-sm text-[#5A5751] mb-2" style={{ fontFamily: '"Fraunces", serif' }}>
              No one to message here yet. A leader of the church can add members; once someone shares this church with you, their name appears below.
            </p>
          )}
          <DirectMessages roster={contacts} invited={invited} title="Message a member 1:1" />
          {/* The person's own profile (DR-0342): name, picture, house, ministries,
              a verse, a testimony, and who may see it — edited here, shown to the
              people who may message them. */}
          <div className="mt-4 border-t border-[#E8E4DC] pt-3">
            <button type="button" onClick={() => setEditingMe((v) => !v)} aria-expanded={editingMe}
              className="w-full text-left text-[0.625rem] uppercase tracking-wider text-[#B85838] py-1.5 hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] inline-flex items-center gap-2">
              {me && <ProfileAvatar profile={me} size={28} />}
              <span>{editingMe ? '↑ Close my profile' : `↓ ${me?.displayName ? `${me.displayName} — my profile` : 'My profile'} — name, picture, house, ministries, testimony`}</span>
            </button>
            {editingMe && <div className="mt-2"><MyProfile /></div>}
          </div>
        </>
      )}
    </section>
  );
}

// -----------------------------------------------------------------------------
// Surface
// -----------------------------------------------------------------------------
export default function Engagement() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => onAuthChange((s) => setSignedIn(!!s)), []);

  // Two swipeable sections instead of a stacked scroll (Darrell 2026-07-04:
  // "sliding tabs for all tabs instead of a long scroll"). The title stays
  // pinned above the strip. Each card mounts lazily — the thread's realtime
  // subscription starts only when its tab is actually opened.
  // Order (Darrell 2026-09-09): "move messages to the first tab spot... then
  // family then trivia" — the private door first, the family second, the game
  // third; and the page opens on the first.
  const sections = [
    { id: 'direct', label: 'Message a member', icon: 'users', render: () => <DirectPanel signedIn={signedIn} /> },
    { id: 'thread', label: 'Family thread', icon: 'chat', render: () => <MessageThread signedIn={signedIn} /> },
    { id: 'trivia', label: 'Trivia', icon: 'dice', render: () => <TriviaCard signedIn={signedIn} /> },
  ];

  return (
    <div>
      <SectionTitle eyebrow="Church · daily">Engagement</SectionTitle>
      <SectionTabs sections={sections} ariaLabel="Engagement sections" idBase="engage" defaultId="direct" />
    </div>
  );
}
