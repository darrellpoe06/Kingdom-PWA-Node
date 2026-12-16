// =============================================================================
// money-workbook-handoff — keep a multi-sheet workbook out of the one-account reader
// =============================================================================
// The top-right Upload panel reads a downloaded table and asks which ONE account
// it belongs to. A consolidated Money workbook holds many accounts, entities and
// projection sheets, so that question has no honest answer. This module lets the
// panel recognise such a workbook BEFORE anything is kept or read, and hand the
// file (in memory only, never stored) to the review-only staging screen in
// Money > Settings. Nothing here writes to the books.
// =============================================================================

export const OPEN_SECTION_EVENT = 'poetech:money-open-section';
const WORKBOOK_RE = /\.(xlsx|xlsm)$/i;
const PEEK_TIMEOUT_MS = 15000;

let held = null;

/** True for a file name the staging screen can read (.xlsx / .xlsm). */
export function isWorkbookName(file) {
  return !!file && WORKBOOK_RE.test(String(file.name || ''));
}

// Blob.arrayBuffer where it exists, FileReader where it does not (older WebViews, jsdom).
export function readBuffer(file) {
  if (typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error || new Error('read failed'));
    r.readAsArrayBuffer(file);
  });
}

/**
 * Peek at a workbook's sheet names only (no cell data is parsed). Resolves
 * `{ sheets }` or `{ sheets: null }` when the file cannot be read in time, in
 * which case the caller leaves the file on the path it already had.
 */
export async function peekSheetNames(file, loadXlsx = null) {
  if (!isWorkbookName(file)) return { sheets: null };
  const work = (async () => {
    const XLSX = await (loadXlsx ? loadXlsx() : import('xlsx'));
    const buf = await readBuffer(file);
    const wb = XLSX.read(buf, { type: 'array', bookSheets: true });
    return { sheets: Array.isArray(wb && wb.SheetNames) ? wb.SheetNames.slice() : null };
  })();
  const timeout = new Promise((resolve) => setTimeout(() => resolve({ sheets: null }), PEEK_TIMEOUT_MS));
  try {
    return await Promise.race([work, timeout]);
  } catch {
    return { sheets: null };
  }
}

/** Split chosen files into those that must go to the workbook review and the rest. */
export async function splitWorkbooks(files, loadXlsx = null) {
  const workbooks = [];
  const rest = [];
  for (const file of files) {
    const { sheets } = await peekSheetNames(file, loadXlsx);
    if (sheets && sheets.length > 1) workbooks.push({ file, sheets: sheets.length });
    else rest.push(file);
  }
  return { workbooks, rest };
}

/** Hold one workbook, in memory, for the staging screen to take on arrival. */
export function holdWorkbook(file) {
  held = file || null;
}

/** Take (and clear) the held workbook; null when none. */
export function takeWorkbook() {
  const f = held;
  held = null;
  return f;
}

/** Ask the Money layout to open a section (it validates the id). */
export function requestMoneySection(id) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(OPEN_SECTION_EVENT, { detail: id }));
}
