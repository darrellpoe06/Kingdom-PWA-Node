// A lesson finished where the app cannot reach the house is held and sent later (DR-2399)
import { describe, it, expect, beforeEach } from 'vitest';
import { saveLearnerRecord, fetchLearnerRecords, fetchMyRecords, flushHeldRecords } from '../lib/learner-records-sync.js';
import { heldRows, HELD_KEY } from '../lib/record-outbox.js';

function client({ uid = 'kid', error = null } = {}) {
  const c = {
    error,
    sent: [],
    asked: [],
    auth: { getSession: async () => ({ data: { session: uid ? { user: { id: uid } } : null } }) },
    from: () => {
      const q = {
        cols: '',
        eq: (k, v) => {
          q.who = [k, v];
          return q;
        },
        select: (x) => {
          q.cols = x;
          return q;
        },
        order: () => q,
        limit: async () => {
          c.asked.push({ cols: q.cols, who: q.who });
          return { data: [], error: null };
        },
        upsert: async (row) => {
          if (c.error) return { error: c.error };
          c.sent.push(row);
          return { error: null };
        },
      };
      return q;
    },
  };
  return c;
}
const down = new TypeError('Failed to fetch');
const done = { lessonId: 'll1', courseKey: 'living-lessons', ageBand: 'child', completedAt: '2026-12-25T20:00:00.000Z' };
beforeEach(() => localStorage.clear());

describe('a finish that did not get through', () => {
  it('is held on the device, never called saved, and goes up when the house answers', async () => {
    const c = client({ error: down });
    const r = await saveLearnerRecord(done, { client: c });
    expect(r.saved).toBeUndefined();
    expect(r.held).toBe(true);
    expect(heldRows('kid')).toHaveLength(1);
    c.error = null;
    expect(await flushHeldRecords({ client: c })).toEqual({ sent: 1 });
    expect(c.sent[0]).toMatchObject({ lesson_id: 'll1', completed_at: '2026-12-25T20:00:00.000Z', age_band: 'child' });
    expect(heldRows('kid')).toHaveLength(0);
  });
  it('goes up only from the account that did the reading', async () => {
    await saveLearnerRecord(done, { client: client({ error: down }) });
    const other = client({ uid: 'father' });
    expect(await flushHeldRecords({ client: other })).toEqual({ sent: 0 });
    expect(other.sent).toEqual([]);
    expect(heldRows('kid')).toHaveLength(1);
  });
  it('keeps every one, in order, while the house is still away; the next save carries them', async () => {
    const c = client({ error: down });
    await saveLearnerRecord(done, { client: c });
    await saveLearnerRecord({ ...done, lessonId: 'll2' }, { client: c });
    await flushHeldRecords({ client: c });
    expect(heldRows('kid').map((h) => h.lesson_id)).toEqual(['ll1', 'll2']);
    c.error = null;
    await saveLearnerRecord({ ...done, lessonId: 'll3' }, { client: c });
    await new Promise((r) => setTimeout(r, 20));
    expect(c.sent.map((h) => h.lesson_id)).toEqual(['ll3', 'll1', 'll2']);
  });
  it('an old held finish never undoes what a newer save said', async () => {
    const c = client({ error: down });
    await saveLearnerRecord(done, { client: c });
    c.error = null;
    await saveLearnerRecord({ ...done, completedAt: null }, { client: c });
    await new Promise((r) => setTimeout(r, 20));
    expect(c.sent).toHaveLength(2);
    expect('completed_at' in c.sent[1]).toBe(false);
  });
  it('a row the wall refuses for good is dropped; a lapsed sign-in keeps it', async () => {
    expect((await saveLearnerRecord(done, { client: client({ error: { code: '23514', message: 'check' } }) })).held).toBe(false);
    expect((await saveLearnerRecord(done, { client: client({ error: { code: '42501', message: 'denied' } }) })).held).toBe(true);
  });
  it('never claims to have kept it when the device cannot', async () => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('full');
    };
    const r = await saveLearnerRecord(done, { client: client({ error: down }) });
    Storage.prototype.setItem = real;
    expect(r.held).toBe(false);
    expect(localStorage.getItem(HELD_KEY)).toBeNull();
  });
});

describe('one person is one person', () => {
  it('reads that person alone, this account alone, or everyone as before', async () => {
    const c = client({ uid: 'father' });
    await fetchLearnerRecords({ client: c, userId: 'kid', light: true });
    await fetchLearnerRecords({ client: c, mine: true });
    await fetchLearnerRecords({ client: c });
    expect(c.asked.map((a) => a.who)).toEqual([['user_id', 'kid'], ['user_id', 'father'], undefined]);
    expect(c.asked[0].cols).not.toContain('quiz_history');
    expect(c.asked[2].cols).toContain('quiz_history');
    expect(typeof fetchMyRecords).toBe('function');
  });
});
