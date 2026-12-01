// =============================================================================
// WHY A DEVICE WAS SIGNED OUT (DR-1779)
// =============================================================================
// Darrell 2026-12-01, signed out on his phone: "Why am I not signed in?"
// Nothing could answer. These pin the answer: the device keeps why, and
// Sign out ends only the device it was pressed on.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  causeOf,
  recordSignOut,
  readSignOutRecord,
  lastSignOut,
  describeSignOut,
  SIGN_OUT_CAUSES,
  SIGN_OUT_RECORD_KEY,
  SIGN_OUT_RECORD_MAX,
} from '../lib/sign-out-record.js';
import { resolveAuthSession } from '../lib/auth-session-guard.js';
import { unaskedSignOut, SIGN_OUT_SHOWN_FOR_MS } from '../components/AuthModal.jsx';

const memStore = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};

describe('the cause is named from what the renewal saw', () => {
  it('pressed, refused, unreachable', () => {
    expect(causeOf({ deliberate: true })).toBe(SIGN_OUT_CAUSES.mine);
    expect(causeOf({ threw: true })).toBe(SIGN_OUT_CAUSES.unreachable);
    expect(causeOf({ error: { status: 400, code: 'refresh_token_not_found' } })).toBe(SIGN_OUT_CAUSES.refused);
    expect(causeOf({ error: { status: 403, code: 'session_not_found' } })).toBe(SIGN_OUT_CAUSES.refused);
    expect(causeOf({ error: { status: 503 } })).toBe(SIGN_OUT_CAUSES.unreachable);
    expect(causeOf({ error: { name: 'AuthRetryableFetchError', status: 0 } })).toBe(SIGN_OUT_CAUSES.unreachable);
    expect(causeOf({ error: null })).toBe(SIGN_OUT_CAUSES.refused);
  });
  it('the guard hands the cause, status and code through, never the message', async () => {
    const auth = {
      refreshSession: async () => ({ data: { session: null }, error: { status: 400, code: 'refresh_token_not_found', message: 'secret words' } }),
    };
    const out = await resolveAuthSession('SIGNED_OUT', null, auth);
    expect(out).toEqual({ session: null, recovered: false, cause: 'renewal-refused', status: 400, code: 'refresh_token_not_found' });
    const off = await resolveAuthSession('SIGNED_OUT', null, {
      refreshSession: async () => {
        throw new Error('offline');
      },
    });
    expect(off.cause).toBe('server-unreachable');
    expect((await resolveAuthSession('SIGNED_OUT', null, auth, { deliberate: true })).cause).toBe('you-signed-out');
  });
});

describe('the record on this device', () => {
  it('keeps the cause, status and a code-shaped code, newest first, capped', () => {
    const s = memStore();
    recordSignOut({ cause: 'renewal-refused', status: 400, code: 'refresh_token_not_found' }, { store: s, now: 1000 });
    recordSignOut({ cause: 'server-unreachable', code: 'Has Spaces <b>' }, { store: s, now: 50000 });
    const rows = readSignOutRecord(s);
    expect(rows[0]).toEqual({ at: 50000, cause: 'server-unreachable' });
    expect(rows[1]).toEqual({ at: 1000, cause: 'renewal-refused', status: 400, code: 'refresh_token_not_found' });
    for (let i = 0; i < 30; i += 1) recordSignOut({ cause: 'you-signed-out' }, { store: s, now: 100000 + i * 20000 });
    expect(readSignOutRecord(s)).toHaveLength(SIGN_OUT_RECORD_MAX);
  });
  it('one event is one row however many subscribers resolve it', () => {
    const s = memStore();
    expect(recordSignOut({ cause: 'renewal-refused' }, { store: s, now: 1000 })).toBeTruthy();
    expect(recordSignOut({ cause: 'renewal-refused' }, { store: s, now: 1500 })).toBeNull();
    expect(readSignOutRecord(s)).toHaveLength(1);
  });
  it('an unknown cause is not written; a broken store reads empty and never throws', () => {
    const s = memStore();
    expect(recordSignOut({ cause: 'made-up' }, { store: s })).toBeNull();
    s.setItem(SIGN_OUT_RECORD_KEY, '{not json');
    expect(readSignOutRecord(s)).toEqual([]);
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(lastSignOut(blocked)).toBeNull();
    expect(() => recordSignOut({ cause: 'renewal-refused' }, { store: blocked })).not.toThrow();
  });
  it('says it in one plain sentence', () => {
    expect(describeSignOut({ at: 0, cause: 'renewal-refused', code: 'refresh_token_not_found' })).toMatch(/would not renew .*\(refresh token not found\)\.$/);
    expect(describeSignOut({ at: 0, cause: 'server-unreachable' })).toMatch(/could not be reached/);
  });
  it('the sign-in sheet shows only a recent sign-out this device did not ask for', () => {
    const now = 10 * SIGN_OUT_SHOWN_FOR_MS;
    expect(unaskedSignOut({ at: now - 1000, cause: 'renewal-refused' }, now)).toBeTruthy();
    expect(unaskedSignOut({ at: now - 1000, cause: 'you-signed-out' }, now)).toBeNull();
    expect(unaskedSignOut({ at: now - SIGN_OUT_SHOWN_FOR_MS - 1, cause: 'renewal-refused' }, now)).toBeNull();
  });
});

describe('Sign out ends this device only', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../lib/supabase.js'), 'utf8');
  it('signOut() passes scope local; the vendor default (global) ends every device', () => {
    expect(src).toMatch(/export const SIGN_OUT_SCOPE = 'local';/);
    expect(src).toMatch(/supabase\.auth\.signOut\(\{ scope: SIGN_OUT_SCOPE \}\)/);
    expect(src).not.toMatch(/await supabase\.auth\.signOut\(\);/);
  });
  it('every SIGNED_OUT the guard resolves is recorded', () => {
    expect(src).toMatch(/recordSignOut\(\{ cause: out\.cause, status: out\.status, code: out\.code \}\)/);
  });
});
