// =============================================================================
// bring-records -- a landlord's own lists, read into homes, tenants, payments and
// repairs (DR-2316)
// =============================================================================
// Pure. Any spreadsheet a landlord kept, or any export from another app: each
// sheet is a table; its column names say what it is; the person can correct
// both. Nothing is filed here. A Social Security number, a license, a card or a
// bank account is left out before anything leaves the device, as in
// past-applications.js. Any other column the app has no place for is kept as a
// note only the family reads.
// =============================================================================
import { homeNamed } from './past-applications.js';
import { csvCells } from '../../lib/csv.js';

const words = (h) =>
  String(h ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
export const NEVER_KEPT =
  /social security|\bssn\b|driver s? ?licen[sc]e|licen[sc]e (no|number)|bank account|account number|routing|card number|\bpin\b|password/;

export const KINDS = Object.freeze({
  homes: 'Homes, and who lives in them',
  payments: 'Rent payments',
  repairs: 'Repairs and work',
  skip: 'Leave this list out',
});

/** What a column can be. The first pattern that fits a heading wins; order matters. */
export const FIELDS = Object.freeze([
  ['firstName', 'Tenant’s first name', /^(tenant s? ?)?first name$/],
  ['lastName', 'Tenant’s last name', /^(tenant s? ?)?last name$|^surname$/],
  ['phone', 'Tenant’s phone', /phone|\bcell\b|mobile/],
  ['email', 'Tenant’s email', /e ?mail/],
  ['start', 'Lease start or move-in', /(lease|rental) (start|begin|from)|move ?in|start date|^start$|begin date|^from$|lease date/],
  ['end', 'Lease end or move-out', /(lease|rental) (end|expir|to)|move ?out|end date|^end$|expir|^to$|vacated/],
  ['deposit', 'Deposit', /deposit(?! date)/],
  [
    'on',
    'Day it was paid or done',
    /(payment|paid|received|transaction|service|repair|completed|work) (date|on|day)|date (paid|received|completed|of)|^date$|^day$|^paid on$|^completed$/,
  ],
  ['period', 'Month it was for', /^month$|for month|period|rent month|month of/],
  ['amount', 'Amount paid', /amount (paid|received)|payment amount|^payment$|^paid$|^amount$|^received$|^total( paid)?$|^credit$/],
  ['rent', 'Monthly rent', /rent/],
  ['method', 'How it was paid', /method|^type of payment|paid (by|with)|payment type|^how/],
  ['title', 'What the work was', /repair|issue|problem|work ?order|maintenance|^work( done)?$|^job$|^task$/],
  ['status', 'Finished or open', /status|^open|^state of/],
  ['unit', 'Unit or apartment', /^unit|apartment|^apt|^room|suite|unit number/],
  ['city', 'City', /^city|^town/],
  ['state', 'State', /^state$|^st$/],
  ['zip', 'ZIP', /^zip|postal/],
  ['type', 'Kind of home', /(property|home|building|unit) type|^type$/],
  ['address', 'Address', /address|^street|^property$|property name|^rental$|^home$|^building$|^house$|^location$|^door$/],
  ['name', 'Tenant’s name', /tenant|resident|renter|lessee|occupant|^name$|full name|^payer$|paid by name|^from whom$/],
  ['memo', 'A note', /memo|note|comment|description|detail|remark|reference/],
]);
const fieldOf = (heading) => {
  const h = words(heading);
  if (!h || NEVER_KEPT.test(h)) return '';
  return FIELDS.find(([, , re]) => re.test(h))?.[0] || '';
};

const two = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => {
  const Y = Number(y) < 100 ? 2000 + Number(y) - (Number(y) > 60 ? 100 : 0) : Number(y);
  const t = new Date(Date.UTC(Y, Number(m) - 1, Number(d)));
  return t.getUTCFullYear() === Y && t.getUTCMonth() === Number(m) - 1 && t.getUTCDate() === Number(d) ? `${Y}-${two(m)}-${two(d)}` : '';
};
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const monthNo = (w) =>
  MONTHS.indexOf(
    String(w || '')
      .slice(0, 3)
      .toLowerCase()
  ) + 1;

/** A day as people write it, as 2026-03-02; '' when it is not one. */
export function dayOf(v) {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : iso(v.getFullYear(), v.getMonth() + 1, v.getDate());
  if (typeof v === 'number') {
    if (v < 20000 || v > 80000) return ''; // a spreadsheet's count of days, 1954 to 2119
    const t = new Date(Math.round((v - 25569) * 86400000));
    return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  }
  const s = String(v ?? '').trim();
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return iso(m[1], m[2], m[3]);
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/);
  if (m) return iso(m[3], m[1], m[2]);
  m = s.match(/^([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})/);
  if (m && monthNo(m[1])) return iso(m[3], monthNo(m[1]), m[2]);
  m = s.match(/^(\d{1,2})[- ]([A-Za-z]{3,9})[- ,]+(\d{4}|\d{2})/);
  if (m && monthNo(m[2])) return iso(m[3], monthNo(m[2]), m[1]);
  return '';
}

/** A month as people write it, as 2026-03; '' when it is not one. */
export function monthOf(v) {
  const s = String(v ?? '').trim();
  let m = s.match(/^([A-Za-z]{3,9})\.?,?[- ]?'?(\d{4}|\d{2})$/);
  if (m && monthNo(m[1])) return `${m[2].length === 2 ? `20${m[2]}` : m[2]}-${two(monthNo(m[1]))}`;
  m = s.match(/^(\d{4})[-/](\d{1,2})$/) || (s.match(/^(\d{1,2})[-/](\d{4})$/) ? [0, s.split(/[-/]/)[1], s.split(/[-/]/)[0]] : null);
  if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return `${m[1]}-${two(m[2])}`;
  return dayOf(v).slice(0, 7);
}

/** "$1,250.00" as 1250; '' when it is not an amount. (Parentheses are a refund, never a payment.) */
export function moneyOf(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? String(Math.round(v * 100) / 100) : '';
  const s = String(v ?? '').trim();
  if (!s || /^\(|^-/.test(s)) return '';
  const n = Number(s.replace(/[$,\s]/g, '').replace(/\/?(mo|month|per month)$/i, ''));
  return Number.isFinite(n) && n > 0 ? String(Math.round(n * 100) / 100) : '';
}

/** "805 N Prospect Ave Apt 2, Champaign, IL 61820" in its parts. */
export function addressParts(text, unit = '') {
  let s = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  const out = { address: '', unit: String(unit ?? '').trim(), city: '', state: '', zip: '' };
  const zip = s.match(/[ ,]+(\d{5})(?:-\d{4})?$/);
  if (zip) {
    out.zip = zip[1];
    s = s.slice(0, zip.index);
  }
  const st = s.match(/,\s*([A-Za-z]{2}|[A-Z][a-z]+)$/) || (zip && s.match(/[ ,]+([A-Z]{2})$/));
  if (st && s.split(',').length > 2 - (zip ? 1 : 0)) {
    out.state = st[1];
    s = s.slice(0, st.index);
  }
  const city = s.match(/^(.*\d.*),\s*([^,\d]+)$/);
  if (city) {
    s = city[1];
    out.city = city[2].trim();
  }
  const u = s.match(/[ ,]+((?:apt|apartment|unit|suite|ste|room|rm|#)\.? ?#?\s*[A-Za-z0-9-]+)$/i);
  if (u) {
    s = s.slice(0, u.index);
    if (!out.unit) out.unit = u[1];
  }
  out.unit = out.unit
    .replace(/^(apartment|apt)\.? ?#?/i, 'Apt ')
    .replace(/^#\s*/, 'Apt ')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^([A-Za-z]?\d{1,4}[A-Za-z]?|[A-Za-z])$/.test(out.unit)) out.unit = `Apt ${out.unit}`;
  out.address = s.replace(/[ ,]+$/, '');
  return out;
}

const slugOf = ({ address = '', unit = '' }) =>
  `r-${
    `${address} ${unit}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 48) || 'door'
  }`;
const TYPES = [
  [/duplex/, 'duplex'],
  [/town/, 'townhouse'],
  [/condo/, 'condo'],
  [/multi|apart|plex/, 'multi-family'],
  [/commerc|office|retail/, 'commercial'],
  [/land|lot/, 'land'],
  [/single|house/, 'single-family'],
];

/**
 * One sheet as rows of cells: which row holds the headings, what each column is,
 * and what the whole list is. A title or a blank line above the headings is
 * passed over.
 */
export function readSheet(name, cells = [], shown = cells) {
  let at = -1;
  let best = 1;
  cells.slice(0, 15).forEach((r, i) => {
    const hits = new Set((r || []).map(fieldOf).filter(Boolean)).size;
    if (hits > best) {
      best = hits;
      at = i;
    }
  });
  if (at < 0) return { name, kind: 'skip', headings: [], columns: [], rows: [], dropped: [], firstLine: 0, why: 'No column names we know were found in it.' };
  const headings = (cells[at] || []).map((h, i) => String(h ?? '').trim() || `Column ${i + 1}`);
  const dropped = headings.filter((h) => NEVER_KEPT.test(words(h)));
  const taken = new Set();
  const columns = headings.map((h) => {
    const f = fieldOf(h);
    if (!f || taken.has(f)) return '';
    taken.add(f);
    return f;
  });
  const has = (f) => taken.has(f);
  const kind = has('title') && !has('rent') ? 'repairs' : has('amount') && (has('on') || has('period')) ? 'payments' : has('address') ? 'homes' : 'skip';
  // "Rent" beside a date, with no amount column, is what was paid.
  if (kind === 'homes' && has('rent') && has('on') && !has('amount') && !has('start')) {
    columns[columns.indexOf('rent')] = 'amount';
    return { name, kind: 'payments', headings, columns, dropped, rows: cells.slice(at + 1), shown: shown.slice(at + 1), firstLine: at + 2 };
  }
  return {
    name,
    kind,
    headings,
    columns,
    dropped,
    rows: cells.slice(at + 1),
    shown: shown.slice(at + 1),
    firstLine: at + 2,
    ...(kind === 'skip' ? { why: 'It has no address column, so we cannot tell which home each line is about.' } : {}),
  };
}

/**
 * Every sheet, as lines to file. `rentals` and `tenancies` are what is here
 * already. Returns { rows, counts, leftOut: [{ sheet, line, why }] }.
 */
export function planImport(sheets = [], { rentals = [], tenancies = [], today = new Date().toISOString().slice(0, 10) } = {}) {
  const homes = new Map(); // slug -> row
  const tenants = [];
  const later = [];
  const leftOut = [];
  const byName = new Map(); // tenant name -> set of slugs
  const know = (name, slug) => {
    const n = words(name);
    if (!n) return;
    if (!byName.has(n)) byName.set(n, new Set());
    byName.get(n).add(slug);
  };
  for (const t of tenancies || []) {
    const r = (rentals || []).find((x) => x.slug === t.rental_ref || x.id === t.rental_ref);
    if (r?.slug) know(t.tenant_name, r.slug);
  }
  const here = (p) => {
    const found = homeNamed(`${p.address} ${p.unit}`, rentals);
    if (found?.slug && Boolean(words(found.unit)) === Boolean(p.unit)) return found.slug;
    return found?.slug && !p.unit ? found.slug : '';
  };

  const lines = [];
  for (const s of sheets) {
    if (s.kind === 'skip') continue;
    (s.rows || []).forEach((cells, i) => {
      const g = {};
      const more = [];
      (cells || []).forEach((v, c) => {
        const text = String(s.shown?.[i]?.[c] ?? v ?? '').trim(); // as the sheet shows it, never a bare count of days
        if (!text) return;
        const f = s.columns[c];
        if (f) g[f] = v;
        else if (s.headings[c] && !s.dropped.includes(s.headings[c])) more.push(`${s.headings[c]}: ${text}`);
      });
      if (!Object.keys(g).length) return;
      const str = (f) =>
        String(g[f] ?? '')
          .replace(/\s+/g, ' ')
          .trim();
      lines.push({ s, line: s.firstLine + i, g, str, more, name: str('name') || `${str('firstName')} ${str('lastName')}`.trim() });
    });
  }
  const out = (l, why) => leftOut.push({ sheet: l.s.name, line: l.line, why });

  for (const l of lines.filter((x) => x.s.kind === 'homes')) {
    if (/^(sub ?)?totals?\b/.test(words(l.str('address')) || words(l.name))) continue;
    const p = addressParts(l.str('address'), l.str('unit'));
    if (!/\d/.test(p.address) && !p.address) {
      out(l, 'no address');
      continue;
    }
    const slug = here(p) || slugOf(p);
    const vacant = !l.name || /^(vacant|empty|none|available|n a|tbd)$/.test(words(l.name));
    const rent = moneyOf(l.g.rent);
    if (!homes.has(slug))
      homes.set(slug, {
        kind: 'home',
        key: slug,
        home: slug,
        line: l.line,
        address: p.address,
        unit: p.unit,
        city: l.str('city') || p.city,
        state: l.str('state') || p.state,
        zip: l.str('zip') || p.zip,
        name: `${p.address}${p.unit ? ` ${p.unit}` : ''}`,
        type: TYPES.find(([re]) => re.test(words(l.str('type'))))?.[1] || '',
        rent,
        isNew: !(rentals || []).some((r) => r.slug === slug),
      });
    if (vacant) continue;
    const start = dayOf(l.g.start);
    const end = dayOf(l.g.end);
    know(l.name, slug);
    tenants.push({
      kind: 'tenant',
      key: `${slug}|${words(l.name)}|${start}`,
      home: slug,
      line: l.line,
      name: l.name,
      phone: l.str('phone'),
      email: l.str('email'),
      start,
      end,
      rent,
      deposit: moneyOf(l.g.deposit),
      ended: /former|past|moved|ended|inactive|evicted/.test(words(l.str('status'))) || Boolean(end && end < today && tenantAfter(lines, l, slug, here, end)),
      more: [l.str('memo'), ...l.more].filter(Boolean).join('; '),
    });
  }

  const seen = new Map();
  for (const l of lines.filter((x) => x.s.kind !== 'homes')) {
    let slug = '';
    if (l.str('address')) {
      const p = addressParts(l.str('address'), l.str('unit'));
      slug = here(p) || slugOf(p);
      if (!homes.has(slug) && !(rentals || []).some((r) => r.slug === slug)) {
        if (/^(sub ?)?totals?\b/.test(words(l.str('address')))) continue;
        homes.set(slug, {
          kind: 'home',
          key: slug,
          home: slug,
          line: l.line,
          address: p.address,
          unit: p.unit,
          city: l.str('city') || p.city,
          state: l.str('state') || p.state,
          zip: p.zip,
          name: `${p.address}${p.unit ? ` ${p.unit}` : ''}`,
          type: '',
          rent: '',
          isNew: true,
        });
      }
    } else {
      const at = byName.get(words(l.name));
      if (at?.size === 1) [slug] = at;
    }
    if (/^(sub ?)?totals?\b/.test(words(l.name))) continue;
    if (!slug) {
      out(l, l.name ? `we could not tell which home ${l.name} is in` : 'no home and no tenant on this line');
      continue;
    }
    if (l.s.kind === 'payments') {
      const amount = moneyOf(l.g.amount);
      const period = monthOf(l.g.period) || (dayOf(l.g.on) || '').slice(0, 7);
      const on = dayOf(l.g.on) || (period ? `${period}-01` : '');
      if (!amount) {
        out(l, 'no amount that was paid');
        continue;
      }
      if (!on) {
        out(l, 'no day or month');
        continue;
      }
      const base = `${slug}|${on}|${amount}|${words(l.name)}`;
      const n = (seen.get(base) || 0) + 1; // two alike in one file are two payments
      seen.set(base, n);
      later.push({
        kind: 'payment',
        key: `${base}|${n}`,
        home: slug,
        line: l.line,
        name: l.name,
        on,
        amount,
        period,
        method: l.str('method').slice(0, 60),
        memo: [l.str('memo'), ...l.more].filter(Boolean).join('; ').slice(0, 500),
      });
    } else {
      const title = l.str('title') || l.str('memo');
      if (!title) {
        out(l, 'it does not say what the work was');
        continue;
      }
      const on = dayOf(l.g.on);
      const base = `${slug}|${on}|${words(title).slice(0, 80)}`;
      const n = (seen.get(base) || 0) + 1;
      seen.set(base, n);
      const paid = moneyOf(l.g.amount);
      later.push({
        kind: 'repair',
        key: `${base}|${n}`,
        home: slug,
        line: l.line,
        title: title.slice(0, 200),
        detail: [l.str('title') ? l.str('memo') : '', paid && `Cost: $${paid}`, ...l.more].filter(Boolean).join('; ').slice(0, 2000),
        on,
        done: on,
        open: /open|pending|in progress|not done|waiting|scheduled/.test(words(l.str('status'))),
      });
    }
  }
  const rows = [...homes.values(), ...tenants, ...later];
  return {
    rows,
    leftOut,
    counts: {
      newHomes: [...homes.values()].filter((h) => h.isNew).length,
      knownHomes: [...homes.values()].filter((h) => !h.isNew).length,
      tenants: tenants.length,
      past: tenants.filter((t) => t.ended).length,
      payments: later.filter((x) => x.kind === 'payment').length,
      repairs: later.filter((x) => x.kind === 'repair').length,
    },
  };
}

/** A lease that ended is a past tenant only when somebody else came after; a lease that ran out with nobody after it is month to month. */
function tenantAfter(lines, l, slug, here, end) {
  return lines.some((o) => {
    if (o === l || o.s.kind !== 'homes' || !o.name) return false;
    const p = addressParts(o.str('address'), o.str('unit'));
    return (here(p) || slugOf(p)) === slug && dayOf(o.g.start) >= end;
  });
}

/** A picked file as sheets of cells: Excel, or comma or tab separated words. */
export async function sheetsOf(file, load = () => import('xlsx')) {
  const bytes = await file.arrayBuffer();
  const head = new Uint8Array(bytes.slice(0, 2));
  const zipped = head[0] === 0x50 && head[1] === 0x4b; // both letters: a list may begin with "Property"
  // Words, not a workbook: read as written, so no program guesses at a date.
  if (!zipped && !/\.(xlsx|xlsm|xls|ods)$/i.test(file.name || '')) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const first = text.split('\n', 1)[0];
    return [readSheet(file.name, csvCells(text, first.split('\t').length > first.split(',').length ? '\t' : ','))];
  }
  const XLSX = await load();
  const wb = XLSX.read(bytes, { type: 'array', cellDates: false });
  const cells = (name, raw) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw, defval: '', blankrows: true });
  return wb.SheetNames.map((name) => readSheet(name, cells(name, true), cells(name, false)));
}
