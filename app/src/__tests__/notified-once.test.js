// @vitest-environment node
//
// NOTIFIED ONCE (Darrell 2026-12-19: "Notifications keep coming back after I
// swipe them away... fix it!!!!!!! Notified once!!!!!!!").
//
// A swipe marks nothing seen, so every way the app could ring the same thing
// again is pinned here:
//   1. the hourly sign-in refresh (TOKEN_REFRESHED) for the SAME account
//      restarted the watcher, which threw away what it knew and rang again;
//   2. the first publish, before any row was read, primed the ringer, so the
//      first read rang everything already waiting;
//   3. nothing remembered what had rung, so a fresh start rang it again;
//   4. a reminder's fired keys lived only in memory, so a reopened app fired
//      the same reminder again inside its window.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startArrivalsWatch } from '../lib/arrivals-watch.js';
import { loadRung, addRung, rungKey } from '../lib/arrivals.js';
import { dueReminders, loadFiredReminders, saveFiredReminders, FIRED_REMINDERS_KEY, FIRED_REMINDERS_CAP } from '../lib/reminders.js';

const memStore = (store = new Map()) => ({
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
});

const answered = (id) => ({ id, triageStatus: 'done', triageNotes: `Answered ${id}`, submittedAt: '2026-12-18T10:00:00Z' });

/** A hidden page with permission granted: the only place the watcher rings. */
function harness({ store = new Map(), feedback }) {
  const shown = [];
  const win = {
    localStorage: memStore(store),
    sessionStorage: memStore(),
    document: { visibilityState: 'hidden', addEventListener() {}, removeEventListener() {}, title: '' },
    navigator: {},
    Notification: { permission: 'granted' },
    __pwaReg: {
      showNotification: async (title, opts) => {
        shown.push({ title, tag: opts.tag });
      },
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => true,
    CustomEvent: class {
      constructor(type, init) {
        this.type = type;
        this.detail = init && init.detail;
      }
    },
    location: { pathname: '/poetech-app/', search: '' },
  };
  let realtime = null;
  let authFn = null;
  const readFeedback = vi.fn(async () => feedback());
  const stop = startArrivalsWatch(win, {
      choice: { rings: { answers: true }, quiet: [] }, // this person chose to be rung for answers (DR-2387)
    supabase: {
      channel: () => ({
        on(_e, _f, cb) {
          realtime = cb;
          return this;
        },
        subscribe() {
          return this;
        },
      }),
      removeChannel() {},
    },
    onAuthChange: (fn) => {
      authFn = fn;
      return () => {};
    },
    loaders: {
      catalog: async () => () => [], tenantForms: async () => async () => ({ ok: true, requests: [] }),
      services: async () => async () => null,
      jobs: async () => async () => ({ ok: true, jobs: [] }),
      lessons: async () => async () => ({ ok: true, owner: false, items: [] }),
      queue: async () => async () => ({ ok: true, rows: [] }),
      feedback: async () => readFeedback,
    },
  });
  const settle = async (n) => {
    await vi.waitFor(() => expect(readFeedback.mock.calls.length).toBeGreaterThanOrEqual(n));
    await new Promise((r) => setTimeout(r, 5));
  };
  return { win, shown, stop, store, readFeedback, signIn: (uid) => authFn({ user: { id: uid } }), poke: () => realtime(), settle };
}

describe('notified once — the arrivals watcher', () => {
  it('PROVEN TO CATCH: what is already waiting at the first read does not ring', async () => {
    const h = harness({ feedback: () => ({ ok: true, items: [answered('a1')] }) });
    h.signIn('u1');
    await h.settle(1);
    expect(h.shown).toHaveLength(0);
    h.stop();
  });

  it('PROVEN TO CATCH: the hourly sign-in refresh for the same account does not restart or ring again', async () => {
    let items = [];
    const h = harness({ feedback: () => ({ ok: true, items }) });
    h.signIn('u1');
    await h.settle(1);
    items = [answered('a1')];
    h.poke();
    await h.settle(2);
    await vi.waitFor(() => expect(h.shown).toHaveLength(1), { timeout: 10000 }); // a busy machine takes longer than five milliseconds to ring
    expect(h.shown.map((s) => s.tag)).toEqual(['poetech-arrival:feedback:a1']);
    // TOKEN_REFRESHED: the same account again. Not a new start: no extra read.
    const reads = h.readFeedback.mock.calls.length;
    h.signIn('u1');
    await new Promise((r) => setTimeout(r, 10));
    expect(h.readFeedback.mock.calls.length).toBe(reads);
    h.poke();
    await h.settle(reads + 1);
    expect(h.shown).toHaveLength(1);
    h.stop();
  });

  it('PROVEN TO CATCH: a fresh start never rings an arrival this device already rang', async () => {
    const store = new Map();
    addRung(memStore(store), 'u1', [], ['feedback:a1']);
    let first = true;
    // The first read fails (offline), so the second read sees a1 as "new".
    const h = harness({
      store,
      feedback: () => {
        if (first) {
          first = false;
          return { ok: false };
        }
        return { ok: true, items: [answered('a1'), answered('a2')] };
      },
    });
    h.signIn('u1');
    await h.settle(1);
    h.poke();
    await h.settle(2);
    await vi.waitFor(() => expect(h.shown).toHaveLength(1)); // a busy machine takes longer than five milliseconds to ring
    expect(h.shown.map((s) => s.tag)).toEqual(['poetech-arrival:feedback:a2']);
    expect(loadRung(memStore(store), 'u1')).toEqual(['feedback:a1', 'feedback:a2']);
    h.stop();
  });

  it('the rung store is per account and capped', () => {
    const s = memStore();
    const many = Array.from({ length: 2050 }, (_, i) => `feedback:${i}`);
    const kept = addRung(s, 'u1', [], many);
    expect(kept).toHaveLength(2000);
    expect(kept[1999]).toBe('feedback:2049');
    expect(loadRung(s, 'u2')).toEqual([]);
    expect(rungKey('u1')).toBe('poetech:arrivals-rung:u1');
  });
});

describe('notified once — calendar reminders', () => {
  it('PROVEN TO CATCH: a reminder fired before a reload does not fire again after it', () => {
    const s = memStore();
    const ev = { id: 'e1', title: 'Doctor', date: '2026-04-15', allDay: true, category: 'appointment', reminders: ['at-time'] };
    const now = new Date(2026, 3, 15, 9, 0).getTime();
    const fired = loadFiredReminders(s);
    const due = dueReminders([ev], now, fired);
    expect(due).toHaveLength(1);
    expect(due[0].title).toBe('Reminder: Doctor');
    // The shell only adds; the set saves itself.
    for (const r of due) fired.add(r.firedKey);
    // The app reopens: a new Set, read back from the device.
    expect(dueReminders([ev], now + 60000, loadFiredReminders(s))).toHaveLength(0);
    expect(s.getItem(FIRED_REMINDERS_KEY)).toBe('["e1-at-time"]');
  });

  it('PROVEN TO CATCH: the app shell reads the fired reminders from the device and saves them', () => {
    const shell = readFileSync(join(process.cwd(), 'src/poe-financial-mvp-v28.jsx'), 'utf8');
    expect(shell).toMatch(/useState\(loadFiredReminders\)/);
    expect(shell).toMatch(/dueReminders\(data\.events \|\| \[\], Date\.now\(\), firedReminders\)/);
    expect(shell).not.toMatch(/firedRemindersRef = useRef\(new Set\(\)\)/);
  });

  it('the saved list keeps the newest keys only', () => {
    const s = memStore();
    const fired = new Set(Array.from({ length: FIRED_REMINDERS_CAP + 5 }, (_, i) => `k${i}`));
    saveFiredReminders(fired, s);
    const back = loadFiredReminders(s);
    expect(back.size).toBe(FIRED_REMINDERS_CAP);
    expect(back.has('k0')).toBe(false);
    expect(back.has(`k${FIRED_REMINDERS_CAP + 4}`)).toBe(true);
  });

  it('a damaged store reads as empty and never throws', () => {
    const s = memStore();
    s.setItem(FIRED_REMINDERS_KEY, '{not json');
    expect(loadFiredReminders(s).size).toBe(0);
    expect(loadFiredReminders(undefined).size).toBe(0);
  });
});
