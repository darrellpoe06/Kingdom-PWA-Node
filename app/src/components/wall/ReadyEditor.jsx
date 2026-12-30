// The scriptures and words that will be one tap away in this part of the service (DR-2544).
import React, { useState } from 'react';
import VerseTaps from '../VerseTaps.jsx';
import { nameOf } from '../../lib/word-lineup.js';
import { MOST_READY } from '../../lib/service-ready.js';
import { BTN, FIELD } from './wall-look.js';

export default function ReadyEditor({ part, onChange }) {
  const [text, setText] = useState('');
  const list = part.ready || [];
  const add = (words) => {
    const w = words.trim().slice(0, 200);
    if (w && !list.includes(w)) onChange([...list, w].slice(0, MOST_READY));
    setText('');
  };
  return (
    <div className="space-y-2" data-testid="ready-editor">
      <p className="text-sm font-semibold text-[#1A1815]">Scriptures and words ready for this part</p>
      <p className="text-sm text-[#5A5751]">They wait, one tap each, for whoever is speaking or running the screens. The part’s own name is always there.</p>
      {list.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {list.map((w) => (
            <li key={w} className="flex">
              <button
                type="button"
                className={BTN}
                title="Change it"
                onClick={() => {
                  setText(w);
                  onChange(list.filter((x) => x !== w));
                }}
              >
                {w}
              </button>
              <button type="button" className={BTN} aria-label={`Take ${w} off`} onClick={() => onChange(list.filter((x) => x !== w))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <VerseTaps range folded onPick={(p) => setText(nameOf(p).replace('\u2013', '-'))} />
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add(text);
        }}
      >
        <label className="block flex-1 min-w-[12rem] text-sm font-semibold text-[#1A1815]">
          A scripture, a title, or any words
          <input className={FIELD} maxLength={200} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className={BTN} disabled={!text.trim()}>
          Add it
        </button>
      </form>
    </div>
  );
}
