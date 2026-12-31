// Questions about our homes from people who have not applied, answered where the applications are (DR-2582).
import React, { useCallback, useEffect, useState } from 'react';
import { PLAIN } from './NasShelf.jsx';
import { TheirTalk } from './ApplicationTalk.jsx';
import { when } from './MyHomeAsk.jsx';
import { questionUrl } from './application-status.js';
import { answerQuestion, loadQuestions, noAnswerToQuestion, stopTheirQuestions, theirQuestion } from './home-question-cloud.js';
import { smsHref } from '../../lib/dispatch.js';

const RING = 'focus:outline focus:outline-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const CLOUD = Object.freeze({ loadQuestions, stopTheirQuestions, theirTalk: theirQuestion, answerThem: answerQuestion, noAnswerNeeded: noAnswerToQuestion });
const last10 = (p) =>
  String(p || '')
    .replace(/\D/g, '')
    .slice(-10);
const lastWord = (q) => (q.home_question_messages || []).reduce((a, b) => (!a || String(b.sent_at) > String(a.sent_at) ? b : a), null);

/** Waiting on us first, then the newest word. */
export function sortQuestions(rows = []) {
  return rows
    .map((q) => {
      const m = lastWord(q);
      return { ...q, at: m?.sent_at || q.created_at, waiting: Boolean(m && m.from_role === 'asker' && !m.settled_at && !q.stopped_at) };
    })
    .sort((a, b) => Number(b.waiting) - Number(a.waiting) || String(b.at).localeCompare(String(a.at)));
}

export default function HomeQuestions({ rentals = [], applications = [], io = CLOUD, everyMs = 60000 }) {
  const [got, setGot] = useState(null);
  const [open, setOpen] = useState(null);
  const [said, setSaid] = useState('');
  const read = useCallback(async () => setGot(await io.loadQuestions()), [io]);
  useEffect(() => {
    read();
    const t = setInterval(() => document.visibilityState !== 'hidden' && read(), everyMs);
    return () => clearInterval(t);
  }, [read, everyMs]);
  if (!got) return null;
  const rows = got.ok ? sortQuestions(got.data || []) : [];
  const waiting = rows.filter((q) => q.waiting).length;
  const homeOf = (q) => rentals.find((r) => r.id === q.rental_id)?.display_name || 'A home';
  const applied = (q) => applications.some((a) => last10(a.applicant_phone) === q.asker_phone);
  const stop = async (q) => {
    const r = await io.stopTheirQuestions(q.id, !q.stopped_at);
    setSaid(
      !r.ok
        ? `Not saved: ${r.reason}.`
        : q.stopped_at
          ? 'They can write to you again.'
          : 'Stopped. Nothing more comes in from that number, and they are told to call.'
    );
    read();
  };
  const one = (q) => (
    <li key={q.id} className="border border-[#E8E4DC] p-2" data-testid={`question-${q.id}`}>
      <button
        type="button"
        className={`w-full text-left min-h-[44px] ${RING}`}
        aria-expanded={open === q.id}
        onClick={() => {
          setOpen(open === q.id ? null : q.id);
          setSaid('');
        }}
      >
        <span className="block text-[0.9375rem] text-[#1A1815]">
          {q.asker_name}
          {(q.waiting || q.stopped_at) && (
            <span
              className={`ml-2 text-[0.625rem] uppercase tracking-wider px-1.5 py-0.5 ${q.waiting ? 'bg-[#2F5D50] text-white' : 'border border-[#E8E4DC] text-[#5A5751]'}`}
            >
              {q.waiting ? 'Waiting on you' : 'Stopped'}
            </span>
          )}
        </span>
        <span className={`block ${SMALL}`}>
          {homeOf(q)} · {when(q.at)}
          {applied(q) ? ' · They have applied' : ''}
        </span>
      </button>
      {open === q.id && (
        <div className="mt-2 border-t border-[#E8E4DC] pt-2">
          <TheirTalk
            app={{ id: q.id, applicant_name: q.asker_name }}
            io={io}
            onChange={read}
            page="question page"
            careful=" They read exactly what you write."
          />
          <div className="flex flex-wrap gap-2 mt-3">
            <a className={`${PLAIN} ${RING} inline-flex items-center`} href={`tel:${q.asker_phone}`}>
              Call {q.asker_phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
            </a>
            <a
              className={`${PLAIN} ${RING} inline-flex items-center`}
              data-testid="question-text"
              href={smsHref(
                q.asker_phone,
                `Hi ${q.asker_name.trim().split(/\s+/)[0]}, this is Poe Properties. We answered your question here: ${questionUrl(q.id)}`
              )}
            >
              Text them the link
            </a>
            <button type="button" className={`${PLAIN} ${RING}`} data-testid="question-stop" onClick={() => stop(q)}>
              {q.stopped_at ? 'Let them write again' : 'Stop messages from this number'}
            </button>
          </div>
          {said && (
            <p role="status" className="text-sm text-[#1A1815] mt-2">
              {said}
            </p>
          )}
        </div>
      )}
    </li>
  );
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="home-questions">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">Questions about your homes</h3>
      {!got.ok ? (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          The questions could not be read: {got.reason}. That is not the same as there being none.{' '}
          <button type="button" className={`underline min-h-[44px] ${RING}`} onClick={read}>
            Try again
          </button>
        </p>
      ) : !rows.length ? (
        <p className={SMALL}>None yet. Anyone looking at a listed home can ask before they apply, and it shows here.</p>
      ) : (
        <>
          <p className="text-sm text-[#1A1815] mb-2">{waiting ? `${waiting} waiting on you.` : 'Every one is answered.'}</p>
          <ul className="space-y-2">{rows.filter((q) => q.waiting || q.id === open).map(one)}</ul>
          {rows.some((q) => !q.waiting && q.id !== open) && (
            <details className="mt-2">
              <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">
                Answered ({rows.filter((q) => !q.waiting && q.id !== open).length})
              </summary>
              <ul className="space-y-2">{rows.filter((q) => !q.waiting && q.id !== open).map(one)}</ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
