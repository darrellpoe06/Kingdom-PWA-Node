// What the church office posted on its own website for one ministry, on that ministry's card (DR-2605). Read live: a new flyer is here
// the day it goes up, and nothing of it is kept in the app.
import React, { useEffect, useRef, useState } from 'react';
import { FullPicture } from '../lovecorner/ChurchOfficeBoard.jsx';
import { flyerName } from '../../lib/church-site.js';

const FEW = 3;

export default function MinistryFlyers({ flyers = [], name = '' }) {
  const [open, setOpen] = useState(null);
  const [all, setAll] = useState(false);
  const closeRef = useRef(null);
  useEffect(() => {
    if (open) closeRef.current?.focus?.();
  }, [open]);
  if (!flyers.length) return null;
  return (
    <div className="space-y-1" data-testid="ministry-flyers">
      <p className="text-sm text-[#5A5751]">Posted by the church office</p>
      <ul className="flex flex-wrap gap-2" aria-label={`Flyers for ${name}`}>
        {(all ? flyers : flyers.slice(0, FEW)).map((f) => {
          const alt = `${flyerName(f.path) || name} flyer`;
          return (
            <li key={f.path}>
              <button
                type="button"
                aria-label={`${alt}, larger`}
                onClick={() => setOpen({ src: f.src, alt })}
                className="block w-20 h-24 border border-[#E8E4DC] hover:border-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]"
              >
                <img src={f.src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </button>
            </li>
          );
        })}
      </ul>
      {flyers.length > FEW && (
        <button
          type="button"
          onClick={() => setAll((x) => !x)}
          className="min-h-[44px] text-sm underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
        >
          {all ? 'Show fewer' : `See all ${flyers.length}`}
        </button>
      )}
      {open && <FullPicture open={open} onClose={() => setOpen(null)} closeRef={closeRef} />}
    </div>
  );
}
