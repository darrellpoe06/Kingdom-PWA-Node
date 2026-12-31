// =============================================================================
// RoomsTab — a door's rooms: counted, added, changed, removed, put back
// =============================================================================
// Moved out of DoorTabs.jsx whole (DR-2114), when a room became editable after
// it is there and the file it lived in passed its line ceiling. DoorTabs.jsx
// still exports it, so nothing that mounts it had to change.
// =============================================================================
import React, { useMemo, useState } from 'react';
import {
  liveRooms,
  archivedRooms,
  buildRoom,
  seedRooms,
  archiveRoom,
  restoreRoom,
  roomBoard,
  unitSize,
  sizeChange,
  ROOM_KINDS,
  STARTER_SETS,
  COUNTED_ROOMS,
  addCountedRoom,
  editRoom,
} from './rooms.js';
import { Btn, Card, Empty } from './tab-kit.jsx';

/**
 * Rooms. Adding one is a row, not a deploy — and the bed/bath figure in the
 * header is COUNTED from the list below it, so the two cannot disagree.
 */
export default function RoomsTab({ door, rooms = [], photos = [], canManage = false, canRemove = false, onAdd, onPatch, busy = false }) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState('');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
  const [editError, setEditError] = useState('');
  const [said, setSaid] = useState('');

  const board = useMemo(() => roomBoard(rooms, photos), [rooms, photos]);
  const size = useMemo(() => unitSize(rooms), [rooms]);
  const live = useMemo(() => liveRooms(rooms), [rooms]);
  const archived = useMemo(() => archivedRooms(rooms), [rooms]);

  const preview = useMemo(() => {
    if (!name.trim()) return null;
    try {
      const next = buildRoom({ instanceId: door?.instance_id, rentalRef: door?.id, name, kind: kind || undefined }, rooms);
      return sizeChange(rooms, [...rooms, { ...next, id: '__preview__' }]);
    } catch {
      return null;
    }
  }, [name, kind, rooms, door]);

  const add = () => {
    setError('');
    try {
      const row = buildRoom({ instanceId: door?.instance_id, rentalRef: door?.id, name, kind: kind || undefined }, rooms);
      onAdd?.(row);
      setName('');
      setKind('');
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = (room) => {
    setError('');
    try {
      const r = archiveRoom(room, { photos });
      if (typeof window !== 'undefined' && !window.confirm(r.statement)) return;
      onPatch?.(room.id, r.patch);
    } catch (e) {
      setError(e.message);
    }
  };

  // CHANGE A ROOM THAT IS ALREADY THERE (DR-2114). Darrell, 2026-12-20:
  // "Can't edit a room after its there... need that to work". One row opens
  // at a time, with the same name and kind boxes a new room is added with.
  const startEdit = (room) => {
    setEditError('');
    setSaid('');
    setDraft({ id: room.id, name: room.name, kind: room.kind });
  };
  const saveEdit = async (room) => {
    setEditError('');
    try {
      const r = editRoom(room, { name: draft.name, kind: draft.kind }, rooms);
      if (r.changed) {
        // A write that never answers must not leave the row open and silent.
        let timer;
        const late = new Promise((_, no) => {
          timer = setTimeout(() => no(new Error('That change did not save in 15 seconds. Nothing was changed on screen; try again.')), 15000);
        });
        let res;
        try {
          res = await Promise.race([onPatch?.(room.id, r.patch), late]);
        } finally {
          clearTimeout(timer);
        }
        // The write layer answers { ok: false } instead of throwing. A refusal
        // read as a save would show the old name under a line that says "Saved".
        if (res && res.ok === false) throw new Error(`That change was not saved: ${res.error || res.reason || 'the database refused it'}.`);
      }
      setSaid(r.statement);
      setDraft(null);
    } catch (e) {
      setEditError(e?.message || 'That change did not save.');
    }
  };

  const restore = (room) => {
    setError('');
    try {
      onPatch?.(room.id, restoreRoom(room, rooms));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <Card title="This unit" right={<span className="text-[0.6875rem] text-[#6B665E]">counted from the rooms</span>}>
        <p className="text-[0.9375rem] text-[#1A1815]">{size.label}</p>
        <p className="text-[0.8125rem] text-[#6B665E] leading-relaxed mt-1">
          {live.length === 0
            ? 'No rooms recorded yet. Add them below, or start from a template — nothing here needs a code change.'
            : `${board.statement} Add a bedroom and this door becomes a ${size.bedrooms + 1}-bedroom everywhere it is shown, including its listing.`}
        </p>
        {canManage && live.length === 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {Object.keys(STARTER_SETS).map((t) => (
              <Btn
                key={t}
                onClick={() => seedRooms({ instanceId: door?.instance_id, rentalRef: door?.id, propertyType: t }, rooms).forEach((r) => onAdd?.(r))}
                disabled={busy}
              >
                Start from {t}
              </Btn>
            ))}
          </div>
        )}
        {/* ONE TAP FOR THE THREE THAT CHANGE THE SIZE (DR-2114). Darrell,
            2026-12-20, on this tab: "edit should be able to be easier to
            understand". No name to think of and no kind to pick. */}
        {canManage && (
          <div className="flex flex-wrap gap-2 mt-3" data-testid="rooms-quick-add">
            {COUNTED_ROOMS.map((c) => (
              <Btn
                key={c.id}
                disabled={busy}
                onClick={() => {
                  setError('');
                  try {
                    onAdd?.(addCountedRoom(c.id, { instanceId: door?.instance_id, rentalRef: door?.id }, rooms));
                  } catch (e) {
                    setError(e.message);
                  }
                }}
              >
                + {c.base.toLowerCase()}
              </Btn>
            ))}
          </div>
        )}
      </Card>

      {canManage && (
        <Card title="Add a room">
          <div className="flex flex-wrap gap-2 items-end">
            <label className="flex-1 min-w-[10rem]">
              <span className="block text-[0.625rem] uppercase tracking-wider text-[#6B665E] mb-1">Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bedroom 3"
                className="w-full border border-[#E8E4DC] px-2 py-2 text-[0.875rem] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
              />
            </label>
            <label className="min-w-[8rem]">
              <span className="block text-[0.625rem] uppercase tracking-wider text-[#6B665E] mb-1">Kind</span>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="w-full border border-[#E8E4DC] px-2 py-2 text-[0.875rem] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
              >
                <option value="">From the name</option>
                {ROOM_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <Btn tone="primary" onClick={add} disabled={busy || !name.trim()}>
              Add
            </Btn>
          </div>
          {preview?.changed && <p className="text-[0.8125rem] text-[#1A1815] leading-relaxed mt-2">{preview.statement}</p>}
          {error && <p className="text-[0.8125rem] text-[#8C2F2F] leading-relaxed mt-2">{error}</p>}
        </Card>
      )}

      <Card title="Rooms">
        {board.rooms.length === 0 ? (
          <Empty>No rooms yet.</Empty>
        ) : (
          <ul className="space-y-2">
            {board.rooms.map(({ room, count }) =>
              draft?.id === room.id ? (
                <li key={room.id} data-testid={`room-edit-${room.id}`} className="border-b border-[#E8E4DC] pb-2 last:border-0">
                  <div className="flex flex-wrap gap-2 items-end">
                    <label className="flex-1 min-w-[10rem]">
                      <span className="block text-[0.625rem] uppercase tracking-wider text-[#6B665E] mb-1">Name</span>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        data-testid="room-edit-name"
                        className="w-full border border-[#E8E4DC] px-2 py-2 text-[0.875rem] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
                      />
                    </label>
                    <label className="min-w-[8rem]">
                      <span className="block text-[0.625rem] uppercase tracking-wider text-[#6B665E] mb-1">Kind</span>
                      <select
                        value={draft.kind}
                        onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
                        data-testid="room-edit-kind"
                        className="w-full border border-[#E8E4DC] px-2 py-2 text-[0.875rem] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
                      >
                        {ROOM_KINDS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Btn tone="primary" onClick={() => saveEdit(room)} disabled={busy || !draft.name.trim()}>
                      Save
                    </Btn>
                    <Btn
                      onClick={() => {
                        setDraft(null);
                        setEditError('');
                      }}
                      disabled={busy}
                    >
                      Cancel
                    </Btn>
                  </div>
                  {editError && (
                    <p role="alert" data-testid="room-edit-error" className="text-[0.8125rem] text-[#8C2F2F] leading-relaxed mt-2">
                      {editError}
                    </p>
                  )}
                </li>
              ) : (
                <li key={room.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8E4DC] pb-2 last:border-0">
                  <span className="text-[0.875rem] text-[#1A1815]">
                    {room.name}
                    <span className="text-[0.6875rem] text-[#6B665E]"> · {room.kind}</span>
                  </span>
                  <span className="text-[0.6875rem] text-[#6B665E]">{count === 0 ? 'no photos' : `${count} photo${count === 1 ? '' : 's'}`}</span>
                  {canManage && (
                    <span className="flex flex-wrap gap-2">
                      <Btn onClick={() => startEdit(room)} disabled={busy} data-testid={`room-edit-open-${room.id}`}>
                        Edit
                      </Btn>
                      {canRemove && (
                        <Btn onClick={() => remove(room)} disabled={busy}>
                          Remove
                        </Btn>
                      )}
                    </span>
                  )}
                </li>
              )
            )}
          </ul>
        )}
        {said && (
          <p role="status" data-testid="room-edit-said" className="text-[0.8125rem] text-[#1A1815] leading-relaxed mt-2">
            {said}
          </p>
        )}
      </Card>

      {board.unfiled.length > 0 && (
        <Card title="Not yet in a room">
          <p className="text-[0.8125rem] text-[#6B665E] leading-relaxed">
            {board.unfiled.length} picture{board.unfiled.length === 1 ? '' : 's'} at this door {board.unfiled.length === 1 ? 'is' : 'are'} not filed to a room.
            Shown here so the pile stays somebody&rsquo;s job.
          </p>
        </Card>
      )}

      {archived.length > 0 && (
        <Card title="Removed rooms">
          <p className="text-[0.8125rem] text-[#6B665E] leading-relaxed mb-2">
            These are no longer offered when filing a picture. Their history stays on the record.
          </p>
          <ul className="space-y-2">
            {archived.map((room) => (
              <li key={room.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[0.875rem] text-[#6B665E]">{room.name}</span>
                {canManage && (
                  <Btn onClick={() => restore(room)} disabled={busy}>
                    Put back
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
