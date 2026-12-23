// =============================================================================
// BrandMark -- the logo on the left of the name, in every header (DR-2209)
// =============================================================================
// Darrell 2026-12-22: "Still didn't get PoeTech logo back into the header..."
// The picture is the door's own icon, read from lib/app-doors.js, so the header
// and the home-screen icon are one face. A name that is no door draws nothing.
// The name beside it is the text, so the picture is silent to a screen reader.
// =============================================================================
import React from 'react';
import { DOORS } from '../../lib/app-doors.js';

export default function BrandMark({ name = '', size = 36 }) {
  const door = DOORS.find((d) => d.label === name);
  if (!door) return null;
  const px = `calc(${size}px / var(--ts-chrome-scale, 1))`;
  return (
    <img
      src={door.mark || door.icon}
      alt=""
      width={size}
      height={size}
      data-testid="brand-mark"
      className="shrink-0 rounded-lg"
      style={{ width: px, height: px }}
    />
  );
}
