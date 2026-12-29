// The 14-day refund conditions, as the administrator sees them beside an order.
import { describe, expect, it } from 'vitest';
import { refundCheck, REFUND_DAYS } from '../modules/academy/refund.js';
import { refundFacts } from '../modules/academy/admin.js';

const prices = { 'complete-academy': 99700, homeowner: 9700, investor: 39700, digital: 3900, workbook: 2900 };
const size = { homeowner: 4, investor: 10 };
const done = (course, n) => Array.from({ length: n }, (_, i) => ({ lesson_id: `${course}-c1-${i + 1}`, completed_at: '2026-01-02' }));
const at = (days) => new Date(Date.UTC(2026, 0, 1) + days * 86400000);
const check = (order, extra = {}, days = 3) =>
  refundCheck(
    {
      order: { paid_at: '2026-01-01T00:00:00Z', price_cents: prices[order], product_id: order },
      prices,
      size,
      downloads: [],
      progress: [],
      certificates: [],
      ...extra,
    },
    at(days)
  );

describe('fourteen days, then the conditions', () => {
  it('a course barely begun is refunded in full inside the window, and not after it', () => {
    expect(REFUND_DAYS).toBe(14);
    expect(check('homeowner', { progress: done('homeowner', 2) })).toMatchObject({ refundCents: 9700 });
    expect(check('homeowner', {}, 15)).toMatchObject({ refundCents: 0, inWindow: false });
    expect(check('homeowner', {}, 14)).toMatchObject({ inWindow: true });
  });
  it('a course is substantially completed past half its lessons, or with its certificate', () => {
    expect(check('homeowner', { progress: done('homeowner', 3) })).toMatchObject({ refundCents: 0, substantial: ['homeowner'] });
    expect(check('homeowner', { certificates: [{ course_id: 'homeowner' }] })).toMatchObject({ refundCents: 0 });
  });
  it('a download taken is not refunded', () => {
    expect(check('digital', { downloads: [{ product_id: 'digital' }] })).toMatchObject({ refundCents: 0, downloaded: ['digital'] });
    expect(check('digital')).toMatchObject({ refundCents: 3900 });
  });
  it('the bundle gives back its price less the separate price of what was used, never below nothing', () => {
    expect(check('complete-academy', { downloads: [{ product_id: 'workbook' }], progress: done('homeowner', 3) })).toMatchObject({
      refundCents: 99700 - 2900 - 9700,
    });
    expect(
      refundCheck(
        {
          order: { paid_at: '2026-01-01T00:00:00Z', price_cents: 5000, product_id: 'complete-academy' },
          prices,
          size,
          downloads: [],
          progress: done('investor', 9),
          certificates: [],
        },
        at(1)
      ).refundCents
    ).toBe(0);
  });
});

describe('the administrator’s check beside an order', () => {
  const tables = {
    academy_lessons: [1, 2, 3, 4].map(() => ({ course_id: 'homeowner' })),
    academy_progress: done('homeowner', 3),
    academy_downloads: [],
    academy_certificates: [{ course_id: 'homeowner', revoked_at: '2026-01-02' }],
  };
  const reply = (data) => ({ eq: async () => ({ data, error: null }), then: (ok) => ok({ data, error: null }) });
  const client = { from: (t) => ({ select: () => reply(tables[t]) }) };
  it('reads that buyer’s records and says what the terms give', async () => {
    const r = await refundFacts(client, { user_id: 'u1', product_id: 'homeowner', price_cents: 9700, paid_at: new Date().toISOString() }, [
      { id: 'homeowner', title: 'Homeownership', price_cents: 9700 },
    ]);
    expect(r.ok).toBe(true);
    expect(r.message).toContain('Day 0 of 14.');
    expect(r.message).toContain('Substantially completed: Homeownership.');
    expect(r.message).toContain('The terms give $0.');
  });
});
