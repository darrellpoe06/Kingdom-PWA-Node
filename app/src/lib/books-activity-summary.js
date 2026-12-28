// =============================================================================
// books-activity-summary — "what came in and what went out" for a bank download,
// read straight from the rows the upload read. Pure and read-only: it saves
// nothing, needs no budget, debt, rental or recurring-bill setup, and does not
// guess what any deposit is for.
//
//   · money in / money out per row (the sign of the amount, nothing else)
//   · the bank's running balance only where the file supplied one; a blank stays
//     "not supplied" and is never read as pending
//   · transfers kept apart, but only the rows the bank itself words as an online
//     transfer to/from an account ("ONLINE TRANSFER TO ..."). Zelle, PayPal, cash
//     apps and deposits stay under regular activity exactly as the bank wrote them
//   · the last supplied balance carries its own date, never "today"
// =============================================================================
const cents = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** True only for the bank's own online account-transfer wording. */
export function isBankTransfer(description) {
  return /^\s*online\s+transfer\s+(to|from)\b/i.test(String(description || ''));
}

const hasBal = (r) => r.balance != null && r.balance !== '' && Number.isFinite(Number(r.balance));

/** A bank download is listed newest first or oldest first; read the file's own order from its ends. */
function newestFirst(rows) {
  if (rows.length < 2) return true;
  return String(rows[0].date) >= String(rows[rows.length - 1].date);
}

export function summarizeActivity(lineItems = []) {
  const rows = (lineItems || [])
    .filter((r) => r && r.date && Number.isFinite(Number(r.amount)))
    .map((r, i) => {
      const amount = Number(r.amount);
      return {
        i,
        date: String(r.date).slice(0, 10),
        description: String(r.description || '')
          .replace(/\s+/g, ' ')
          .trim(),
        amount,
        moneyIn: amount > 0 ? amount : 0,
        moneyOut: amount < 0 ? -amount : 0,
        balance: hasBal(r) ? Number(r.balance) : null,
        transfer: isBankTransfer(r.description),
      };
    });
  const part = (list) => ({
    rows: list.length,
    moneyIn: cents(list.reduce((n, r) => n + r.moneyIn, 0)),
    moneyOut: cents(list.reduce((n, r) => n + r.moneyOut, 0)),
    net: cents(list.reduce((n, r) => n + r.amount, 0)),
  });
  const regular = rows.filter((r) => !r.transfer);
  const transfers = rows.filter((r) => r.transfer);
  const nf = newestFirst(rows);
  const supplied = rows.filter((r) => r.balance != null);
  // Where the file supplied a balance on the latest day that has one, the one the bank printed last in time.
  let last = null;
  for (const r of supplied) {
    if (!last || r.date > last.date || (r.date === last.date && (nf ? r.i < last.i : r.i > last.i))) last = r;
  }
  const after = last ? rows.filter((r) => r.date > last.date || (r.date === last.date && (nf ? r.i < last.i : r.i > last.i))) : [];
  const sorted = rows.slice().sort((a, b) => (a.date === b.date ? (nf ? a.i - b.i : b.i - a.i) : b.date.localeCompare(a.date)));
  return {
    rows: sorted,
    total: part(rows),
    regular: part(regular),
    transfers: part(transfers),
    from: rows.length ? rows.reduce((m, r) => (r.date < m ? r.date : m), rows[0].date) : null,
    to: rows.length ? rows.reduce((m, r) => (r.date > m ? r.date : m), rows[0].date) : null,
    blankBalances: rows.length - supplied.length,
    lastBalance: last ? { balance: last.balance, day: last.date } : null,
    afterLastBalance: { rows: after.length, net: cents(after.reduce((n, r) => n + r.amount, 0)) },
  };
}
