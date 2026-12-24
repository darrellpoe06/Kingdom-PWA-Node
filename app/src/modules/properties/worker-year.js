// The year's pay for each worker, and what the tax rule asks of both sides
// (DR-2317, 0378). Pure words and dates; the limits are worker-classification.js's.
//
// READ 2026-12-24. IRS Instructions for Forms 1099-MISC and 1099-NEC (Rev. December
// 2026): $2,000 for payments made in 2026; furnish and file by January 31, or the
// next business day; card and third-party network payments are on Form 1099-K, not
// here; an app payment sent as personal, Zelle and Apple Cash are ours to count; most corporations are excepted; a payee who gives no tax number has tax
// withheld. IRS.gov/IRIS: free filing, with a control code that takes up to 45 days.
// Illinois Department of Revenue, Publication 110: a 1099 like this one is kept
// three years and sent only when the state asks.
import supabase from '../../lib/supabase.js';
import { necThresholdForYear } from '../../lib/worker-classification.js';

/** Each way by its own name. Whether the app sent it as a business payment is asked apart. */
export const HOW = Object.freeze({
  cash: 'Cash',
  check: 'Check',
  cashapp: 'Cash App',
  zelle: 'Zelle',
  venmo: 'Venmo',
  paypal: 'PayPal',
  applecash: 'Apple Cash',
  bank: 'Bank transfer or direct deposit',
  'money-order': 'Money order',
  card: 'Credit or debit card',
  other: 'Another way (say it in the note)',
});
/** These three can go to a person or as a business payment, and only the second kind is reported by the app itself. */
export const ASKS_BUSINESS = Object.freeze(['cashapp', 'venmo', 'paypal']);
export const howSaid = (l) =>
  `${HOW[l.how] || (l.how === 'app' ? 'Business payment app' : 'Not written down')}${ASKS_BUSINESS.includes(l.how) && l.business ? ', as a business payment' : ''}${l.ref ? `, ${l.ref}` : ''}`;
export const LINKS = Object.freeze({
  w9: 'https://www.irs.gov/forms-pubs/about-form-w-9',
  nec: 'https://www.irs.gov/forms-pubs/about-form-1099-nec',
  iris: 'https://www.irs.gov/IRIS',
});
export const money = (n) => `$${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** January 31 of the next year, or the Monday after when it falls on a weekend. */
export function dueDay(year) {
  const d = new Date(Date.UTC(year + 1, 0, 31));
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
export const daySaid = (iso) =>
  new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Where one worker stands for one year. `about` is true while a later year's limit is not published here. */
export function standing(w = {}, year) {
  const t = necThresholdForYear(year);
  const counted = Number(w.counted) || 0;
  const reached = counted >= t.amount;
  return {
    limit: t.amount,
    about: t.approximate,
    counted,
    reached,
    needsForm: reached && !w.corporation,
    left: Math.max(0, t.amount - counted),
    needsW9: !w.w9_on && !w.w9 && counted > 0,
  };
}

/** What is still to be done, for the owner, in the order to do it. */
export function toDo(w, year) {
  const s = standing(w, year);
  const out = [];
  if (s.needsW9) out.push(s.reached ? 'Get their signed W-9 now' : 'Ask for their signed W-9');
  if (w.how_unknown) out.push(`Say how ${w.how_unknown === 1 ? 'one payment was' : `${w.how_unknown} payments were`} made`);
  if (s.needsForm && !w.form_given) out.push(`Send their ${year} Form 1099-NEC by ${daySaid(dueDay(year))}`);
  return out;
}

const why = (error) =>
  /does not exist|could not find the function|schema cache/i.test(error?.message || '')
    ? 'the database is still being updated for this; try again in a few minutes'
    : error?.message || 'the server could not be reached';
async function ask(go) {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: why(error) } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: why(e) };
  }
}
export const OPS = Object.freeze({
  year: (instanceId, year, c = supabase) => ask(() => c.rpc('worker_year', { p_instance: instanceId, p_year: year })),
  mine: (year, c = supabase) => ask(() => c.rpc('my_pay_year', { p_year: year })),
  pay: (instanceId, p, c = supabase) =>
    ask(() =>
      c.rpc('write_worker_payment', { p_instance: instanceId, p_worker: p.worker, p_name: p.name, p_amount: p.amount, p_on: p.on, p_how: p.how, p_for: p.what })
    ),
  say: (id, how, business = null, ref = null, c = supabase) => ask(() => c.rpc('say_how_paid', { p_id: id, p_how: how, p_business: business, p_ref: ref })),
  correct: (id, how, remove = false, c = supabase) => ask(() => c.rpc('correct_worker_payment', { p_id: id, p_how: how, p_remove: remove })),
  tax: (instanceId, t, c = supabase) =>
    ask(() =>
      c.rpc('set_worker_tax', {
        p_instance: instanceId,
        p_worker: t.worker,
        p_w9_on: t.w9_on,
        p_corporation: t.corporation,
        p_year: t.year ?? null,
        p_given: t.given ?? null,
      })
    ),
});
