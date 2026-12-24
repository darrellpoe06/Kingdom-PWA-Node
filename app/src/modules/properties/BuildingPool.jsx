// THE BUILDING'S PICTURES (DR-1290). Darrell, 2026-10-29, on a door at 805:
// "Need to be able to show images of the entry on all doors in 805!!!!! All
// pictures for any apartment should be available from the same images
// pool... we can add which apt... however we should be able to use anything
// it's the same building!!!!!"
//
// One pool for the building, every picture saying which apartment holds it.
// "Use on this door" places it here (one door_photo_order row, nothing
// copied); "Stop using" takes it off. A listing picture placed here shows on
// this door's open listing while this door is advertised and empty, even when
// the apartment that holds it is let -- which is why the card asks for the
// shared spaces. A record (move-in, inspection, work) placed here shows in
// this gallery only, never to a stranger (0314).
//
// Darrell, 2026-12-24, on this card holding 586: "Show more shows over 500
// images at 24 new ones each time" (DR-2304). Twenty-four taps to reach the
// last one. Now small pictures, 48 at a time, any page in one choice, a word to
// find by, and a tap opens one large where it was tapped. Nothing scrolls.
import React, { Fragment, useMemo, useState } from 'react';
import SharpPicture from './SharpPicture.jsx';
import { homeName } from './homes.js';
import { PicturePager, PAGE, PLAIN, MAIN, FIELD, FOCUS } from './NasShelf.jsx';

const doorName = (d) => homeName(d, 'another door');
const kindSaid = (p) => String(p.kind || '').replace(/-/g, ' ');

export default function BuildingPool({
  photos = [],
  doors = [],
  placed = {},
  unread = false,
  loadImage,
  loadThumb,
  onPlace,
  onUnplace,
  nextPosition = 10,
  frontPosition = null,
  // Everything else a picture can do (DR-2311): (photo) => the shared choices.
  choices = null,
}) {
  const [which, setWhich] = useState('all');
  const [word, setWord] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null); // {under, index}
  const [busy, setBusy] = useState(null);
  const [said, setSaid] = useState('');
  const byDoor = useMemo(() => Object.fromEntries((doors || []).map((d) => [d.id, d])), [doors]);
  const counts = useMemo(() => {
    const c = {};
    for (const p of photos || []) c[p.rental_ref] = (c[p.rental_ref] || 0) + 1;
    return c;
  }, [photos]);
  const list = useMemo(() => {
    const w = word.trim().toLowerCase();
    return (photos || []).filter((p) => (which === 'all' || p.rental_ref === which) && (!w || `${p.caption || ''} ${kindSaid(p)}`.toLowerCase().includes(w)));
  }, [photos, which, word]);
  const inUse = Object.keys(placed || {}).length;
  const isUsed = (p) => Object.prototype.hasOwnProperty.call(placed || {}, p.id);
  const turn = (n) => {
    setPage(n);
    setOpen(null);
  };
  const onPage = list.slice(page * PAGE, (page + 1) * PAGE);
  const move = async (p, use, front = false) => {
    if (busy) return;
    setBusy(p.id);
    setSaid('');
    const r = use ? await onPlace?.(p.id, front ? frontPosition : nextPosition) : await onUnplace?.(p.id);
    setBusy(null);
    const name = p.caption || kindSaid(p);
    if (r && r.ok === false) setSaid(`Not saved: ${r.reason || 'the database refused it'}.`);
    else if (front) setSaid('This is the front picture of this home now.');
    else setSaid(use ? `${name} is on this door now.` : `${name} is off this door; it stays on ${doorName(byDoor[p.rental_ref])}.`);
  };
  const shown = open ? onPage[open.index] : null;
  const large = shown && (
    <li className="col-span-full border-2 border-[#2F5D50] bg-white p-2" data-testid="building-pool-big">
      <div className="flex items-center justify-between gap-2 mb-2">
        <button type="button" className={PLAIN} disabled={open.index === 0} onClick={() => setOpen({ ...open, index: open.index - 1 })}>
          Previous
        </button>
        <span className="text-[0.75rem] text-[#5A5751] text-center">{`${page * PAGE + open.index + 1} of ${list.length}`}</span>
        <button type="button" className={PLAIN} disabled={open.index >= onPage.length - 1} onClick={() => setOpen({ ...open, index: open.index + 1 })}>
          Next
        </button>
      </div>
      {/* One height for every picture, so Previous and Next never move the page. */}
      <div className="h-[60vh] max-h-[30rem] bg-white flex items-center justify-center overflow-hidden">
        <SharpPicture
          key={shown.id}
          photo={shown}
          loadImage={loadImage}
          loadThumb={loadThumb}
          alt={shown.caption || kindSaid(shown)}
          className="w-full h-full object-contain"
        />
      </div>
      <p className="text-[0.8125rem] text-[#1A1815] mt-1 break-words">{shown.caption || 'No caption'}</p>
      <p className="text-[0.75rem] text-[#5A5751] break-words">
        {`${kindSaid(shown)} · from ${doorName(byDoor[shown.rental_ref])}`}
        {shown.kind !== 'listing' ? ' · a record: this gallery only, never the listing' : ''}
      </p>
      <div className="grid gap-2 mt-2 sm:grid-cols-2">
        {frontPosition !== null && shown.kind === 'listing' && (
          <button type="button" className={MAIN} disabled={!!busy || !onPlace} onClick={() => move(shown, true, true)}>
            Make this the front picture
          </button>
        )}
        {isUsed(shown) ? (
          <button
            type="button"
            className={PLAIN}
            disabled={!!busy}
            aria-label={`Stop using ${shown.caption || kindSaid(shown)} on this door`}
            onClick={() => move(shown, false)}
          >
            {busy === shown.id ? 'Saving…' : 'Stop using here'}
          </button>
        ) : (
          <button
            type="button"
            className={PLAIN}
            disabled={!!busy || !onPlace}
            aria-label={`Use ${shown.caption || kindSaid(shown)} on this door`}
            onClick={() => move(shown, true)}
          >
            {busy === shown.id ? 'Saving…' : 'Use on this door'}
          </button>
        )}
        <button type="button" className={PLAIN} onClick={() => setOpen(null)}>
          Close
        </button>
      </div>
      {choices && choices(shown)}
    </li>
  );
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">{`The rest of the building (${photos.length})`}</h3>
      {unread ? (
        <p className="text-sm text-[#8C2F2F]" data-testid="building-pool-unreadable">
          The rest of this building could not be read just now &mdash; this is not the same as there being none. Pull down to try again.
        </p>
      ) : (
        <div data-testid="building-pool" data-in-use={inUse}>
          <p className="text-[0.8125rem] text-[#5A5751] mb-2" data-testid="building-pool-note">
            Pictures already on the other apartments here. Tap one to see it large, then use it on this door; nothing is copied.{' '}
            <strong>Choose the shared spaces</strong> (the entry, the halls, the laundry, the outside): a listing picture used here shows while this door is
            advertised, even if the apartment it came from is lived in.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[0.75rem] text-[#5A5751] min-w-0">
              Which apartment
              <select
                className={FIELD}
                value={which}
                data-testid="building-pool-door"
                onChange={(e) => {
                  setWhich(e.target.value);
                  turn(0);
                }}
              >
                <option value="all">{`Every apartment (${photos.length})`}</option>
                {(doors || [])
                  .filter((d) => counts[d.id])
                  .map((d) => (
                    <option key={d.id} value={d.id}>{`${doorName(d)} (${counts[d.id]})`}</option>
                  ))}
              </select>
            </label>
            <label className="text-[0.75rem] text-[#5A5751] min-w-0">
              A word in the caption
              <input
                type="search"
                className={FIELD}
                value={word}
                placeholder="front, entry"
                data-testid="building-pool-word"
                onChange={(e) => {
                  setWord(e.target.value);
                  turn(0);
                }}
              />
            </label>
          </div>
          <p className="text-[0.75rem] text-[#5A5751] mt-1" data-testid="building-pool-in-use">{`${inUse} in use on this door`}</p>
          {list.length === 0 && <p className="text-sm text-[#5A5751]">No picture here has that word in its caption.</p>}
          <PicturePager id="pool-top" page={page} total={list.length} onPage={turn} />
          <ul className="grid grid-cols-3 sm:grid-cols-6 gap-1 grid-flow-row-dense" style={{ overflowAnchor: 'none' }}>
            {onPage.map((p, i) => (
              <Fragment key={p.id}>
                <li
                  className={`relative min-w-0 border ${open?.index === i ? 'border-2 border-[#2F5D50]' : 'border-[#E8E4DC]'}`}
                  data-testid={`building-pool-${p.id}`}
                  data-used={isUsed(p) ? 'true' : 'false'}
                >
                  <button
                    type="button"
                    className={`block w-full text-left ${FOCUS}`}
                    aria-label={`See ${p.caption || kindSaid(p)} large`}
                    aria-expanded={open?.index === i}
                    onClick={() => {
                      setSaid('');
                      setOpen(open?.under === i && open.index === i ? null : { under: i, index: i });
                    }}
                  >
                    <SharpPicture photo={p} loadImage={loadImage} loadThumb={loadThumb} alt="" className="aspect-square w-full object-cover" />
                    <span
                      className="block text-[0.6875rem] text-[#5A5751] p-1 leading-snug break-words"
                      data-testid={`building-pool-from-${p.id}`}
                    >{`${p.caption ? `${p.caption} · ` : ''}from ${doorName(byDoor[p.rental_ref])}`}</span>
                  </button>
                  {isUsed(p) && <span className="absolute top-0 left-0 bg-[#2F5D50] text-white text-[0.625rem] px-1.5 py-0.5">In use here</span>}
                </li>
                {open?.under === i && large}
              </Fragment>
            ))}
          </ul>
          <PicturePager id="pool-bottom" page={page} total={list.length} onPage={turn} />
          {said && (
            <p className="text-sm mt-2 text-[#1A1815]" aria-live="polite" data-testid="building-pool-said">
              {said}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
