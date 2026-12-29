// =============================================================================
// GovernanceQueue — the decision queue + the decided ledger, inside the app
// =============================================================================
// "Built inside and outside of the app if necessary for comprehensive review
// and continuity of work." (Darrell, 2026-06-13.)
//
// Two real sources, both parsed at build time so this surface is fully usable
// with NO external (GitHub) dependency — sovereignty + DR-0065 (the app is the
// primary artifact):
//   • OPEN queue   — docs/governance/decision-queue.md → __GOVERNANCE_QUEUE__
//   • DECIDED ledger — docs/decisions/ (per-DR files + INDEX.md chain table)
//                      → __DR_LEDGER__
// No second source, no painted data, no outbound github.com link (DR-0061).
// The vite define re-parses on every build, so the bundled ledger stays current.
//
// Governor-only: the queue names credentials, spend, and Tier-C activations, so
// it renders only for a signed-in family/governor account (isGovernor gate at
// the call site).
import '../lib/build-manifests.js'; // the build-time manifests, held once (DR-1214)
import React, { useEffect, useState } from 'react';
import { DECISION_KIND } from '../lib/decisions.js';
import { CHAIN_SLOTS, CHAIN_LABELS, CHAIN_QUESTIONS, chainCoverage } from '../lib/decision-chain.js';
import supabase from '../lib/supabase.js';
import ReactionBar from './ReactionBar.jsx';
import LikeButton from './LikeButton.jsx';
import { useLikes, mostLiked } from '../lib/likes.js';
import HelpButton from './HelpButton.jsx';
import { reactionsFor } from '../lib/reactions.js';
import ReReviewTimeline from './ReReviewTimeline.jsx';
import { subscribeReactions, toggleReaction, fetchReactors } from '../lib/reactions-sync.js';
import { namedAs } from '../lib/given-name.js';

// Guarded so tests / SSR that don't run the vite define still render.
const QUEUE = (typeof __GOVERNANCE_QUEUE__ !== 'undefined')
  ? __GOVERNANCE_QUEUE__
  : { ok: false, openCount: 0, items: [] };

const LEDGER = (typeof __DR_LEDGER__ !== 'undefined')
  ? __DR_LEDGER__
  : { ok: false, count: 0, items: [] };

// Pure shape-normalizer (exported for tests): tolerate a missing/garbled define.
export function normalizeGovernanceQueue(raw) {
  const q = raw && typeof raw === 'object' ? raw : {};
  const items = Array.isArray(q.items) ? q.items.filter(it => it && it.id) : [];
  return { ok: q.ok === true, openCount: items.length, items };
}

// Pure shape-normalizer for the review findings the same file carries under
// "## REVIEW FINDINGS" (lib/governance-queue-parse.js). Findings are NOT
// decisions: they render in their own section so the queue never tells the
// Governor a finding is waiting on him (DR-0239 dimension 3, surface-says-truth).
export function normalizeReviewFindings(raw) {
  const q = raw && typeof raw === 'object' ? raw : {};
  const reviews = Array.isArray(q.reviews) ? q.reviews : [];
  return reviews
    .filter((g) => g && g.title && Array.isArray(g.findings))
    .map((g) => ({
      title: String(g.title),
      source: String(g.source || ''),
      findings: g.findings.filter((f) => f && f.id && f.finding).map((f) => ({
        id: String(f.id),
        finding: String(f.finding),
        evidence: String(f.evidence || ''),
        severity: ['high', 'medium', 'low'].includes(f.severity) ? f.severity : '',
        owner: String(f.owner || ''),
        closeBy: String(f.closeBy || ''),
      })),
    }))
    .filter((g) => g.findings.length);
}

// Severity is a working priority, not a verdict; no true red (DR-0099).
const severityColor = (s) => (s === 'high' ? '#B85838' : s === 'medium' ? '#8B6F47' : '#5A6E3D');

function ReviewFindings({ reviews }) {
  if (!reviews.length) return null;
  return (
    <div className="space-y-3" data-testid="review-findings">
      <section className="bg-white border-2 border-[#1A1815] p-4 sm:p-5">
        <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#2A5A8E] font-semibold">Governance · Review findings</div>
        <p className="text-sm mt-1 text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
          What a governance review found, each with its evidence, who carries it and when it closes. These are not waiting on you; the decisions that are sit in the queue above.
        </p>
      </section>
      {reviews.map((g) => (
        <section key={g.title} className="bg-white border border-[#E8E4DC] p-4">
          <h4 className="text-base" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{g.title}</h4>
          {g.source && <p className="text-[0.625rem] text-[#5A5751] mt-0.5 break-all" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{g.source}</p>}
          <ol className="mt-2 space-y-2">
            {g.findings.map((f) => (
              <li key={f.id} data-testid="review-finding" className="border-l-4 pl-3 py-1" style={{ borderLeftColor: severityColor(f.severity) }}>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{f.id}</span>
                  {f.severity && <span className="text-[0.625rem] uppercase tracking-wider font-semibold" style={{ color: severityColor(f.severity) }}>{f.severity}</span>}
                </div>
                <p className="text-sm text-[#1A1815] mt-0.5" style={{ fontFamily: '"Fraunces", serif' }}>{f.finding}</p>
                {f.evidence && <p className="text-xs text-[#5A5751] mt-0.5 break-words" style={{ fontFamily: '"Fraunces", serif' }}><span className="uppercase tracking-wider text-[0.625rem]">Evidence · </span>{f.evidence}</p>}
                <p className="text-xs text-[#5A6E3D] mt-0.5" style={{ fontFamily: '"Fraunces", serif' }}>
                  {f.owner && <><span className="uppercase tracking-wider text-[0.625rem]">Owner · </span>{f.owner}</>}
                  {f.owner && f.closeBy && ' · '}
                  {f.closeBy && <><span className="uppercase tracking-wider text-[0.625rem]">Close · </span>{f.closeBy}</>}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** The records people like most, then the rest as they were (DR-2379). */
export function likedRecordsFirst(items, rows) {
  const n = (d) => (rows[d.id] || { likes: 0 }).likes;
  return [...items].sort((a, b) => n(b) - n(a));
}

// Pure shape-normalizer for the decided ledger (exported for tests).
export function normalizeDecisionLedger(raw) {
  const q = raw && typeof raw === 'object' ? raw : {};
  const items = Array.isArray(q.items)
    ? q.items.filter(it => it && it.id).map(it => ({
        id: it.id,
        num: typeof it.num === 'number' ? it.num : 0,
        title: it.title || '',
        date: it.date || '',
        status: (it.status || '').toLowerCase(),
        tier: it.tier || '',
        supersededBy: it.supersededBy || '',
        decision: it.decision || '',
        rationale: it.rationale || '',
        owner: it.owner || '',
        source: it.source || '',
        // Concern → Evidence → Impact → Decision → Outcome (DR-0588): read at
        // build time from the record's own sections; absent = not recorded.
        chain: normalizeChain(it.chain),
      }))
    : [];
  return { ok: q.ok === true, count: items.length, items };
}

function normalizeChain(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const slot = (v) => (v && typeof v === 'object' ? { heading: String(v.heading || ''), text: typeof v.text === 'string' ? v.text : '' } : null);
  const out = {};
  for (const k of CHAIN_SLOTS) out[k] = slot(raw[k]);
  out.missing = CHAIN_SLOTS.filter((k) => !out[k]);
  out.complete = out.missing.length === 0;
  out.reReview = typeof raw.reReview === 'string' ? raw.reReview : '';
  return out;
}

// How a steward reads one record's chain: five rows, in order, each either
// the record's own words under its own heading or the plain fact that the
// record never wrote that step down. Nothing is inferred to fill a row.
function DecisionChain({ chain }) {
  if (!chain) return null;
  return (
    <div data-testid="decision-chain" className="mt-2 border-t border-[#E8E4DC] pt-2">
      <div className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold">
        Concern → Evidence → Impact → Decision → Outcome
        {chain.complete
          ? <span className="ml-2 text-[#5A6E3D]">whole chain recorded</span>
          : <span className="ml-2 text-[#B85838]">{chain.missing.length} of 5 not recorded</span>}
      </div>
      <ol className="mt-1 space-y-1.5">
        {CHAIN_SLOTS.map((k) => {
          const s = chain[k];
          return (
            <li key={k} className="text-xs" style={{ fontFamily: '"Fraunces", serif' }}>
              <span className={`uppercase tracking-wider text-[0.625rem] font-semibold ${s ? 'text-[#5A6E3D]' : 'text-[#B85838]'}`}>{CHAIN_LABELS[k]}</span>
              <span className="text-[0.625rem] text-[#5A5751] ml-1">· {CHAIN_QUESTIONS[k]}</span>
              {s ? (
                <p className="text-[#1A1815] mt-0.5 whitespace-pre-wrap">
                  {s.text
                    ? s.text
                    : <em className="text-[#5A5751]">recorded under “{s.heading}” — open the record for the words</em>}
                </p>
              ) : (
                <p className="text-[#B85838] italic mt-0.5">not recorded in this decision</p>
              )}
            </li>
          );
        })}
      </ol>
      {chain.reReview && (
        <p className="text-[0.625rem] text-[#5A5751] mt-1" style={{ fontFamily: '"JetBrains Mono", monospace' }}>re-review · {chain.reReview}</p>
      )}
    </div>
  );
}

const tierColor = (t) => (t === 'C' ? '#B85838' : t === 'B' ? '#8B6F47' : '#5A6E3D');

// Status pill color — superseded reads muted, accepted reads settled-green.
const statusColor = (s) => (s === 'superseded' ? '#8A6D3B' : s === 'accepted' ? '#5A6E3D' : '#5A5751');

// appDecisions — LIVE, in-app decisions the running system recorded (board
// hand-offs + concern resolutions), derived from the same shared records the app
// and humans both write (lib/decisions.js). Each carries its rationale so a
// future steward inherits the why, not just the outcome.
export default function GovernanceQueue({ appDecisions = [], familyInstanceId = null, signedIn = false }) {
  const { items, openCount } = normalizeGovernanceQueue(QUEUE);
  const ledger = normalizeDecisionLedger(LEDGER);
  const drLikes = useLikes('decision-record');
  const [likedFirst, setLikedFirst] = useState(false);
  const decisions = Array.isArray(appDecisions) ? appDecisions.filter((d) => d && d.id) : [];

  // In-app reactions on FAMILY/FINANCIAL decisions (Darrell 2026-07-01: "the kids
  // loving a budget decision Christina made"). The SAME reusable primitive as the
  // sermon library — content_type='decision', keyed by the family instance. A
  // family member (and, within guardian-granted scope, a kid who can reach this
  // surface) reacts; it persists + counts. Degrades to empty when signed-out /
  // no instance (tests + non-member), so this never throws.
  const [reactionMap, setReactionMap] = useState({});
  const [displayName, setDisplayName] = useState('Someone');
  useEffect(() => {
    if (!familyInstanceId) { setReactionMap({}); return undefined; }
    let alive = true; let unsub = null;
    supabase.auth.getSession().then(({ data }) => {
      const email = data?.session?.user?.email || '';
      if (alive && email) setDisplayName(namedAs(email));
    });
    unsub = subscribeReactions((m) => { if (alive) setReactionMap(m || {}); }, { instanceId: familyInstanceId, contentType: 'decision' });
    return () => { alive = false; try { unsub && unsub(); } catch { /* noop */ } };
  }, [familyInstanceId]);
  const onReactDecision = (d, key) => toggleReaction({ instanceId: familyInstanceId, contentType: 'decision', contentId: d.id, reactionKey: key, displayName });
  const onWhoDecision = (d) => fetchReactors({ instanceId: familyInstanceId, contentType: 'decision', contentId: d.id });
  return (
    <div className="space-y-6">
      {/* ---- OPEN: decisions waiting on the governor ---- */}
      <div className="space-y-4">
        <section className="bg-white border-2 border-[#1A1815] p-4 sm:p-5">
          <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#B85838] font-semibold">⚖ Governance · Decisions waiting on you</div>
          <p className="text-sm mt-1 text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
            The work that needs your call, batched so you decide a stack at once instead of one ping at a time. This is the live queue from the repo, rendered here — the AI keeps building everything that doesn&apos;t need you; these are the {openCount} that do.
          </p>
        </section>

        {items.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] p-6 text-center">
            <p className="text-sm text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>
              Nothing waiting on you right now — the queue is clear.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((it) => (
              <div key={it.id} className="bg-white border-l-4 border border-[#E8E4DC] p-4" style={{ borderLeftColor: tierColor(it.tier) }}>
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{it.id}</span>
                  {it.tier && <span className="text-[0.625rem] uppercase tracking-wider font-semibold" style={{ color: tierColor(it.tier) }}>Tier {it.tier}</span>}
                </div>
                <h4 className="text-base mt-0.5" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{it.title}</h4>
                {it.unblocks && <p className="text-xs text-[#1A1815] mt-1" style={{ fontFamily: '"Fraunces", serif' }}><span className="uppercase tracking-wider text-[#5A5751] text-[0.625rem]">Unblocks · </span>{it.unblocks}</p>}
                {it.recommendation && <p className="text-xs text-[#5A6E3D] mt-1" style={{ fontFamily: '"Fraunces", serif' }}><span className="uppercase tracking-wider text-[0.625rem]">My rec · </span>{it.recommendation}</p>}
                {it.track && <p className="text-[0.625rem] text-[#5A5751] italic mt-1" style={{ fontFamily: '"Fraunces", serif' }}>Track · {it.track}</p>}
              </div>
            ))}
          </div>
        )}

        <p className="text-[0.625rem] text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>
          Bright lines (money, credentials, clinical data, the family&apos;s voice) are never auto-decided — they always wait here for you.
        </p>
      </div>

      {/* ---- REVIEW FINDINGS: what a governance review found (not decisions) ---- */}
      <ReviewFindings reviews={normalizeReviewFindings(QUEUE)} />

      {/* ---- RECORDED BY THE APP: live decisions the running system logged ---- */}
      <div className="space-y-3">
        <section className="bg-white border-2 border-[#1A1815] p-4 sm:p-5">
          <div className="flex items-center gap-1.5">
            <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#2A5A8E] font-semibold">Governance · Recorded by the app</div>
            <HelpButton variant="inline" topic="reactions" />
          </div>
          <p className="text-sm mt-1 text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
            The decisions the running system logged between commits — a board hand-off (Push to Ari / Darrell, with the note) and a concern marked resolved (the how becomes the record). Each carries its <em>why</em>, so a future steward inherits the understanding, not just the outcome. Auto-derived from the same records the app and you both write — no one types these in. {decisions.length > 0 ? `${decisions.length} recorded` : 'None yet'}.
          </p>
        </section>

        {decisions.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] p-6 text-center">
            <p className="text-sm text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>
              No in-app decisions recorded yet — push a board task to an owner, or resolve a concern, and it lands here with its rationale.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {decisions.map((d) => {
              const km = DECISION_KIND[d.kind] || DECISION_KIND.decision;
              return (
                <div key={d.id} className="bg-white border-l-4 border border-[#E8E4DC] p-4" style={{ borderLeftColor: km.color }}>
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <span className="text-[0.625rem] uppercase tracking-wider font-semibold" style={{ color: km.color }}>{km.label}</span>
                    {d.date && <span className="text-[0.625rem] text-[#5A5751]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{d.date}</span>}
                  </div>
                  <h4 className="text-base mt-0.5" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{d.title}</h4>
                  {d.decision && (
                    <p className="text-xs text-[#1A1815] mt-1" style={{ fontFamily: '"Fraunces", serif' }}>
                      <span className="uppercase tracking-wider text-[#5A6E3D] text-[0.625rem]">Decision · </span>{d.decision}
                    </p>
                  )}
                  <p className="text-xs text-[#5A5751] mt-1 whitespace-pre-wrap" style={{ fontFamily: '"Fraunces", serif' }}>
                    <span className="uppercase tracking-wider text-[0.625rem]">Why · </span>{d.rationale}
                  </p>
                  <p className="text-[0.625rem] text-[#5A5751] italic mt-1" style={{ fontFamily: '"Fraunces", serif' }}>
                    Source · {d.source}{d.owner ? ` · ${d.owner}` : ''}
                  </p>
                  {d.chain && <DecisionChain chain={normalizeChain(d.chain)} />}
                  {/* React to a family/financial decision — encouragement + a
                      teaching moment (a kid "crowning" mom's stewardship call). */}
                  <div className="mt-2">
                    <ReactionBar
                      entry={reactionsFor(reactionMap, d.id)}
                      signedIn={signedIn}
                      contentLabel={d.title || 'this decision'}
                      onReact={(key) => onReactDecision(d, key)}
                      onShowWho={() => onWhoDecision(d)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ---- DECIDED: the Decision Record ledger, rendered natively ---- */}
      <div className="space-y-3">
        <section className="bg-white border-2 border-[#1A1815] p-4 sm:p-5">
          <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#5A6E3D] font-semibold">📜 Governance · Decided — the ledger</div>
          <p className="text-sm mt-1 text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
            Every decision that has landed, in full — number, title, the decision, the why, and the date. {ledger.count > 0 ? `${ledger.count} records` : 'No records'}, read straight from the repo at build time and rendered here. Nothing to open elsewhere.
          </p>
          {ledger.count > 0 && (() => {
            // Only a record with sections can be read as a chain; the index-only
            // rows (DR-0017..0049, a title and a date) are counted separately
            // and never as "missing every step".
            const withChain = ledger.items.filter((it) => it.chain);
            const indexOnly = ledger.items.length - withChain.length;
            const cov = chainCoverage(withChain);
            const worst = CHAIN_SLOTS.map((k) => [k, cov.missingBySlot[k]]).sort((a, b) => b[1] - a[1])[0];
            return (
              <p data-testid="chain-coverage" className="text-xs mt-2 text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
                <span className="uppercase tracking-wider text-[0.625rem] font-semibold text-[#5A6E3D]">Traceability · </span>
                Each record opens as Concern → Evidence → Impact → Decision → Outcome, read from its own sections. {cov.complete} of the {cov.total} records with sections carry all five; {cov.incomplete} are missing at least one step, most often <em>{CHAIN_LABELS[worst[0]]}</em> ({worst[1]}).{indexOnly > 0 ? ` ${indexOnly} early rows live only in the index (a title and a date) and are not read as a chain.` : ''} A missing step is shown as missing, never filled in. Every record from DR-0588 on must carry all five.
              </p>
            );
          })()}
        </section>

        {/* THE TIMELINE (DR-0832): when each decision comes back, read from the
            same ledger; passed dates first and named as passed. */}
        {ledger.items.length > 0 && <ReReviewTimeline items={ledger.items} />}

        {ledger.items.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] p-6 text-center">
            <p className="text-sm text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>
              The ledger could not be loaded for this build.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {mostLiked(drLikes).length > 0 && (
              <label className="flex items-center gap-2 text-sm min-h-[44px] text-[#1A1815]">
                <input type="checkbox" checked={likedFirst} onChange={(e) => setLikedFirst(e.target.checked)} data-testid="dr-liked-first" />
                Most liked first
              </label>
            )}
            {(likedFirst ? likedRecordsFirst(ledger.items, drLikes) : ledger.items).map((dr) => (
              <details key={dr.id} className="bg-white border-l-4 border border-[#E8E4DC] group" style={{ borderLeftColor: tierColor(dr.tier) }}>
                <summary className="p-4 cursor-pointer list-none focus:outline focus:outline-2 focus:outline-[#B85838]">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{dr.id}</span>
                    <span className="flex items-center gap-2 flex-wrap">
                      {dr.tier && <span className="text-[0.625rem] uppercase tracking-wider font-semibold" style={{ color: tierColor(dr.tier) }}>Tier {dr.tier}</span>}
                      {dr.status && (
                        <span className="text-[0.625rem] uppercase tracking-wider font-semibold" style={{ color: statusColor(dr.status) }}>
                          {dr.status}{dr.supersededBy ? ` → ${dr.supersededBy}` : ''}
                        </span>
                      )}
                      {dr.date && <span className="text-[0.625rem] text-[#5A5751]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>{dr.date}</span>}
                    </span>
                  </div>
                  <h4 className="text-base mt-0.5" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{dr.title || dr.id}</h4>
                </summary>
                <div className="px-4 pb-4 -mt-1 space-y-3">
                  {dr.decision && (
                    <div>
                      <div className="text-[0.625rem] uppercase tracking-wider text-[#5A6E3D] font-semibold">Decision</div>
                      <p className="text-xs text-[#1A1815] mt-0.5 whitespace-pre-wrap" style={{ fontFamily: '"Fraunces", serif' }}>{dr.decision}</p>
                    </div>
                  )}
                  {dr.rationale && (
                    <div>
                      <div className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] font-semibold">Why</div>
                      <p className="text-xs text-[#5A5751] mt-0.5 whitespace-pre-wrap" style={{ fontFamily: '"Fraunces", serif' }}>{dr.rationale}</p>
                    </div>
                  )}
                  {(dr.owner || dr.source) && (
                    <div className="flex flex-col gap-0.5">
                      {dr.owner && <p className="text-[0.625rem] text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}><span className="uppercase tracking-wider">Owner · </span>{dr.owner}</p>}
                      {dr.source && <p className="text-[0.625rem] text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>Source · {dr.source}</p>}
                    </div>
                  )}
                  {!dr.decision && !dr.rationale && !dr.owner && !dr.source && (
                    <p className="text-xs text-[#5A5751] italic" style={{ fontFamily: '"Fraunces", serif' }}>
                      Recorded in the ledger; see the title above for the decision.
                    </p>
                  )}
                  <DecisionChain chain={dr.chain} />
                  <LikeButton kind="decision-record" id={dr.id} what={dr.title || dr.id} />
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
