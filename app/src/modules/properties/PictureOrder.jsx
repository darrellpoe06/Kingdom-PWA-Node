// Putting pictures in the order you want, fast (DR-2308).
//
// Darrell, 2026-12-24: "Why does it take so long to move a listing picture in
// the order you want? Can we just drag and move these? Is there an easier way
// than just a left or right arrow?... keep that, and also add others."
//
// What was slow: every tap waited for a write AND a reload of the whole page,
// and a gallery never numbered before wrote and reloaded once PER PICTURE. Now
// the picture moves the moment it is asked to, and the whole order is saved
// once, after the last move (arrange_photos, 0374).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SharpPicture from './SharpPicture.jsx';
import { PHOTO_STEP } from './photo-order.js';
import { PLAIN, MAIN, FOCUS } from './NasShelf.jsx';

/** `ids` with `id` moved to place `to` (0 is first). */
export function moveTo(ids, id, to) {
  const from = ids.indexOf(id);
  if (from < 0) return ids;
  const next = ids.filter((x) => x !== id);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, id);
  return next;
}

/**
 * Where a saved run of positions begins. The listing leads the home, so it goes
 * before anything else that was placed; a set of records goes after, so putting
 * move-out pictures in order can never change the home's cover.
 */
export function startOf(ids, all, leads) {
  const inSet = new Set(ids);
  const others = all
    .filter((p) => !inSet.has(p.id) && p.sort_order !== null && p.sort_order !== undefined && p.sort_order !== '')
    .map((p) => Number(p.sort_order))
    .filter(Number.isFinite);
  if (!others.length) return PHOTO_STEP;
  return leads ? Math.min(PHOTO_STEP, Math.min(...others) - ids.length * PHOTO_STEP) : Math.max(0, ...others) + PHOTO_STEP;
}

/**
 * The order on screen, ahead of the save. `save(ids)` writes it and resolves to
 * {ok} once the page has the new rows. Moves made while a save is out are saved
 * by the next one; a refused save puts the pictures back and says why.
 */
export function useFastOrder(shown, save, { waitMs = 900 } = {}) {
  const [ids, setIds] = useState(null);
  const [said, setSaid] = useState('');
  const latest = useRef(null);
  const timer = useRef(null);
  const out = useRef(false);
  const saveRef = useRef(save);
  saveRef.current = save;
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    timer.current = null;
    const mine = latest.current;
    if (!mine || out.current) return;
    out.current = true;
    setSaid('Saving the order…');
    let r;
    try {
      r = await saveRef.current(mine);
    } catch (e) {
      r = { ok: false, reason: e?.message };
    }
    out.current = false;
    if (r?.ok === false) {
      latest.current = null;
      setIds(null);
      setSaid(`The order was not saved: ${r.reason || 'the database refused it'}. The pictures are back where they were.`);
      return;
    }
    if (latest.current !== mine) {
      flush();
      return;
    }
    latest.current = null;
    setIds(null);
    setSaid('Order saved.');
  }, []);
  const put = useCallback(
    (next, now = false) => {
      latest.current = next;
      setIds(next);
      setSaid('');
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, now ? 0 : waitMs);
    },
    [flush, waitMs]
  );
  // Leaving the page saves what was moved rather than losing it.
  useEffect(
    () => () => {
      if (timer.current) flush();
    },
    [flush]
  );
  const list = useMemo(() => {
    if (!ids) return shown;
    const at = new Map(ids.map((id, i) => [id, i]));
    return [...shown].sort((a, b) => (at.has(a.id) ? at.get(a.id) : 1e9) - (at.has(b.id) ? at.get(b.id) : 1e9));
  }, [shown, ids]);
  return { list, put, said };
}

const HOLD_MS = 220; // a press this long picks a picture up; a quicker slide scrolls

/** Every picture small, on one screen: press, hold and drag, or tap 1, 2, 3. */
export default function PictureOrder({ photos, loadImage, loadThumb, onDone, onCancel }) {
  const [ids, setIds] = useState(() => photos.map((p) => p.id));
  const [taps, setTaps] = useState([]);
  const [held, setHeld] = useState(null);
  const grid = useRef(null);
  const press = useRef(null);
  const heldRef = useRef(null);
  const dragged = useRef(false);
  const byId = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  const settled = (list, first) => [...first, ...list.filter((id) => !first.includes(id))];

  const pickUp = (id) => {
    setIds((list) => settled(list, taps));
    setTaps([]);
    heldRef.current = id;
    dragged.current = true;
    setHeld(id);
  };
  const letGo = () => {
    clearTimeout(press.current?.timer);
    press.current = null;
    heldRef.current = null;
    setHeld(null);
  };
  const down = (id) => (e) => {
    if (e.button) return;
    dragged.current = false;
    const touch = e.pointerType !== 'mouse';
    press.current = { id, x: e.clientX, y: e.clientY, touch, timer: touch ? setTimeout(() => pickUp(id), HOLD_MS) : null };
  };
  const move = (e) => {
    const p = press.current;
    if (!p) return;
    if (!heldRef.current) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) return;
      if (p.touch) {
        clearTimeout(p.timer);
        press.current = null;
        return;
      } // a scroll, not a drag
      pickUp(p.id);
    }
    const over = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('[data-order-id]')?.dataset.orderId;
    if (over && over !== heldRef.current) setIds((list) => moveTo(list, heldRef.current, list.indexOf(over)));
  };
  // While a picture is held the page must not scroll under it. React's own touch
  // listener cannot refuse a scroll, so this one is added by hand.
  useEffect(() => {
    const el = grid.current;
    if (!el) return undefined;
    const still = (e) => {
      if (heldRef.current) e.preventDefault();
    };
    el.addEventListener('touchmove', still, { passive: false });
    return () => el.removeEventListener('touchmove', still);
  }, []);
  const tap = (id) => () => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setTaps((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  };

  return (
    <div data-testid="picture-order">
      <p className="text-[0.8125rem] text-[#1A1815] mb-2">
        <strong>Press and hold a picture, then drag it.</strong> Or tap them in the order you want: 1, 2, 3. The ones you do not tap follow after.
      </p>
      <div className="flex flex-wrap gap-2 mb-2">
        <button type="button" className={MAIN} data-testid="picture-order-save" onClick={() => onDone(settled(ids, taps))}>
          Save this order
        </button>
        {taps.length > 0 && (
          <button type="button" className={PLAIN} onClick={() => setTaps([])}>
            Clear the numbers
          </button>
        )}
        <button type="button" className={PLAIN} onClick={onCancel}>
          Cancel
        </button>
      </div>
      <ul
        ref={grid}
        className="grid grid-cols-4 sm:grid-cols-8 gap-1 select-none"
        style={{ overflowAnchor: 'none', WebkitTouchCallout: 'none' }}
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      >
        {ids.map((id, i) => {
          const p = byId.get(id);
          const n = taps.indexOf(id);
          return (
            <li
              key={id}
              data-order-id={id}
              className={`relative border-2 ${held === id ? 'border-[#2F5D50] opacity-60' : n >= 0 ? 'border-[#2F5D50]' : 'border-[#E8E4DC]'}`}
            >
              <button
                type="button"
                className={`block w-full cursor-grab ${FOCUS}`}
                onPointerDown={down(id)}
                onClick={tap(id)}
                onContextMenu={(e) => e.preventDefault()}
                data-testid={`order-${id}`}
                aria-label={`${p.caption || 'Picture'}, place ${i + 1}${n >= 0 ? `, chosen ${n + 1}` : ''}`}
              >
                <span className="block pointer-events-none">
                  <SharpPicture photo={p} loadImage={loadImage} loadThumb={loadThumb} alt="" className="aspect-square w-full object-cover" />
                </span>
              </button>
              <span
                className={`absolute top-0 left-0 px-1.5 py-0.5 text-[0.75rem] pointer-events-none ${n >= 0 ? 'bg-[#2F5D50] text-white' : 'bg-white text-[#1A1815]'}`}
              >
                {n >= 0 ? n + 1 : taps.length ? '' : i + 1}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
