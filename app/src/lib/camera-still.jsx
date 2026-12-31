// =============================================================================
// camera-still -- a tile holds its last picture while it reconnects (DR-2597)
// =============================================================================
// Darrell 2026-12-31, with two pictures of the wall two minutes apart, half of it black and never the same half: "all the cameras come in
// and out... I wanted to stay consistently streaming really well." A view that ends on its own opens again by itself; until it does, the
// tile keeps the last thing the camera showed and says in words that it is the last picture, so a still is never taken for live.
import React from 'react';
import { hasPicture } from './camera-video.js';

export { holdVideo, dropVideo, hasPicture } from './camera-video.js';

export const STILL_WIDTH = 640;

/** Keep the frame on screen, on this device only and only while the tile is open. A device that will not give it keeps the one before. */
export function keepLastPicture(t) {
  const v = t && t.video;
  if (!hasPicture(v) || typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    c.width = Math.min(STILL_WIDTH, v.videoWidth);
    c.height = Math.round((c.width * v.videoHeight) / v.videoWidth);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const still = c.toDataURL('image/jpeg', 0.7);
    if (!/^data:image\//.test(still)) return false;
    t.still = still;
    return true;
  } catch {
    return false;
  }
}

/** What a tile shows while it has no live picture: the last one, dimmed, under the words. `over` lays only the words on the video. */
export function LastPicture({ still, fit = 'object-contain', over = false, testId, children }) {
  return (
    <div className="absolute inset-0 pointer-events-none bg-transparent" data-testid={testId}>
      {still && !over ? <img src={still} alt="" className={`w-full h-full ${fit} opacity-60`} data-testid="last-picture" /> : null}
      <div className={`absolute inset-0 flex ${still ? 'items-end' : 'items-center'} justify-center p-3 text-center text-xs text-white`}>
        <span className="bg-black/70 px-2 py-1">
          {still ? 'Last picture. ' : ''}
          {children}
        </span>
      </div>
    </div>
  );
}
