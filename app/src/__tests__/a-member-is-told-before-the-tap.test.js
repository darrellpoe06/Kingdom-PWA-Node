// Only an owner or an admin deletes a home, and a member is told so before anything disappears (DR-2415).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { askToDeleteHome, NOT_YOURS, NOT_CHECKED } from '../lib/ask-to-delete-home.js';

const home = { id: 'h1', name: 'Test House', remoteUuid: 'u1' };
const run = async (seat, { h = home, yes = true } = {}) => {
  const remove = vi.fn();
  const ask = vi.fn(() => yes);
  const tell = vi.fn();
  const gone = await askToDeleteHome(h, remove, { seat: async () => seat, ask, tell });
  return { gone, remove, ask, tell };
};

describe('a member is told before anything disappears', () => {
  it.each(['member', 'viewer', 'assistant', 'successor'])('a %s is told, never asked, and nothing goes', async (role) => {
    const r = await run({ ok: true, seat: { role } });
    expect(r.tell).toHaveBeenCalledWith(NOT_YOURS);
    expect(r.ask).not.toHaveBeenCalled();
    expect(r.remove).not.toHaveBeenCalled();
  });
  it.each(['owner', 'admin'])('an %s is asked, and it goes', async (role) => {
    const r = await run({ ok: true, seat: { role } });
    expect(r.ask).toHaveBeenCalledOnce();
    expect(r.remove).toHaveBeenCalledWith('h1');
  });
  it('an owner who says no keeps it', async () => {
    expect((await run({ ok: true, seat: { role: 'owner' } }, { yes: false })).remove).not.toHaveBeenCalled();
  });
  it('a check that failed deletes nothing and says so', async () => {
    const r = await run({ ok: false });
    expect(r.tell).toHaveBeenCalledWith(NOT_CHECKED);
    expect(r.remove).not.toHaveBeenCalled();
  });
  it('a home only on this device is theirs to remove', async () => {
    expect((await run({ ok: false }, { h: { id: 'h2', name: 'Mine' } })).remove).toHaveBeenCalledWith('h2');
  });
  it('the Delete button goes through it', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/Rentals.jsx'), 'utf8');
    expect(src).toContain('confirmDeleteProp = (r) => askToDeleteHome(r, deleteRental)');
  });
});
