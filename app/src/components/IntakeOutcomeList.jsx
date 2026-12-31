// =============================================================================
// IntakeOutcomeList — what the SENDER sees: each note they sent and its outcome
// (DR-0625, building DR-0621 item 3a)
// =============================================================================
// Darrell 2026-09-24: "so people can feel heard when they're heard and we can
// communicate that but ... i don't want humans to have to communicate that".
// Every sentence on this list is derived — from the note's stored status and
// outcome, the categorizer's basis (lib/intake-outcome.js), the decision
// ledger's own words, or the measured delivery record. Nothing here is typed
// by a person for the occasion.
//
// A reply is the loop closing: "Reply" hands the note back to the form as
// `replyTo`, the new note carries reply_to, and the categorizer sends every
// reply to a person (never the same automatic answer twice).
// =============================================================================
import React from 'react';
import { noteParts, categorizeIntake, outcomeFor, INTAKE_CATEGORIES } from '../lib/intake-outcome.js';
import { decisionLedger, useDecisionLedger } from '../lib/board-records.js';
import { receiptCode, receiptStatus } from '../lib/feedback-receipt.js';
import FeedbackScreenshots from './FeedbackScreenshots.jsx';

const SERIF = { fontFamily: '"Fraunces", serif' };

const TONE = {
  fixed: 'text-[#5A6E3D]',
  thanks: 'text-[#5A6E3D]',
  decided: 'text-[#2A5A8E]',
  'needs-info': 'text-[#8B6F47]',
  fixing: 'text-[#5A6E3D]',
  working: 'text-[#B85838]',
  'on-board': 'text-[#B85838]',
  known: 'text-[#B85838]',
};

/** The sender's own fix state, read from their note (they never read the queue). */
export function senderFixOf(item) {
  const st = item.triageStatus || item.triage_status || '';
  const ref = String(item.outcomeRef || item.outcome_ref || '');
  const n = parseInt(ref.replace(/\D/g, ''), 10);
  if (st === 'in-progress' && Number.isFinite(n)) return { status: 'opened', prNumber: n };
  if ((item.intakeBasis || item.intake_basis || {}).kind === 'fix-failed') return { status: 'failed' };
  return null;
}

// `board` is every note the device can see. When other people reported the
// same thing, an on-board note says so ("Known issue", N others): the number
// comes from the real clustering (lib/feedback-clusters), never a guess.
export function outcomesOf(notes = [], { delivery = null, ledger = decisionLedger(), board = null } = {}) {
  return (notes || []).filter(Boolean).map((n) => {
    const cat = categorizeIntake(n, { ledger });
    let out = outcomeFor(n, cat, { delivery, fix: senderFixOf(n) });
    if (out.key === 'on-board' && Array.isArray(board) && board.length > 1) {
      const known = receiptStatus(n, board);
      if (known.key === 'known') out = { ...out, key: 'known', label: known.label, detail: known.detail };
    }
    return { n, cat, out };
  }).filter((x) => x.out.key !== 'signal');
}

/** Where every note stands, counted by outcome, most first: [{ key, label, count }]. Pure. */
export function tallyOutcomes(notes = [], opts = {}) {
  const counts = new Map();
  for (const { out } of outcomesOf(notes, opts)) {
    const cur = counts.get(out.key) || { key: out.key, label: out.label, count: 0 };
    cur.count += 1;
    counts.set(out.key, cur);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** The tally as one line: "3 fixed · 1 being worked on · 85 on the board". '' when nothing counts. */
export function tallyText(notes = [], opts = {}) {
  return tallyOutcomes(notes, opts).map((t) => `${t.count} ${t.label.toLowerCase()}`).join(' · ');
}

// Every note the person sent is reachable (DR-0740): the first `limit` show at
// once, and Show more brings the next `step` each tap until all are on the
// screen. Darrell had 89 notes and could reach 8.
export const SHOW_MORE_STEP = 20;

const LONG = 280;
const sentOn = (n) => {
  const d = new Date(n.submittedAt || n.createdAt || '');
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

/** What the person sent, first: when, about which page, in their own words, with their pictures (DR-2592). */
function WhatYouSent({ n, areaName }) {
  const [all, setAll] = React.useState(false);
  const [look, setLook] = React.useState(false);
  const p = noteParts(n);
  const said = [p.not, p.missing, p.working].map((x) => String(x || '').trim()).filter(Boolean).join('\n') || String(p.raw || '').trim();
  const pics = Math.max(Number(n.screenshotCount) || 0, (n.screenshots || []).length, n.hasScreenshot ? 1 : 0);
  const about = [sentOn(n), areaName?.(n.currentView || n.which_tab || n.area)].filter(Boolean).join(' \u00b7 ');
  const btn = 'min-h-[44px] pr-3 text-sm underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
  return (
    <div className="mt-0.5" data-testid="what-you-sent">
      {about && <p className="text-sm text-[#5A5751]">{about}</p>}
      <p className="text-base text-[#1A1815] font-semibold whitespace-pre-wrap break-words">
        {said ? (all || said.length <= LONG ? said : `${said.slice(0, LONG).trimEnd()}\u2026`) : pics ? 'You sent a picture with no words.' : 'You sent a rating with no words.'}
      </p>
      {said.length > LONG && (
        <button type="button" className={btn} onClick={() => setAll((x) => !x)}>{all ? 'Show less' : 'Read all of it'}</button>
      )}
      {pics > 0 && !look && (
        <button type="button" className={btn} onClick={() => setLook(true)}>{pics > 1 ? `See the ${pics} pictures you sent` : 'See the picture you sent'}</button>
      )}
      {look && <FeedbackScreenshots id={n.id} count={pics} initial={n.screenshots || []} />}
    </div>
  );
}

export default function IntakeOutcomeList({ notes = [], delivery = null, ledger: given = null, board = null, onReply = null, areaName = null, limit = 8, step = SHOW_MORE_STEP }) {
  const ledger = useDecisionLedger(given);
  const shown = outcomesOf(notes, { delivery, ledger, board });
  const [extra, setExtra] = React.useState(0);
  if (!shown.length) return null;
  const visible = Math.min(shown.length, limit + extra);
  const left = shown.length - visible;
  return (
    <div data-testid="intake-outcomes">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#5A5751] mb-1 font-semibold">Your feedback, and where each one stands</div>
      <ul className="divide-y divide-[#E8E4DC] border-t border-[#E8E4DC]">
        {shown.slice(0, visible).map(({ n, cat, out }) => (
          <li key={n.id} className="py-2.5" data-testid="intake-outcome">
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-[0.6875rem] uppercase tracking-wider text-[#5A5751] tabular-nums">{receiptCode(n.id)}</span>
              <span className={`text-[0.6875rem] uppercase tracking-wider font-semibold ${TONE[out.key] || 'text-[#5A5751]'}`} data-testid="intake-outcome-label">{out.label}</span>
            </div>
            <WhatYouSent n={n} areaName={areaName} />
            <p className="text-[0.6875rem] text-[#5A5751] mt-0.5">{INTAKE_CATEGORIES[cat.category]?.label || ''}</p>
            <p className="text-sm text-[#1A1815] mt-0.5" style={SERIF}>{out.detail}</p>
            {out.reason && <p className="text-sm text-[#1A1815] mt-0.5" style={SERIF} data-testid="receipt-reason">Reason: {out.reason}</p>}
            {out.cite && <p className="text-[0.6875rem] text-[#2A5A8E] mt-0.5" data-testid="intake-outcome-cite">From the record: {out.cite}</p>}
            {out.ref && <p className="text-[0.6875rem] text-[#5A5751] mt-0.5">Change {out.ref}</p>}
            {out.owner && <p className="text-[0.6875rem] text-[#5A5751] mt-0.5">Carried by: {out.owner}</p>}
            {out.window && <p className="text-[0.6875rem] text-[#5A5751] mt-0.5" data-testid="intake-outcome-window">{out.window}</p>}
            {onReply && out.replyable && (
              <button type="button" onClick={() => onReply(n)}
                className="mt-1.5 min-h-[44px] px-3 text-xs uppercase tracking-wider border border-[#1A1815] text-[#1A1815] hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">
                Reply to this
              </button>
            )}
          </li>
        ))}
      </ul>
      {shown.length > limit && (
        <div className="mt-2 flex items-center justify-between gap-2 flex-wrap" data-testid="intake-outcomes-count">
          <span className="text-[0.6875rem] text-[#5A5751] tabular-nums">Showing {visible} of {shown.length}</span>
          {left > 0 && (
            <button type="button" data-testid="intake-outcomes-more" onClick={() => setExtra((x) => x + step)}
              className="min-h-[44px] px-3 text-xs uppercase tracking-wider border border-[#1A1815] text-[#1A1815] hover:bg-[#FAF8F4] focus:outline focus:outline-2 focus:outline-[#B85838]">
              Show {Math.min(step, left)} more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
