// A part of a screen that brings the lesson books with it, so it loads when it is shown and not before (DR-2459). When the
// books are not on the phone and there is no signal it says so in place, and tries again by itself when the signal returns.
// (React.lazy keeps a failed load for good, and a failure there would take the whole screen with it.)
import React, { useEffect, useState } from 'react';

const NOT_HERE = 'The lessons are not on this phone yet, and they could not be reached. They open here when the signal is back.';

export default function whenOpened(load, waiting = null, notHere = NOT_HERE) {
  let kept = null; // once it has loaded it is shown at once
  return function WhenOpened(props) {
    const [Part, setPart] = useState(() => kept);
    const [missed, setMissed] = useState(false);
    const [turn, setTurn] = useState(0);
    useEffect(() => {
      if (Part) return undefined;
      let here = true;
      setMissed(false);
      load().then(
        (m) => {
          kept = m.default;
          if (here) setPart(() => m.default);
        },
        () => here && setMissed(true)
      );
      return () => {
        here = false;
      };
    }, [Part, turn]);
    useEffect(() => {
      if (!missed) return undefined;
      const again = () => setTurn((n) => n + 1);
      window.addEventListener('online', again);
      return () => window.removeEventListener('online', again);
    }, [missed]);
    if (Part) return <Part {...props} />;
    if (!missed) {
      return waiting ? (
        <p role="status" className="mt-3 text-base text-[#1A1815]">
          {waiting}
        </p>
      ) : null;
    }
    return (
      <div role="status" data-testid="lessons-not-here" className="mt-3 text-base text-[#1A1815]">
        <p>{notHere}</p>
        <button type="button" onClick={() => setTurn((n) => n + 1)} className="mt-2 min-h-[44px] border border-[#1A1815] px-4 py-2 text-base focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]">
          Try again
        </button>
      </div>
    );
  };
}
