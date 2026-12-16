// A multi-sheet workbook never reaches the one-account reader (synthetic data only).
import { describe, it, expect, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { peekSheetNames, splitWorkbooks, holdWorkbook, takeWorkbook, requestMoneySection, OPEN_SECTION_EVENT } from '../lib/money-workbook-handoff.js';

function book(sheetNames, name) {
  const wb = XLSX.utils.book_new();
  for (const n of sheetNames)
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.aoa_to_sheet([
        ['a', 'b'],
        [1, 2],
      ]),
      n
    );
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return new File([buf], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const load = async () => XLSX;

describe('money-workbook-handoff', () => {
  it('names the sheets of a multi-sheet workbook without reading cells', async () => {
    const r = await peekSheetNames(book(['Actual', 'Projected', 'Debts'], 'a.xlsx'), load);
    expect(r.sheets).toEqual(['Actual', 'Projected', 'Debts']);
  });
  it('sends a multi-sheet workbook to review and leaves a one-sheet file, a CSV and a PDF on their path', async () => {
    const multi = book(['A', 'B'], 'multi.xlsx');
    const one = book(['Only'], 'one.xlsx');
    const csv = new File(['date,amount\n2026-12-01,5'], 'x.csv', { type: 'text/csv' });
    const pdf = new File(['%PDF'], 'x.pdf', { type: 'application/pdf' });
    const { workbooks, rest } = await splitWorkbooks([multi, one, csv, pdf], load);
    expect(workbooks.map((w) => w.file.name)).toEqual(['multi.xlsx']);
    expect(workbooks[0].sheets).toBe(2);
    expect(rest.map((f) => f.name)).toEqual(['one.xlsx', 'x.csv', 'x.pdf']);
  });
  it('an unreadable workbook is not claimed by the review (it keeps its old path)', async () => {
    const bad = new File(['not a zip'], 'bad.xlsx');
    const broken = async () => {
      throw new Error('no reader');
    };
    expect((await peekSheetNames(bad, broken)).sheets).toBeNull();
  });
  it('holds one workbook in memory, once', () => {
    const f = book(['A', 'B'], 'h.xlsx');
    holdWorkbook(f);
    expect(takeWorkbook()).toBe(f);
    expect(takeWorkbook()).toBeNull();
  });
  it('asks the Money layout to open a section by event', () => {
    const seen = vi.fn();
    window.addEventListener(OPEN_SECTION_EVENT, (e) => seen(e.detail), { once: true });
    requestMoneySection('settings');
    expect(seen).toHaveBeenCalledWith('settings');
  });
});
