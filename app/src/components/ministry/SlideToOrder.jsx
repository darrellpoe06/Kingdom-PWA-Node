// Slide people into the order you want (DR-2599). Darrell 2026-12-31: "I want to be able to slide and move wherever I want to put them."
// Hold the handle and slide, or tap the arrows. It saves when you let go, and everybody sees that order.
import React, { useEffect, useRef, useState } from 'react';

const TAP = 'min-w-[44px] min-h-[44px] text-lg text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-30';
/** Pure. The list with one row moved to another place. */
export const moved = (list, from, to) => {
  const next = [...list];
  next.splice(Math.max(0, Math.min(list.length - 1, to)), 0, next.splice(from, 1)[0]);
  return next;
};

export default function SlideToOrder({ rows, onOrder, label }) {
  const [list, setList] = useState(rows);
  const [held, setHeld] = useState(null);
  const [said, setSaid] = useState('');
  const box = useRef(null);
  const now = useRef(rows); // the order as the finger has it, before React draws it
  const start = useRef(null);
  const key = rows.map((r) => `${r.id}${r.name}${r.note}`).join('|');
  useEffect(() => {
    now.current = rows;
    setList(rows);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new array of the same people is not a new order
  }, [key]);

  const put = (next) => {
    now.current = next;
    setList(next);
  };
  const save = async (before) => {
    if (before.map((r) => r.id).join() === now.current.map((r) => r.id).join()) return;
    setSaid('Saving…');
    const ok = await onOrder(now.current.map((r) => r.id)).catch(() => false);
    if (!ok) put(before);
    setSaid(ok ? 'Saved. Everybody sees this order.' : 'That did not save, so it is back the way it was. Try again.');
  };
  const step = (i, by) => {
    const before = now.current;
    put(moved(before, i, i + by));
    save(before);
  };
  const slide = (e) => {
    if (!start.current) return;
    const at = now.current.findIndex((r) => r.id === start.current.id);
    const tops = [...box.current.children].map((el) => el.getBoundingClientRect());
    let to = tops.findIndex((r) => e.clientY < r.bottom);
    if (to < 0) to = tops.length - 1;
    if (to !== at) put(moved(now.current, at, to));
  };
  const drop = () => {
    const s = start.current;
    start.current = null;
    setHeld(null);
    if (s) save(s.before);
  };

  return (
    <div className="space-y-1" data-testid="slide-to-order">
      <p className="text-sm text-[#1A1815]">Slide people into the order you want. On the ministry’s page each team stays beneath its leader.</p>
      <ol ref={box} aria-label={label} className="border border-[#C9BFA8] divide-y divide-[#E8E4DC] bg-white">
        {list.map((r, i) => (
          <li key={r.id} className={`flex items-center gap-1 select-none ${held === r.id ? 'relative z-10 outline outline-2 outline-[#B85838]' : ''}`}>
            <button
              type="button"
              aria-label={`Slide ${r.name}. Number ${i + 1} of ${list.length}. The up and down keys move them too.`}
              className={`${TAP} touch-none cursor-grab`}
              onPointerDown={(e) => {
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  /* an old browser */
                }
                start.current = { id: r.id, before: now.current };
                setHeld(r.id);
              }}
              onPointerMove={slide}
              onPointerUp={drop}
              onPointerCancel={drop}
              onKeyDown={(e) => {
                const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                if (!by || !list[i + by]) return;
                e.preventDefault();
                step(i, by);
              }}
            >
              ⠿
            </button>
            <span className="flex-1 min-w-0 text-base text-[#1A1815]">
              {r.name}
              {r.note ? <span className="text-sm text-[#5A5751]"> · {r.note}</span> : null}
            </span>
            <button type="button" className={TAP} disabled={i === 0} aria-label={`Move ${r.name} up`} onClick={() => step(i, -1)}>
              ↑
            </button>
            <button type="button" className={TAP} disabled={i === list.length - 1} aria-label={`Move ${r.name} down`} onClick={() => step(i, 1)}>
              ↓
            </button>
          </li>
        ))}
      </ol>
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </div>
  );
}
