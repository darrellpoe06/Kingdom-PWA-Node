// Everything that was ever taken off: what it was, who took it off and when. One tap puts it back. Nothing leaves this list (DR-2644).
import React, { useCallback, useEffect, useState } from 'react';
import { WHO_FOR, dayWords, plainWhy, putBack, takenOff } from '../../lib/clothes-ministry.js';
import { SIZED, START, WHOSE, colorsMissingFromStart, loadChoices, keepChoices, missingFromStart, withColor, withThing } from '../../lib/clothes-choices.js';
import { churchDateKey } from '../../lib/home-week.js';
import { BTN, CARD } from '../wall/wall-look.js';

export const ROADS = { takenOff, putBack, loadChoices, keepChoices };
const day = (at) => dayWords(churchDateKey(new Date(at)));

/** Pure. What it was, in a few plain words. */
export function offWords({ kind, was, who }) {
  if (kind === 'came')
    return `${was.how_many} · ${[was.what, WHO_FOR[was.who_for], was.size && `size ${was.size}`].filter(Boolean).join(' · ')}, came ${dayWords(was.came_on)}`;
  if (kind === 'given') return `${was.how_many} · ${was.what}, given to ${who || 'somebody'} ${dayWords(was.given_on)}`;
  if (kind === 'size') {
    const [s, k] = String(was.k).split('.');
    return `Size ${was.w} (${[WHOSE[k], SIZED[s]].filter(Boolean).join(', ')})`;
  }
  if (kind === 'note') return `A note from ${dayWords(was.noted_on)}: ${was.body.length > 120 ? `${was.body.slice(0, 120)}…` : was.body || 'a picture'}`;
  if (kind === 'color') return `${was.w}, a color on the list`;
  return `${was.w}, on the list to tap`;
}

export default function TakenOff({ io = ROADS, onBack }) {
  const [had, setHad] = useState(null);
  const [list, setList] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const read = useCallback(async () => {
    const c = await io.loadChoices();
    setList(c);
    setHad(c.church ? await io.takenOff(c.church) : { ok: false });
  }, [io]);
  useEffect(() => {
    read();
  }, [read]);
  const back = async (go, what) => {
    setBusy(true);
    const r = await go();
    await read();
    onBack?.();
    setBusy(false);
    setSaid(r.ok ? `${what} is back.` : plainWhy(r.why));
  };
  if (!had) return <p className={`${CARD} text-base`}>Opening what was taken off…</p>;
  if (!had.ok)
    return (
      <div className={CARD}>
        <p className="text-base mb-2">We could not open this just now. Nothing is lost.</p>
        <button type="button" className={`${BTN} focus:outline`} onClick={read}>
          Try again
        </button>
      </div>
    );
  const rows = had.data || [];
  // What the list began with and no longer shows, where no record was kept yet (before today).
  const waits = new Set(rows.filter((r) => r.kind === 'thing' && !r.back_at).map((r) => r.was.w.toLowerCase()));
  const first = list?.ok ? missingFromStart(list.choices, START).filter((t) => !waits.has(t.w.toLowerCase())) : [];
  const offColors = new Set(rows.filter((r) => r.kind === 'color' && !r.back_at).map((r) => r.was.w.toLowerCase()));
  const colors = list?.ok ? colorsMissingFromStart(list.choices).filter((c) => !offColors.has(c.toLowerCase())) : [];
  const began = [
    ...first.map((t) => ({ w: t.w, kind: 'thing', with: withThing(list.choices, t.w, t.s) })),
    ...colors.map((w) => ({ w, kind: 'color', with: withColor(list.choices, w) })),
  ];
  return (
    <div className={`${CARD} space-y-3`} data-testid="taken-off">
      <h3 className="text-lg font-bold">Taken off</h3>
      <p className="text-base">Nothing here is ever erased. Each one says who took it off and when.</p>
      <p role="status" className={said ? 'text-base font-semibold' : 'sr-only'}>
        {said}
      </p>
      {!rows.length && !began.length && <p className="text-base">Nothing has been taken off.</p>}
      <ul className="space-y-2 list-none p-0">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A5751] pb-2">
            <span className="text-base">
              <span className="block font-semibold">{offWords(r)}</span>
              <span className="block">
                Taken off {day(r.off_at)}
                {r.off_by ? ` by ${r.off_by}` : ''}.{r.back_at ? ` Put back ${day(r.back_at)}${r.back_by ? ` by ${r.back_by}` : ''}.` : ''}
              </span>
            </span>
            {!r.back_at && (
              <button
                type="button"
                disabled={busy}
                className={`${BTN} focus:outline`}
                aria-label={`Put back ${offWords(r)}`}
                onClick={() => back(() => io.putBack(r.id), r.was.what || r.was.w || 'Your note')}
              >
                Put it back
              </button>
            )}
          </li>
        ))}
        {began.map((t) => (
          <li key={t.kind + t.w} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A5751] pb-2">
            <span className="text-base">
              <span className="block font-semibold">{offWords({ kind: t.kind, was: t })}</span>
              <span className="block">It was on the list we started with.</span>
            </span>
            <button
              type="button"
              disabled={busy}
              className={`${BTN} focus:outline`}
              aria-label={`Put back ${t.w}`}
              onClick={() => back(() => io.keepChoices({ church: list.church, choices: t.with, at: list.at }), t.w)}
            >
              Put it back
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
