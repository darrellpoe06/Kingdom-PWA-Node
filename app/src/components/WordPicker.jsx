// =============================================================================
// WordPicker — name a passage and walk it on the room's screen (DR-2268)
// =============================================================================
// Used in both places the Word goes up from: the presenter (beside the slides)
// and the Scripture page. It owns which passage and which slide of it; the caller
// owns the screen. `onSlide(slide)` is called with each slide as it is shown.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { loadPassage } from '../lib/project-word.js';
import { readerEdition, EDITIONS_ON_DISK } from '../lib/bible-kjv.js';

const BTN =
  'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-40';

export default function WordPicker({ start = '', onSlide, stepRef = null }) {
  const [text, setText] = useState(start);
  const [edition, setEdition] = useState(() => readerEdition());
  const [deck, setDeck] = useState([]);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState('');
  const asked = useRef(0);

  const show = useCallback(
    async (what, ed) => {
      const mine = (asked.current += 1);
      const got = await loadPassage(what, { edition: ed });
      if (mine !== asked.current) return; // a later passage was asked for while this one loaded
      if (!got.ok) {
        setSaid(got.reason); // what is on the screen stays there
        return;
      }
      setSaid('');
      setDeck(got.slides);
      setAt(0);
      onSlide(got.slides[0]);
    },
    [onSlide]
  );
  const step = useCallback(
    (dir) => {
      const to = Math.max(0, Math.min(deck.length - 1, at + dir));
      if (!deck.length || to === at) return;
      setAt(to);
      onSlide(deck[to]);
    },
    [deck, at, onSlide]
  );
  // The clicker and the arrow keys belong to whoever holds the screen.
  useEffect(() => {
    if (stepRef) stepRef.current = step;
  }, [stepRef, step]);
  useEffect(() => {
    if (start) show(start, edition);
    // Only the passage it opened with; after that the operator chooses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-white text-[#1A1815] border border-[#1A1815] p-3 w-full" data-testid="word-picker" onClick={(e) => e.stopPropagation()}>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          show(text, edition);
        }}
      >
        <label className="flex-1 min-w-[11rem]">
          <span className="sr-only">Passage</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="John 3:16-18 or Psalm 23"
            autoComplete="off"
            data-testid="word-passage"
            className="w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base focus:outline focus:outline-2 focus:outline-[#B85838]"
          />
        </label>
        <select
          value={edition}
          aria-label="Bible"
          onChange={(e) => {
            setEdition(e.target.value);
            if (deck.length) show(text, e.target.value);
          }}
          className="min-h-[44px] px-2 border border-[#5A5751] bg-white text-[#1A1815]"
        >
          {EDITIONS_ON_DISK.map((e) => (
            <option key={e} value={e}>
              {e.toUpperCase()}
            </option>
          ))}
        </select>
        <button type="submit" className={`${BTN} bg-[#1A1815] text-white`} data-testid="word-show">
          Show
        </button>
      </form>
      {said && (
        <p role="alert" className="mt-2 text-sm text-[#7A1F1F]">
          {said}
        </p>
      )}
      {deck.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" className={BTN} onClick={() => step(-1)} disabled={at === 0}>
            ← Back
          </button>
          <button type="button" className={BTN} onClick={() => step(1)} disabled={at >= deck.length - 1} data-testid="word-next">
            Next →
          </button>
          <span aria-live="polite" className="text-sm" data-testid="word-at">
            {deck[at].title}
            {deck.length > 1 ? ` (${at + 1} of ${deck.length})` : ''}
          </span>
        </div>
      )}
    </div>
  );
}
