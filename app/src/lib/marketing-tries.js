// What we tried to bring people in, and what came of it (DR-2676). Darrell, 2027-01-02: "We have to market the app from inside and
// keep records of what works and doesn't." The people stay in the one client list (DR-0081): a lead points at the try that
// brought them by links.tryId, and every count here is counted from those leads. Nothing is estimated.
import { createTableSync } from './table-sync.js';
import { attributeSource, flagPotentialPhi, isSeedLead, screenMarketingClaim, stageGroup } from './crm-engine.js';

export const VERDICTS = Object.freeze([
  { key: 'open', label: 'Still going' },
  { key: 'worked', label: 'It worked' },
  { key: 'did-not', label: 'It did not work' },
  { key: 'cannot-tell', label: 'Cannot tell' },
]);
export const verdictLabel = (k) => (VERDICTS.find((v) => v.key === k) || VERDICTS[0]).label;

const whole = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Math.round(Number(v)));
const text = (v) => String(v ?? '').trim() || null;

export function toTryRow(t, { tenantId, userId } = {}) {
  return {
    instance_id: tenantId ?? null,
    created_by: userId ?? null,
    slug: t.id,
    business: t.business,
    title: text(t.title),
    who_for: text(t.whoFor),
    what_we_did: text(t.whatWeDid),
    source: attributeSource(t.source),
    starts_on: t.startsOn || null,
    ends_on: t.endsOn || null,
    reached: whole(t.reached),
    verdict: VERDICTS.some((v) => v.key === t.verdict) ? t.verdict : 'open',
    learned: text(t.learned),
  };
}
export const fromTryRow = (r) => ({
  id: r.slug,
  remoteUuid: r.id,
  business: r.business,
  title: r.title,
  whoFor: r.who_for || '',
  whatWeDid: r.what_we_did || '',
  source: r.source,
  startsOn: r.starts_on || '',
  endsOn: r.ends_on || '',
  reached: r.reached,
  verdict: r.verdict,
  learned: r.learned || '',
  createdAt: r.created_at,
});
export const triesSync = createTableSync({
  localKey: 'marketingTries',
  remoteTable: 'marketing_tries',
  toRow: toTryRow,
  fromRow: fromTryRow,
  idOf: (t) => t.id,
});

/** What is wrong with it before it is kept: no name, days backwards, a promise we cannot make, or anything about a client. */
export function faultsOf(t) {
  const words = [t.title, t.whoFor, t.whatWeDid, t.learned].filter(Boolean).join(' \n ');
  return [
    ...(text(t.title) ? [] : ['Say what you tried.']),
    ...(t.startsOn && t.endsOn && t.endsOn < t.startsOn ? ['It ends before it starts.'] : []),
    ...screenMarketingClaim(words)
      .filter((f) => f.severity === 'block')
      .map((f) => `“${f.term}”: ${f.fix}`),
    ...flagPotentialPhi(words).map((f) => `“${f.term}”: ${f.why}`),
  ];
}

/** Who came because of it, and who became a client, counted from the client list. Practice leads are never counted. */
export function cameOf(t, leads = []) {
  const came = leads.filter((l) => l.links && l.links.tryId === t.id && !isSeedLead(l));
  return { came: came.length, won: came.filter((l) => stageGroup(l.stage) === 'won').length };
}
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;
export function resultWords(t, leads = []) {
  const { came, won } = cameOf(t, leads);
  const reached = t.reached == null ? 'How many it reached was not written down' : `Reached ${people(t.reached)}`;
  return `${reached}. ${came ? `${people(came)} came from it, and ${won} said yes.` : 'Nobody on the client list is marked as coming from it yet.'}`;
}
/** What the record says for one business: how many of each, and the newest first. */
export function tally(tries = [], business) {
  const mine = tries
    .filter((t) => t.business === business)
    .sort((a, b) => String(b.startsOn || b.createdAt || '').localeCompare(String(a.startsOn || a.createdAt || '')));
  return { mine, counts: Object.fromEntries(VERDICTS.map((v) => [v.key, mine.filter((t) => t.verdict === v.key).length])) };
}
