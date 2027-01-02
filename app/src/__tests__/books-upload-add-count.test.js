import { describe, it, expect } from 'vitest';
import { addCount } from '../components/BooksUpload.jsx';

describe('the Add button count matches the summary', () => {
  it('counts rows still marked new, not the length of the stored row list', () => {
    const plan = { rows: new Array(201).fill({}), rowStatuses: [...new Array(190).fill({ status: 'new' }), ...new Array(11).fill({ status: 'duplicate' })] };
    expect(addCount(plan)).toBe(190);
  });
  it('does not count rows the person left out', () => {
    const plan = {
      rows: new Array(5).fill({}),
      rowStatuses: [{ status: 'new' }, { status: 'new' }, { status: 'excluded' }, { status: 'duplicate' }, { status: 'new' }],
    };
    expect(addCount(plan)).toBe(3);
  });
  it('falls back to the row list when no statuses were stored', () => {
    expect(addCount({ rows: [{}, {}, {}] })).toBe(3);
    expect(addCount(null)).toBe(0);
  });
});
