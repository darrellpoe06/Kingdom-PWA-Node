// What it is and its size, to tap (DR-2639). Typing still works: what is typed narrows the list, and anything not on it is kept as typed.
import React, { useEffect, useState } from 'react';
import { START, loadChoices, sizesFor, thingsLike } from '../../lib/clothes-choices.js';
import { BTN, ON } from '../wall/wall-look.js';

const FEW = 12;
/** [choices, setChoices, list, reload]: the church's own list, or the one we start with until it is read; `list` is how it was read, for keeping a change. */
export function useChoices(load = loadChoices) {
  const [choices, setChoices] = useState(START);
  const [list, setList] = useState(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let here = true;
    load().then((r) => {
      if (!here) return;
      setChoices(r.choices);
      setList(r);
    });
    return () => {
      here = false;
    };
  }, [load, turn]);
  return [choices, setChoices, list, () => setTurn((n) => n + 1)];
}
function Row({ label, list, at, onTap, more }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2 mt-2">
      {list.map((w) => (
        <button key={w} type="button" aria-pressed={at === w} className={`${at === w ? ON : BTN} focus:outline`} onClick={() => onTap(at === w ? '' : w)}>
          {w}
        </button>
      ))}
      {more}
    </div>
  );
}
export function ThingTaps({ choices, what, onWhat }) {
  const [all, setAll] = useState(false);
  const like = thingsLike(choices, what).map((x) => x.w);
  const few = like.slice(0, FEW);
  const shown = all ? like : what && like.includes(what) && !few.includes(what) ? [what, ...few] : few;
  if (!like.length) return null;
  return (
    <Row
      label="Tap what it is"
      list={shown}
      at={what}
      onTap={onWhat}
      more={
        like.length > FEW && (
          <button type="button" aria-expanded={all} className={`${BTN} focus:outline underline`} onClick={() => setAll(!all)}>
            {all ? 'Show fewer' : `Show all ${like.length}`}
          </button>
        )
      }
    />
  );
}
export function SizeTaps({ choices, what, whoFor, size, onSize }) {
  const list = sizesFor(choices, what, whoFor);
  return list.length ? <Row label="Tap the size" list={list} at={size} onTap={onSize} /> : null;
}
