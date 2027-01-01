// One month's rent, line by line: rent, late fee, paid, what is owed (DR-2662, 0502). The database works it out once, for us and for the tenant.
import supabase from '../../lib/supabase.js';

const call = async (client, name, args) => {
  try {
    const { data, error } = await client.rpc(name, args);
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
};
export async function loadBill(tenancy, period, client = supabase) {
  const r = await call(client, 'rent_bill', { p_tenancy: tenancy, p_period: period });
  return r.ok && r.data ? { ok: true, bill: r.data } : { ok: false, reason: r.reason || 'it did not come' };
}
export const setLateFee = (tenancy, { lastDay, percent, inLease }, client = supabase) =>
  call(client, 'set_late_fee', { p_tenancy: tenancy, p_last_day: lastDay, p_percent: percent, p_in_lease: inLease });
export const everyLeaseSaysIt = (instance, client = supabase) => call(client, 'late_fee_in_every_lease', { p_instance: instance });
export const forgiveFee = (tenancy, period, yes, client = supabase) => call(client, 'forgive_late_fee', { p_tenancy: tenancy, p_period: period, p_yes: yes });

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const sayMonth = (p) => `${MONTHS[Number(String(p).slice(5, 7)) - 1]} ${String(p).slice(0, 4)}`;
export const sayDay = (d) => `${MONTHS[Number(String(d).slice(5, 7)) - 1]} ${Number(String(d).slice(8, 10))}`;
export const usd = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dayAfter = (d) => new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
/** The month before or after this one. */
export function monthFrom(period, by) {
  const at = Number(period.slice(0, 4)) * 12 + Number(period.slice(5, 7)) - 1 + by;
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
}

/** The bill as it is read: every line, in order. A fee not yet in the lease is shown to us and counted in nothing. */
export function billLines(b) {
  const lines = [{ id: 'rent', label: `Rent for ${sayMonth(b.period)}`, amount: b.rent }];
  const math = `${b.percent}% of ${usd(b.rent)}`;
  if (b.forgiven) lines.push({ id: 'fee', label: `Late fee (${math})`, said: 'Forgiven' });
  else if (b.fee > 0) lines.push({ id: 'fee', label: `Late fee (${math})`, amount: b.fee, waits: Number(b.total) === Number(b.rent) });
  lines.push(
    { id: 'paid', label: 'Paid so far', amount: b.paid, less: true },
    { id: 'left', label: b.left > 0 ? 'Total owed' : 'Nothing owed', amount: b.left, whole: true }
  );
  return lines;
}
/** The one sentence over it. */
export function billSaid(b) {
  if (b.left <= 0) return 'Paid in full.';
  // What waiting costs, in dollars, while there is still time not to owe it.
  if (!b.late)
    return b.if_late > 0
      ? `Pay by ${sayDay(b.last_on)}. On ${sayDay(dayAfter(b.last_on))}, a late fee of ${usd(b.if_late)} is added and you would owe ${usd(Number(b.left) + Number(b.if_late))}.`
      : `Rent is due ${sayDay(b.due_on)}.`;
  if (b.forgiven) return `${sayDay(b.last_on)} has passed. The late fee is forgiven.`;
  return b.fee > 0 ? `${sayDay(b.last_on)} was the last day to pay with no late fee.` : `Rent was due ${sayDay(b.due_on)}.`;
}
