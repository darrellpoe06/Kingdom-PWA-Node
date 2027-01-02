// =============================================================================
// HeartedBy — who hearted it, by name (DR-2670)
// =============================================================================
// Darrell 2027-01-02: "these are the users that like this lesson... oh, they like that lesson, I want to read that lesson."
// One line under a lesson; a tap opens everybody. The database decides whose name is told (0507): people of the reader's own
// church or family, never a visitor's, never one who turned it off. Draws nothing when nobody is named.
import React, { useEffect, useId, useState } from 'react';
import { useWhoHearted, namesLine } from '../lib/likes.js';
import { myHeartName } from '../lib/likes-store.js';
import { Bubble } from './LikeBubble.jsx';
import { reactionDef } from '../lib/reactions.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85838]';

function MyName() {
  const [shown, setShown] = useState(null);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let here = true;
    myHeartName().then((v) => here && setShown(v));
    return () => {
      here = false;
    };
  }, []);
  if (shown === null) return null;
  const turn = async () => {
    setSaid('');
    const now = await myHeartName(!shown);
    if (now === null) setSaid('That did not save. Please try again.');
    else setShown(now);
  };
  return (
    <>
      <label className="rx-who-me">
        <input type="checkbox" checked={shown} onChange={turn} className={RING} data-testid="heart-name-shown" />
        Show my name on what I heart, to my church and my family
      </label>
      {said && <p role="alert">{said}</p>}
    </>
  );
}

export default function HeartedBy({ kind = 'lesson', id, className = '' }) {
  const row = useWhoHearted(kind, id);
  const [open, setOpen] = useState(false);
  const list = useId();
  if (!row.names.length) return null;
  return (
    <div className={`rx-who ${className}`} data-testid="hearted-by" data-read-skip="">
      <button
        type="button"
        className={`rx-who-line ${RING}`}
        aria-expanded={open}
        aria-controls={open ? list : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
      >
        {namesLine(row)}
      </button>
      {open && (
        <div id={list} className="rx-who-all">
          <ul aria-label="Who hearted this">
            {row.names.map((p, i) => (
              <li key={`${p.name}-${i}`}>
                <Bubble k={p.key} /> {p.name}
                {p.key !== 'love' && reactionDef(p.key) ? <small> {reactionDef(p.key).label}</small> : null}
              </li>
            ))}
            {row.more > 0 && <li>{row.more === 1 ? 'And 1 more person' : `And ${row.more} more people`}</li>}
          </ul>
          <MyName />
        </div>
      )}
    </div>
  );
}
