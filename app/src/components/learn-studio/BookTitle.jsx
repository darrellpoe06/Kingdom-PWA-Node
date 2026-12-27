// BookTitle — a lesson's title at the top of its page: its name large, the rest of it smaller underneath.
//
// Half of the newer lessons carry a title of a hundred letters or more. Drawn in one size on a phone it took so many
// lines that Read Aloud fell below the first screen (caught on L669 by the latest-title-and-play-by-taps journey).
// Every word of the title stays, in the one heading a screen reader hears.
import React from 'react';

/** The name and the rest of a title, split where its author split it. Pure; the two parts join back to the title. */
export function splitTitle(title) {
  const t = String(title || '');
  if (t.length <= 60) return [t, ''];
  const m = /^(.{6,64}?(?::| [—–]))(\s.{12,})$/.exec(t);
  return m ? [m[1], m[2]] : [t, ''];
}

export default function BookTitle({ title }) {
  const [name, rest] = splitTitle(title);
  return (
    <h1 className={`le-book-title${name.length > 60 ? ' le-book-title--long' : ''}${rest ? ' le-book-title--split' : ''}`}>
      {name}
      {rest && <span className="le-book-title-rest">{rest}</span>}
    </h1>
  );
}
