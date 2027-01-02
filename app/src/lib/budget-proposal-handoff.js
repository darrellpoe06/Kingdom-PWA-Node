// =============================================================================
// budget-proposal-handoff — carry a read budget workbook from Upload to Money
// =============================================================================
// The Upload card reads a household budget workbook (lib/budget-workbook.js) and
// leaves the PARSED PLAN here, on this device only, as a PROPOSAL. The Money
// Overview shows it for one approval; only that approval writes anything, into the
// household's shared plan. The staged-workbook package (money-staging-store) is
// never touched. A read that cannot finish in time returns null and the file takes
// the path it already had.
// =============================================================================
import { isBudgetWorkbook, parseBudgetSheets } from './budget-workbook.js';

export const PROPOSAL_SLOT = 'poe.budgetProposal.v1';
const READ_TIMEOUT_MS = 20000;

function readBuffer(file) {
  if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(file);
  });
}

/** Read a file as a budget workbook: the parse, or null when it is not one (or cannot be read in time). */
export async function readBudgetFile(file, loadXlsx = null) {
  const work = (async () => {
    const XLSX = await (loadXlsx ? loadXlsx() : import('xlsx'));
    const X = XLSX.default || XLSX;
    const wb = X.read(await readBuffer(file), { type: 'array' });
    const sheets = {};
    for (const name of wb.SheetNames) sheets[name] = X.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: null });
    if (!isBudgetWorkbook(sheets)) return null;
    return parseBudgetSheets(sheets);
  })();
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), READ_TIMEOUT_MS));
  try {
    return await Promise.race([work, timeout]);
  } catch {
    return null;
  }
}

export function saveBudgetProposal(
  parsed,
  { name = '', storage = typeof localStorage !== 'undefined' ? localStorage : null, now = new Date().toISOString() } = {}
) {
  if (!storage || !parsed) return false;
  try {
    storage.setItem(PROPOSAL_SLOT, JSON.stringify({ parsed, name, readAt: now }));
    return true;
  } catch {
    return false;
  }
}

export function loadBudgetProposal(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return null;
  try {
    const v = JSON.parse(storage.getItem(PROPOSAL_SLOT) || 'null');
    return v && v.parsed && Array.isArray(v.parsed.sections) ? v : null;
  } catch {
    return null;
  }
}

export function clearBudgetProposal(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    storage && storage.removeItem(PROPOSAL_SLOT);
  } catch {
    /* nothing to clear */
  }
}
