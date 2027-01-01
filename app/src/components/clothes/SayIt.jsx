// Say what it is, all at once, and the boxes fill (DR-2648). Two things said together come one after the other.
import React, { useState } from 'react';
import { heardClothes } from '../../lib/clothes-say.js';
import { BTN, FIELD } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';
import Speak from './Speak.jsx';

/** `onHeard(things, words)`: what was said, for the form to put in its boxes. */
export default function SayIt({ choices, onHeard, example = 'Three black winter coats, size large, for men' }) {
  const [words, setWords] = useState('');
  const [found, setFound] = useState(null);
  const use = (all) => {
    setWords(all);
    const things = heardClothes(all, choices);
    setFound(things);
    if (things.length) onHeard(things, all);
  };
  return (
    <div className="space-y-2 border border-[#5A5751] p-3" data-testid="say-it">
      <p className="text-base font-semibold">Say it, and the boxes fill in</p>
      <p className="text-sm">Like this: “{example}.”</p>
      <Speak words="Say it" about="Say what it is instead of typing" onWords={(t) => use(words ? `${words} ${t}` : t)} />
      <label className={LABEL}>
        What you said, or type it here
        <textarea className={`${FIELD} focus:outline`} rows={2} value={words} maxLength={1000} onChange={(e) => use(e.target.value)} />
      </label>
      {words && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base" role="status">
            {found?.length
              ? `Heard: ${found.map((t) => `${t.how_many} ${[...(t.colors || []), t.what].join(' ')}${t.size ? `, size ${t.size}` : ''}`).join('; ')}. Check the boxes below.`
              : 'I did not hear anything on the list yet. You can tap it below.'}
          </p>
          <button
            type="button"
            className={`${BTN} focus:outline`}
            onClick={() => {
              setWords('');
              setFound(null);
            }}
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
