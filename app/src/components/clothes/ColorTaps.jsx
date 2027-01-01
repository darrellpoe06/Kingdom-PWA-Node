// The colors, to tap (DR-2648). Darrell 2027-01-01: "red, black, green. I don't want him to have to type that in... the ability to add a color and then
// that stay in the list."
import React, { useState } from 'react';
import { COLORS, START, tapColor } from '../../lib/clothes-choices.js';
import { BTN, FIELD, ON } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';

export function Swatch({ color }) {
  return COLORS[color] ? <span aria-hidden="true" className="inline-block w-5 h-5 border border-[#5A5751]" style={{ background: COLORS[color] }} /> : null;
}
/** Every color, more than one may be on. `onAdd(color)` keeps a new one on the list, for whoever may change it; `null` keeps it on this thing only. */
export default function ColorTaps({ choices = START, colors, onColors, onAdd = null }) {
  const [adding, setAdding] = useState(false);
  const [own, setOwn] = useState('');
  const list = [...(choices.colors || START.colors), ...colors.filter((c) => !(choices.colors || START.colors).includes(c))];
  const add = () => {
    const w = own.replace(/\s+/g, ' ').trim();
    if (!w) return;
    const had = list.find((c) => c.toLowerCase() === w.toLowerCase());
    if (!had) onAdd?.(w);
    if (!colors.includes(had || w)) onColors(tapColor(colors, had || w));
    setOwn('');
    setAdding(false);
  };
  return (
    <div>
      <p className={LABEL}>Color</p>
      <div role="group" aria-label="Tap the color" className="flex flex-wrap gap-2 mt-1">
        {list.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={colors.includes(c)}
            className={`${colors.includes(c) ? ON : BTN} inline-flex items-center gap-2 focus:outline`}
            onClick={() => onColors(tapColor(colors, c))}
          >
            <Swatch color={c} />
            {c}
          </button>
        ))}
        {!adding && (
          <button type="button" className={`${BTN} focus:outline underline`} onClick={() => setAdding(true)}>
            Add a color
          </button>
        )}
      </div>
      {adding && (
        <div className="flex flex-wrap items-end gap-2 mt-2">
          <label className={`${LABEL} grow min-w-0`}>
            The new color
            <input
              className={`${FIELD} focus:outline`}
              value={own}
              maxLength={40}
              placeholder="Teal"
              onChange={(e) => setOwn(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  add();
                }
              }}
            />
          </label>
          <button type="button" className={`${BTN} focus:outline`} disabled={!own.trim()} onClick={add}>
            Add it
          </button>
        </div>
      )}
    </div>
  );
}
/** Show only one color. Only the colors that are really there. */
export function ColorFilter({ colors, at, onColor }) {
  if (!colors.length) return null;
  return (
    <div role="group" aria-label="Show one color" className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!at} className={`${at ? BTN : ON} focus:outline`} onClick={() => onColor('')}>
        Every color
      </button>
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={at === c}
          className={`${at === c ? ON : BTN} inline-flex items-center gap-2 focus:outline`}
          onClick={() => onColor(at === c ? '' : c)}
        >
          <Swatch color={c} />
          {c}
        </button>
      ))}
    </div>
  );
}
