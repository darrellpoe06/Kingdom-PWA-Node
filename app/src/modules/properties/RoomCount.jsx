// =============================================================================
// RoomCount — bedrooms and bathrooms, changed by number, on the door's own form
// =============================================================================
// Darrell, 2026-12-20, with a screenshot of the edit form for 1508 Holly Hill:
// "Make sure we can edit the number of rooms and bathrooms etc!!!!!?!!!!!!
// DRs... we had these features already before!!!!! Where are they get them
// back!!!!!"
//
// THEY WERE NEVER REMOVED. They were somewhere he was not looking. Since
// 2026-08-27 a door's size is COUNTED from its rooms (rooms.js unitSize), so a
// 2-bedroom becomes a 3-bedroom by adding a bedroom on the Rooms tab. The form
// a landlord opens to edit a door carried the rent, the address and the
// utilities and not one word about size, so the feature read as gone.
//
// This puts the three counts on that form. A plus adds a room row; a minus
// archives the last one. It is the same table the Rooms tab writes, so the two
// can never disagree, and there is still no bedrooms column to fall out of
// step with the rooms.
//
// IT SAVES AT ONCE, AND SAYS SO. The rest of the form waits for "Save the
// change"; a room is its own row, written the moment the button is pressed.
// Each press reads the door back and shows what the database now holds.
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { COUNTED_ROOMS, countedRooms, addCountedRoom, lastCountedRoom, unitSize } from './rooms.js';
import { loadRooms, addRoom, patchRoom } from './cloud.js';

const LIVE_IO = { loadRooms, addRoom, patchRoom };
const WRITE_TIMEOUT_MS = 15000;

/** A write that never answers is a failure the person is told about. */
function within(promise, ms = WRITE_TIMEOUT_MS) {
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ ok: false, reason: 'timed-out' }), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

const failed = (what, r) => `${what} did not save: ${(r && r.reason) || 'no answer'}${r && r.error ? ` · ${String(r.error).slice(0, 80)}` : ''}`;

export default function RoomCount({ rental, canRemove = false, io = LIVE_IO, confirm = null }) {
  const [state, setState] = useState({ reading: true, rooms: [], error: '' });
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const rentalId = rental && rental.id;

  const read = useCallback(async () => {
    if (!rentalId) {
      setState({ reading: false, rooms: [], error: '' });
      return;
    }
    const r = await within(io.loadRooms(rentalId));
    setState(
      r && r.ok
        ? { reading: false, rooms: r.rooms || [], error: '' }
        : { reading: false, rooms: [], error: failed('The rooms', r).replace('did not save', 'could not be read') }
    );
  }, [rentalId, io]);

  useEffect(() => {
    read();
  }, [read]);

  const change = async (id, step) => {
    if (busy) return;
    setSaid('');
    const spec = COUNTED_ROOMS.find((c) => c.id === id);
    const before = unitSize(state.rooms).label;
    try {
      let r;
      if (step > 0) {
        const row = addCountedRoom(id, { instanceId: rental.instance_id, rentalRef: rentalId }, state.rooms);
        setBusy(true);
        r = await within(io.addRoom(row));
        if (!r || !r.ok) throw new Error(failed(row.name, r));
      } else {
        const room = lastCountedRoom(id, state.rooms);
        if (!room) return;
        const ask = confirm || (typeof window !== 'undefined' ? window.confirm.bind(window) : () => true);
        if (!ask(`"${room.name}" will stop being counted on this door. It is archived, not deleted: any pictures filed to it stay on the property's record.`))
          return;
        setBusy(true);
        r = await within(io.patchRoom(room.id, { archived_at: new Date().toISOString() }));
        if (!r || !r.ok) throw new Error(failed(room.name, r));
      }
      const again = await within(io.loadRooms(rentalId));
      if (!again || !again.ok) throw new Error('Saved, but the door could not be read back. Close and reopen this form to see the count.');
      setState({ reading: false, rooms: again.rooms || [], error: '' });
      const after = unitSize(again.rooms || []).label;
      setSaid(`Saved. ${spec.label}: ${countedRooms(id, again.rooms || []).length}. This door is now ${after}${after === before ? '' : ` (was ${before})`}.`);
    } catch (e) {
      setSaid(String((e && e.message) || e));
    } finally {
      setBusy(false);
    }
  };

  const lbl = 'block text-[0.625rem] uppercase tracking-wider text-[#6B665E] mb-1';
  const step =
    'inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[#E8E4DC] text-[1.125rem] text-[#1A1815] disabled:opacity-40 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#2F5D50]';
  const size = unitSize(state.rooms);
  const others = size.rooms - COUNTED_ROOMS.reduce((n, c) => n + countedRooms(c.id, state.rooms).length, 0);

  return (
    <fieldset className="sm:col-span-2" data-testid="room-count">
      <legend className={lbl}>Bedrooms and bathrooms</legend>
      {state.reading ? (
        <p className="text-[0.8125rem] text-[#6B665E]">Reading this door&rsquo;s rooms.</p>
      ) : state.error ? (
        <p className="text-[0.8125rem] text-[#1A1815]" role="alert" data-testid="room-count-error">
          {state.error}
        </p>
      ) : (
        <>
          <p className="text-[0.875rem] text-[#1A1815] mb-2" data-testid="room-count-size">
            {size.label}
            <span className="text-[#6B665E]"> · counted from this door&rsquo;s rooms</span>
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {COUNTED_ROOMS.map((c) => {
              const n = countedRooms(c.id, state.rooms).length;
              return (
                <div key={c.id} data-testid={`room-count-${c.id}`}>
                  <span className={lbl}>{c.label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={step}
                      disabled={busy || n === 0 || !canRemove}
                      onClick={() => change(c.id, -1)}
                      aria-label={`One fewer: ${c.label}`}
                    >
                      −
                    </button>
                    <span className="min-w-[2ch] text-center text-[1rem] text-[#1A1815]" aria-live="polite" data-testid={`room-count-${c.id}-n`}>
                      {n}
                    </span>
                    <button type="button" className={step} disabled={busy} onClick={() => change(c.id, 1)} aria-label={`One more: ${c.label}`}>
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[0.6875rem] text-[#6B665E] leading-snug mt-2">
            A plus or a minus saves at once and changes the size everywhere this door is shown, its listing included.
            {others > 0 ? ` ${others} other room(s) are on this door too.` : ''} To name a room, or add a kitchen, basement or garage, open the door and use its
            Rooms tab.
          </p>
        </>
      )}
      {said && (
        <p className="text-[0.8125rem] text-[#1A1815] mt-1" role="status" data-testid="room-count-said">
          {said}
        </p>
      )}
    </fieldset>
  );
}
