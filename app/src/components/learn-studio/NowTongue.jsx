// The Word in our now tongue (DR-2350). Darrell, 2026-12-24, with "Holy Ghost" highlighted in a
// lesson: "Holy Ghost or Holy Spirit... we need to really analyze that based on how we perceive it
// in our now tongue." The King James verse is never touched. Under a verse holding a word whose
// meaning moved, one press opens what it means now and the same verse in the World English Bible,
// fetched word for word. Not read aloud with the lesson unless opened text is chosen by the reader.
import React, { useState } from 'react';
import { verseText } from '../../lib/bible-kjv.js';

export const MOVED = [
  [
    /\bHoly Ghost\b/,
    'Holy Ghost',
    'Holy Ghost is the Holy Spirit: one Person, and the same words in the Greek. When the King James was made, ghost was the everyday English word for spirit. Today most people hear a dead person come back, so in our own tongue we say Holy Spirit.',
  ],
  [/\bghost\b/, 'ghost', 'Ghost here means spirit. To give up the ghost is to breathe the last breath.'],
  [/\bcharity\b/i, 'charity', 'Charity here means love, the kind that gives itself, not only giving to the poor.'],
  [/\bquicken(?:ed|eth|ing)?\b/i, 'quicken', 'To quicken is to make alive.'],
  [/\bespoused\b/, 'espoused', 'Espoused means promised in marriage.'],
];
export const movedIn = (verse) => MOVED.find(([re]) => re.test(verse)) || null;
/** The reference a quoted verse carries, e.g. `"..." (Matthew 1:18)` -> Matthew 1:18. */
export const refOf = (verse) => (/\(([^()]*\d+:\d+(?:-\d+)?)[^()]*\)[^()]*$/.exec(verse) || [])[1] || '';

export default function NowTongue({ verse, load = verseText }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(null);
  const hit = movedIn(verse);
  if (!hit) return null;
  const ref = refOf(verse);
  async function press() {
    setOpen(!open);
    if (open || now || !ref) return;
    setNow((await Promise.resolve(load(ref, 'web')).catch(() => '')) || 'none');
  }
  return (
    <span data-read-skip="true" data-testid="now-tongue" className="block -mt-2 mb-3 text-base not-italic">
      <button
        type="button"
        aria-expanded={open}
        onClick={press}
        className="min-h-[44px] underline underline-offset-4 text-inherit focus:outline focus:outline-2 focus:outline-current"
      >
        What ‘{hit[1]}’ means in our words
      </button>
      {open && (
        <span className="block" role="status">
          {hit[2]}
          {now && now !== 'none' && (
            <span className="block mt-2">
              In today’s English: “{now}” ({ref}, World English Bible)
            </span>
          )}
          {now === 'none' && <span className="block mt-2">The World English Bible could not be opened just now.</span>}
        </span>
      )}
    </span>
  );
}
