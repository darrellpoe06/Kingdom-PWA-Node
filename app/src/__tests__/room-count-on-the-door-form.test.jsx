// @vitest-environment jsdom
// =============================================================================
// BEDROOMS AND BATHROOMS ARE CHANGED BY NUMBER, ON THE FORM THE DOOR IS EDITED IN
// =============================================================================
// Darrell, 2026-12-20, with the edit form for 1508 Holly Hill on his screen:
// "Make sure we can edit the number of rooms and bathrooms etc!!!!!?!!!!!!
// DRs... we had these features already before!!!!! Where are they get them
// back!!!!!"
//
// The size was editable the whole time, on the Rooms tab. The form he was
// standing on did not mention it. The failure is a feature that exists and
// cannot be found, so the proof here is the form itself: the counts are on it,
// a plus writes a room, a minus archives one, and what it then shows is what
// the database handed back.
// =============================================================================
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import RoomCount from '../modules/properties/RoomCount.jsx';
import { RoomsTab } from '../modules/properties/DoorTabs.jsx';
import { COUNTED_ROOMS, countedRooms, addCountedRoom, lastCountedRoom, unitSize, editRoom } from '../modules/properties/rooms.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const RENTAL = { id: 'r-1508', instance_id: 'inst-1', display_name: '1508 Holly Hill' };
const room = (id, name, kind, sort_order, extra = {}) => ({
  id,
  name,
  kind,
  sort_order,
  archived_at: null,
  rental_ref: RENTAL.id,
  instance_id: 'inst-1',
  ...extra,
});
const HOUSE = [
  room('k', 'Kitchen', 'kitchen', 10),
  room('b1', 'Bedroom 1', 'bedroom', 20),
  room('b2', 'Bedroom 2', 'bedroom', 30),
  room('ba', 'Bathroom 1', 'bathroom', 40),
];

/** A stand-in for the table: it keeps the rows, so a read after a write is real. */
function fakeTable(start = HOUSE, { failAdd = false } = {}) {
  const t = { rows: start.map((r) => ({ ...r })), added: [], patched: [] };
  t.io = {
    loadRooms: async () => ({ ok: true, rooms: t.rows.map((r) => ({ ...r })) }),
    addRoom: async (row) => {
      if (failAdd) return { ok: false, reason: 'insert-failed', error: 'permission denied for table property_rooms' };
      const saved = { ...row, id: `new-${t.rows.length}` };
      t.rows.push(saved);
      t.added.push(row);
      return { ok: true, room: saved };
    },
    patchRoom: async (id, patch) => {
      t.patched.push({ id, patch });
      t.rows = t.rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
      return { ok: true };
    },
  };
  return t;
}

let container;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
});
async function settle() {
  for (let i = 0; i < 8; i += 1)
    await act(async () => {
      await Promise.resolve();
    });
}
async function mount(table, confirm = () => true, canRemove = true) {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(RoomCount, { rental: RENTAL, canRemove, io: table.io, confirm }));
  });
  await settle();
}
const at = (id) => container.querySelector(`[data-testid="${id}"]`);
const press = async (id, label) => {
  const b = [...at(id).querySelectorAll('button')].find((x) => x.getAttribute('aria-label').startsWith(label));
  await act(async () => {
    b.click();
  });
  await settle();
};

describe('the counts are the room rows, never a second number', () => {
  it('counts bedrooms, full baths and half baths apart', () => {
    const rows = [...HOUSE, room('h', 'Half bath 1', 'bathroom', 50), room('gone', 'Bedroom 3', 'bedroom', 60, { archived_at: '2026-01-01' })];
    expect(COUNTED_ROOMS.map((c) => countedRooms(c.id, rows).length)).toEqual([2, 1, 1]);
    // The same answer the listing reads: a half bath counts as a half.
    expect(unitSize(rows).label).toBe('2 bed / 1.5 bath');
  });

  it('a plus names the next room, and steps over a name already in use', () => {
    const who = { instanceId: 'inst-1', rentalRef: RENTAL.id };
    expect(addCountedRoom('bedroom', who, HOUSE)).toMatchObject({ name: 'Bedroom 3', kind: 'bedroom', rental_ref: RENTAL.id });
    expect(addCountedRoom('half', who, HOUSE)).toMatchObject({ name: 'Half bath 1', kind: 'bathroom' });
    const odd = [room('b', 'Bedroom 2', 'bedroom', 10)];
    expect(addCountedRoom('bedroom', who, odd).name).toBe('Bedroom 3');
    expect(() => addCountedRoom('garage', who, HOUSE)).toThrow(/not a room this form counts/);
  });

  it('a minus takes the last one added, and nothing when there is none', () => {
    expect(lastCountedRoom('bedroom', HOUSE).id).toBe('b2');
    expect(lastCountedRoom('half', HOUSE)).toBeNull();
  });
});

describe('on the form', () => {
  it('shows the size and the three counts as the door has them', async () => {
    await mount(fakeTable());
    expect(at('room-count-size').textContent).toContain('2 bed / 1 bath');
    expect(at('room-count-bedroom-n').textContent).toBe('2');
    expect(at('room-count-bath-n').textContent).toBe('1');
    expect(at('room-count-half-n').textContent).toBe('0');
    expect(container.textContent).toMatch(/1 other room\(s\) are on this door too/);
  });

  it('PROVEN-TO-CATCH: only the owner takes a room away (#3532); a manager can add, never minus', async () => {
    await mount(fakeTable(), () => true, false);
    const minus = [...at('room-count-bedroom').querySelectorAll('button')].find((x) => x.getAttribute('aria-label').startsWith('One fewer'));
    const plus = [...at('room-count-bedroom').querySelectorAll('button')].find((x) => x.getAttribute('aria-label').startsWith('One more'));
    expect(minus.disabled).toBe(true);
    expect(plus.disabled).toBe(false);
  });

  it('a plus on Bedrooms writes one bedroom row and shows what was read back', async () => {
    const t = fakeTable();
    await mount(t);
    await press('room-count-bedroom', 'One more');
    expect(t.added).toHaveLength(1);
    expect(t.added[0]).toMatchObject({ name: 'Bedroom 3', kind: 'bedroom', rental_ref: 'r-1508', instance_id: 'inst-1' });
    expect(at('room-count-bedroom-n').textContent).toBe('3');
    expect(at('room-count-said').textContent).toBe('Saved. Bedrooms: 3. This door is now 3 bed / 1 bath (was 2 bed / 1 bath).');
  });

  it('a plus on Half bathrooms makes the door a 1.5 bath', async () => {
    const t = fakeTable();
    await mount(t);
    await press('room-count-half', 'One more');
    expect(at('room-count-size').textContent).toContain('2 bed / 1.5 bath');
  });

  it('a minus archives the last bedroom, never deletes it, and asks first', async () => {
    const t = fakeTable();
    const asked = [];
    await mount(t, (q) => {
      asked.push(q);
      return true;
    });
    await press('room-count-bedroom', 'One fewer');
    expect(asked[0]).toMatch(/"Bedroom 2" will stop being counted.*archived, not deleted/);
    expect(t.patched).toHaveLength(1);
    expect(t.patched[0].id).toBe('b2');
    expect(t.patched[0].patch.archived_at).toBeTruthy();
    expect(t.rows).toHaveLength(HOUSE.length);
    expect(at('room-count-bedroom-n').textContent).toBe('1');
  });

  it('saying no to the question changes nothing', async () => {
    const t = fakeTable();
    await mount(t, () => false);
    await press('room-count-bedroom', 'One fewer');
    expect(t.patched).toEqual([]);
    expect(at('room-count-bedroom-n').textContent).toBe('2');
  });

  it('PROVEN-TO-CATCH: a write the database refuses is said, and the count does not move', async () => {
    const t = fakeTable(HOUSE, { failAdd: true });
    await mount(t);
    await press('room-count-bedroom', 'One more');
    expect(at('room-count-said').textContent).toMatch(/Bedroom 3 did not save: insert-failed/);
    expect(at('room-count-bedroom-n').textContent).toBe('2');
  });

  it('a door whose rooms cannot be read says so and offers no count to trust', async () => {
    const t = fakeTable();
    t.io.loadRooms = async () => ({ ok: false, reason: 'read-failed' });
    await mount(t);
    expect(at('room-count-error').textContent).toMatch(/could not be read: read-failed/);
    expect(at('room-count-bedroom-n')).toBeNull();
  });

  it('the minus is off at zero, and each control is a 44 px target', async () => {
    await mount(fakeTable());
    const [minus, plus] = at('room-count-half').querySelectorAll('button');
    expect(minus.disabled).toBe(true);
    expect(plus.disabled).toBe(false);
    expect(plus.className).toMatch(/min-w-\[44px\] min-h-\[44px\]/);
  });
});

describe('it is on the form a door is edited in', () => {
  it('EditRental renders it, between the place and what the door is offered as', () => {
    const src = readFileSync(resolve(__dirname, '../modules/properties/DoorTabs.jsx'), 'utf8');
    const form = src.slice(src.indexOf('function EditRental('), src.indexOf('function DoorQR('));
    expect(form).toContain('<RoomCount rental={rental} canRemove={canRemove} />');
    expect(form.indexOf('<RoomCount')).toBeGreaterThan(form.indexOf("set('state')"));
    expect(form.indexOf('<RoomCount')).toBeLessThan(form.indexOf('data-testid="offering-boxes"'));
  });
});

// -----------------------------------------------------------------------------
// THE ROOMS TAB: ONE TAP TO ADD, AND A ROOM CAN BE CHANGED AFTER IT IS THERE
// -----------------------------------------------------------------------------
// Darrell, 2026-12-20, having found the tab: "edit should be able to be easier
// to understand". Then: "Can't edit a room after its there... need that to
// work". The list offered Remove and nothing else.
// -----------------------------------------------------------------------------
const DOOR = { id: RENTAL.id, instance_id: 'inst-1' };
async function mountTab(props = {}) {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(RoomsTab, { door: DOOR, rooms: HOUSE, photos: [], canManage: true, ...props }));
  });
  await settle();
}
const type = async (el, value) => {
  const proto = el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};
const tap = async (el) => {
  await act(async () => {
    el.click();
  });
  await settle();
};
const button = (scope, label) => [...scope.querySelectorAll('button')].find((b) => b.textContent.trim() === label);

describe('editRoom: the change, and only the change', () => {
  it('a new name is the whole patch, trimmed', () => {
    const r = editRoom(HOUSE[1], { name: '  Primary   bedroom ', kind: 'bedroom' }, HOUSE);
    expect(r.patch).toEqual({ name: 'Primary bedroom' });
    expect(r.changed).toBe(true);
    expect(r.statement).toBe('Saved as "Primary bedroom" · bedroom.');
  });

  it('a kitchen turned into a bedroom says the door grew', () => {
    const r = editRoom(HOUSE[0], { name: 'Bedroom 3', kind: 'bedroom' }, HOUSE);
    expect(r.patch).toEqual({ name: 'Bedroom 3', kind: 'bedroom' });
    expect(r.statement).toMatch(/now 3 bed \/ 1 bath \(was 2 bed \/ 1 bath\)/);
  });

  it('refuses a blank name, another live room’s name, a kind off the list, and a removed room', () => {
    expect(() => editRoom(HOUSE[1], { name: '   ' }, HOUSE)).toThrow(/needs a name/);
    expect(() => editRoom(HOUSE[1], { name: 'bedroom 2' }, HOUSE)).toThrow(/already has a room called "bedroom 2"/);
    expect(() => editRoom(HOUSE[1], { kind: 'ballroom' }, HOUSE)).toThrow(/not a room kind/);
    expect(() => editRoom({ ...HOUSE[1], archived_at: '2026-12-01' }, { name: 'X' }, HOUSE)).toThrow(/Put it back/);
  });

  it('its own name in another case is not a clash, and no change is no write', () => {
    expect(editRoom(HOUSE[1], { name: 'BEDROOM 1' }, HOUSE).patch).toEqual({ name: 'BEDROOM 1' });
    const same = editRoom(HOUSE[1], { name: 'Bedroom 1', kind: 'bedroom' }, HOUSE);
    expect(same.changed).toBe(false);
    expect(same.patch).toEqual({});
  });
});

describe('the Rooms tab', () => {
  it('adds a bedroom, a bathroom or a half bath by one tap, already named', async () => {
    const added = [];
    await mountTab({ onAdd: (row) => added.push(row) });
    const quick = at('rooms-quick-add');
    await tap(button(quick, '+ bedroom'));
    await tap(button(quick, '+ half bath'));
    expect(added.map((r) => [r.name, r.kind])).toEqual([
      ['Bedroom 3', 'bedroom'],
      ['Half bath 1', 'bathroom'],
    ]);
    expect(added[0].rental_ref).toBe(RENTAL.id);
  });

  it('a reader gets neither the adds nor an Edit', async () => {
    await mountTab({ canManage: false });
    expect(at('rooms-quick-add')).toBeNull();
    expect(at('room-edit-open-b1')).toBeNull();
  });

  it('Edit opens the room’s own name and kind, and Save writes only what changed', async () => {
    const patched = [];
    await mountTab({
      onPatch: async (id, patch) => {
        patched.push({ id, patch });
        return { ok: true };
      },
    });
    await tap(at('room-edit-open-b1'));
    expect(at('room-edit-name').value).toBe('Bedroom 1');
    expect(at('room-edit-kind').value).toBe('bedroom');
    await type(at('room-edit-name'), 'Primary bedroom');
    await tap(button(at('room-edit-b1'), 'Save'));
    expect(patched).toEqual([{ id: 'b1', patch: { name: 'Primary bedroom' } }]);
    expect(at('room-edit-b1')).toBeNull();
    expect(at('room-edit-said').textContent).toBe('Saved as "Primary bedroom" · bedroom.');
  });

  it('changing the kind to a bedroom says what the door became', async () => {
    const patched = [];
    await mountTab({
      onPatch: async (id, patch) => {
        patched.push({ id, patch });
        return { ok: true };
      },
    });
    await tap(at('room-edit-open-k'));
    await type(at('room-edit-kind'), 'bedroom');
    await tap(button(at('room-edit-k'), 'Save'));
    expect(patched).toEqual([{ id: 'k', patch: { kind: 'bedroom' } }]);
    expect(at('room-edit-said').textContent).toMatch(/now 3 bed \/ 1 bath/);
  });

  it('a name another room holds is refused on the row, and nothing is written', async () => {
    const patched = [];
    await mountTab({
      onPatch: async (id, patch) => {
        patched.push({ id, patch });
        return { ok: true };
      },
    });
    await tap(at('room-edit-open-b1'));
    await type(at('room-edit-name'), 'Bedroom 2');
    await tap(button(at('room-edit-b1'), 'Save'));
    expect(patched).toEqual([]);
    expect(at('room-edit-error').textContent).toMatch(/already has a room called "Bedroom 2"/);
    expect(at('room-edit-b1')).not.toBeNull();
  });

  it('a write the database refuses is said, never shown as saved', async () => {
    await mountTab({ onPatch: async () => ({ ok: false, reason: 'update-failed', error: 'permission denied for table property_rooms' }) });
    await tap(at('room-edit-open-b1'));
    await type(at('room-edit-name'), 'Primary bedroom');
    await tap(button(at('room-edit-b1'), 'Save'));
    expect(at('room-edit-error').textContent).toMatch(/was not saved: permission denied/);
    expect(at('room-edit-said')).toBeNull();
    expect(at('room-edit-b1')).not.toBeNull();
  });

  it('Cancel closes the row and writes nothing', async () => {
    const patched = [];
    await mountTab({
      onPatch: async (id, patch) => {
        patched.push({ id, patch });
        return { ok: true };
      },
    });
    await tap(at('room-edit-open-b1'));
    await type(at('room-edit-name'), 'Nope');
    await tap(button(at('room-edit-b1'), 'Cancel'));
    expect(patched).toEqual([]);
    expect(at('room-edit-b1')).toBeNull();
  });
});
