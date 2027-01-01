// The way out, on the wall computer itself (DR-2574). Darrell 2026-12-30, at the church: "I can't escape to get out of making it go
// to the wall." The app's window has no Back and no address bar, so the wall has to have its own door.
import React, { useEffect, useRef } from 'react';
import { keepWallKey } from '../../lib/church-wall.js';

const big = {
  minHeight: 60,
  padding: '10px 24px',
  borderRadius: 12,
  border: '2px solid #FAF8F4',
  background: '#14110E',
  color: '#FAF8F4',
  fontSize: '1.25rem',
  fontWeight: 700,
  cursor: 'pointer',
  width: '100%',
};

export default function LeaveTheWall({ home, onStay, go = (to) => window.location.assign(to) }) {
  const first = useRef(null);
  useEffect(() => first.current?.focus(), []);
  const leave = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen?.();
    } catch {
      /* the page changes either way */
    }
    go(home);
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Leave the wall"
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'grid', placeItems: 'center', padding: 24, zIndex: 10, cursor: 'default' }}
    >
      <div
        style={{
          background: '#14110E',
          color: '#FAF8F4',
          border: '2px solid #FAF8F4',
          borderRadius: 16,
          padding: 24,
          width: 'min(32rem, 100%)',
          display: 'grid',
          gap: 14,
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.75rem' }}>Leave the wall?</h2>
        <button ref={first} type="button" style={{ ...big, background: '#5A4A33' }} onClick={leave}>
          Go back to the church app
        </button>
        <p style={{ margin: 0, fontSize: '1.0625rem' }}>This stays the wall computer, and you can open the wall again from Video Wall.</p>
        <button
          type="button"
          style={big}
          onClick={() => {
            keepWallKey('');
            leave();
          }}
        >
          Stop using this computer as the wall
        </button>
        <button type="button" style={big} onClick={onStay}>
          Stay on the wall
        </button>
      </div>
    </div>
  );
}
