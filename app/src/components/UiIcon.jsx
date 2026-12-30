// =============================================================================
// UiIcon — bundled inline-SVG UI icons (device-independent, no emoji-font dep)
// =============================================================================
// Why this exists (Darrell 2026-06-17): nav-tab and primary-button icons were
// unicode EMOJI (📓 Study, 📓 Workspace, 🕊 Notes, 🎛 Center, ...). An emoji
// renders only if the DEVICE has that glyph in its emoji font — on Darrell's
// phone several fell back to a tofu box (□) while rendering fine on his laptop.
// A "nice app" cannot depend on the viewer's OS emoji font for its chrome.
//
// Inline SVG renders IDENTICALLY on every device because the glyph ships in the
// bundle, not in the OS. Three properties make these drop-in replacements for the
// emoji they replace, with no regressions:
//   - size  : width/height are 1em, so an icon is exactly as tall as its text and
//             scales with the global LARGE-PRINT text-size primitive (lib/text-
//             size.js scales the root font-size; 1em tracks it for free).
//   - color : stroke/fill = currentColor, so the icon inherits the surrounding
//             text color — it is automatically contrast-correct in EVERY theme
//             (light / midnight / etc.) with no per-theme color to maintain.
//   - a11y  : decorative (the visible text label carries the meaning), so the
//             svg is aria-hidden + focusable="false".
//
// Dependency-free by design (no icon library added): a small registry of simple
// hand-authored paths, drawn on a 24x24 grid. Add an entry here, reference it by
// name; never reach back to a device emoji for load-bearing UI chrome.
// =============================================================================
import React from 'react';

const VIEWBOX = '0 0 24 24';

// name -> inner SVG geometry. Stroked with currentColor unless a node opts into
// fill. Keep shapes simple and unmistakable; they read at ~16-32px.
const ICONS = {
  // closed ruled notebook (spine + lines) — Study tab + Workspace button (was 📓)
  book: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="1.5" />
      <line x1="9" y1="3.5" x2="9" y2="20.5" />
      <line x1="12" y1="8" x2="16.5" y2="8" />
      <line x1="12" y1="11.5" x2="16.5" y2="11.5" />
    </>
  ),
  // die showing five — the Games hub ("our games"); a board-game journey
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  // open book — The Word / scripture (was 📖)
  bookOpen: (
    <>
      <path d="M12 6.5v13" />
      <path d="M12 6.5C10 5 7 5 4 5.5v12c3-.5 6-.5 8 1" />
      <path d="M12 6.5c2-1.5 5-1.5 8-1v12c-3-.5-6-.5-8 1" />
    </>
  ),
  // artist palette — Create (was 🎨)
  palette: (
    <>
      <path d="M12 3.2a8.8 8.8 0 0 0-.2 17.6c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a4.8 4.8 0 0 0 4.8-4.8C20.8 6.4 16.9 3.2 12 3.2Z" />
      <circle cx="7.6" cy="11" r="1" fill="currentColor" stroke="none" />
      <circle cx="11" cy="7.6" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="8.6" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  // open eye — the "view as customer" reviewer lens on business doors (was 👁)
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  // phone handset — Inbound (was 📞)
  phone: (
    <path d="M6.6 3.5h3l1.4 3.8-2 1.4a11 11 0 0 0 4.9 4.9l1.4-2 3.8 1.4v3a2 2 0 0 1-2.1 2A15.8 15.8 0 0 1 4.4 5.6 2 2 0 0 1 6.6 3.5Z" />
  ),
  // control knobs / sliders — Command & Serve Center (was 🎛)
  sliders: (
    <>
      <line x1="4" y1="8" x2="20" y2="8" />
      <line x1="4" y1="16" x2="20" y2="16" />
      <circle cx="9" cy="8" r="2.3" />
      <circle cx="15" cy="16" r="2.3" />
    </>
  ),
  // two people — CRM / contacts / leads
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 6.2a3 3 0 0 1 0 5.6" />
      <path d="M17.5 14.2c2 .6 3.5 2.4 3.5 4.8" />
    </>
  ),
  // padlock — Admin / Legal / Observation (was 🔒)
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  // monitor / screen on a stand — Video Wall (was 📺)
  monitor: (
    <>
      <rect x="3" y="5" width="18" height="12" rx="1.5" />
      <line x1="9" y1="20.5" x2="15" y2="20.5" />
      <line x1="12" y1="17" x2="12" y2="20.5" />
    </>
  ),
  // dove in flight — Notes + Reflection room (the Holy Spirit symbol; was 🕊)
  dove: (
    <>
      <path d="M3 13.4c3.6.5 6-1 7.8-3.6C12 8 13.6 7 15.7 7c1.6 0 2.7.7 2.7.7s-.8.9-.8 2.4c0 4-3.5 7.4-8 7.4-2.3 0-3.9-.9-3.9-.9l3.1-1.3Z" />
      <path d="M18.4 7.7 21 6" />
      <circle cx="16.7" cy="9" r=".55" fill="currentColor" stroke="none" />
    </>
  ),
  // hammer & chisel — Processing / build scratch (was ⚒)
  tools: (
    <>
      <path d="M14.5 6.5 18 3l3 3-3.5 3.5-3-3Z" />
      <path d="M15.5 8.5 7 17l-3 3-1-1 3-3 8.5-8.5" />
      <path d="M3 7l4-4 3 3-4 4-3-3Z" />
    </>
  ),
  // globe — Cultural research (all things to all men; was 🌍)
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9Z" />
    </>
  ),
  // four-point sparkle — Eternal Algorithms (was ✦)
  sparkle: (
    // 18 of the 24 units, centred, like every other glyph: it was 9 units in the top half, so it drew at half the size of its neighbours (measured 7.5px beside 13.5px in a 20px tile icon, DR-1575)
    <path d="M12 3c1.2 6.2 2.8 7.8 9 9-6.2 1.2-7.8 2.8-9 9-1.2-6.2-2.8-7.8-9-9 6.2-1.2 7.8-2.8 9-9Z" fill="currentColor" stroke="none" />
  ),
  // pushpin — pinned-entry marker (was 📌)
  pin: (
    <>
      <path d="M9 3h6l-1 5 3 3v2H7v-2l3-3-1-5Z" />
      <line x1="12" y1="13" x2="12" y2="21" />
    </>
  ),
  // speaker with sound waves — Voice / read-aloud (was 🔊)
  volume: (
    <>
      <path d="M4 9.5h3l4-3.5v12l-4-3.5H4Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6" />
      <path d="M18 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  // checkmark — finalized / teaching-ready (Finalize tab; was ✓)
  check: (
    <path d="M5 12.5l4.5 4.5L19 6.5" />
  ),
  // arrow rising out of a tray — the one Books upload (DR-0709)
  upload: (
    <path d="M12 15.5V4.5M7.5 9L12 4.5 16.5 9M4.5 14.5v4a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-4" />
  ),
  // upward trend line over an axis — Forecast tab (financial projection)
  chart: (
    <>
      <path d="M4 4v16h16" />
      <path d="M7.5 14.5l3.5-4 3 2.5 4.5-6" />
    </>
  ),
  // chevron up — "tuck the header away" affordance (header hideaway toggle)
  chevronUp: (
    <path d="M6 14.5l6-6 6 6" />
  ),
  // chevron down — "bring the header back" affordance (header hideaway toggle)
  chevronDown: (
    <path d="M6 9.5l6 6 6-6" />
  ),
  // chef's toque — Chef's Corner / recipes (was a food emoji)
  chefHat: (
    <>
      <path d="M7 13.5a3.5 3.5 0 0 1-1-6.86A4 4 0 0 1 14 5.2 3.5 3.5 0 0 1 17 13.5" />
      <path d="M7 13.5h10v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 17.5Z" />
      <line x1="9.5" y1="15.5" x2="9.5" y2="18.5" />
      <line x1="12" y1="15.5" x2="12" y2="18.5" />
      <line x1="14.5" y1="15.5" x2="14.5" y2="18.5" />
    </>
  ),
  // heart — a message a member loved (in-app reaction, The Word library). Outline
  // by default; heartFilled is the same shape filled with currentColor for the
  // active/hearted state. Replaces the ♥/♡ device glyphs (consistency guard).
  heart: (
    <path d="M12 20.3l-1.2-1.1C6.3 15.1 3.5 12.6 3.5 9.5 3.5 7.1 5.4 5.2 7.8 5.2c1.4 0 2.8.7 3.6 1.8l.6.8.6-.8c.8-1.1 2.2-1.8 3.6-1.8 2.4 0 4.3 1.9 4.3 4.3 0 3.1-2.8 5.6-7.3 9.7L12 20.3Z" />
  ),
  // share — up and out of the box: hand this to somebody.
  share: (
    <>
      <path d="M12 15V3" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </>
  ),
  heartFilled: (
    <path d="M12 20.3l-1.2-1.1C6.3 15.1 3.5 12.6 3.5 9.5 3.5 7.1 5.4 5.2 7.8 5.2c1.4 0 2.8.7 3.6 1.8l.6.8.6-.8c.8-1.1 2.2-1.8 3.6-1.8 2.4 0 4.3 1.9 4.3 4.3 0 3.1-2.8 5.6-7.3 9.7L12 20.3Z" fill="currentColor" stroke="none" />
  ),
  // microphone — voice-input buttons (was 🎤; ChurchHome speak/type/link)
  mic: (
    <>
      <rect x="9.5" y="3.5" width="5" height="10" rx="2.5" />
      <path d="M6 11.5a6 6 0 0 0 12 0" />
      <line x1="12" y1="17.5" x2="12" y2="20.5" />
      <line x1="9" y1="20.5" x2="15" y2="20.5" />
    </>
  ),
  // stop square — stop-recording state (was ⏹)
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none" />,
  // shield — the Phone → NAS backup card: protection for the family's media
  shield: (
    <path d="M12 3.5l7 2.5v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
  ),
  // (bytes leaving this device for the NAS reuse the `upload` arrow above —
  // DR-0709's Books icon is the same arrow-rising-from-a-tray, so the backup
  // card shares it rather than defining a second `upload` key.)
  // folder — back up a whole directory
  folder: (
    <path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" />
  ),
  // video visit — a screen with a camera lens (the telehealth card)
  video: (
    <>
      <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" />
      <path d="M15.5 10.5l5-3v9l-5-3z" />
    </>
  ),
  // calendar page — save-to-calendar + calendar links (was 📅)
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="1.5" />
      <line x1="4" y1="10" x2="20" y2="10" />
      <line x1="8.5" y1="3.5" x2="8.5" y2="7" />
      <line x1="15.5" y1="3.5" x2="15.5" y2="7" />
    </>
  ),
  // radio set — broadcast link tile (was 📻)
  radio: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M7 9l10-5" />
      <circle cx="15.5" cy="14.5" r="2.5" />
      <line x1="7" y1="13" x2="10.5" y2="13" />
      <line x1="7" y1="16" x2="10.5" y2="16" />
    </>
  ),
  // pencil — class points / edit (was ✏️)
  pencil: (
    <>
      <path d="M14.5 5.5l4 4L8 20l-4.5 1L4.5 16.5 15 6Z" />
      <line x1="13" y1="7.5" x2="16.5" y2="11" />
    </>
  ),
  // bell — the arrivals bell in the header (DR-0728): what came in that you
  // have not looked at yet
  bell: (
    <>
      <path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5l1.5-2Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
      <line x1="12" y1="3.5" x2="12" y2="5.5" />
    </>
  ),
  // envelope — letters / mail links (was ✉️)
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="13" rx="1.5" />
      <path d="M4.5 7.5L12 13l7.5-5.5" />
    </>
  ),
  // columned civic building — assembly / institution links (was 🏛)
  landmark: (
    <>
      <path d="M4 8.5L12 4l8 4.5" />
      <line x1="5" y1="9" x2="5" y2="17" />
      <line x1="9.7" y1="9" x2="9.7" y2="17" />
      <line x1="14.3" y1="9" x2="14.3" y2="17" />
      <line x1="19" y1="9" x2="19" y2="17" />
      <line x1="3.5" y1="19.5" x2="20.5" y2="19.5" />
    </>
  ),
  // chain link — stay-connected links (was 🔗)
  link: (
    <>
      <path d="M10 7.5l1.8-1.8a4 4 0 0 1 5.6 5.6L15.6 13" />
      <path d="M14 16.5l-1.8 1.8a4 4 0 0 1-5.6-5.6L8.4 11" />
      <line x1="9.8" y1="14.2" x2="14.2" y2="9.8" />
    </>
  ),
  // stacked coins — money/debt motion (was 💸)
  coins: (
    <>
      <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
      <path d="M5 6.5v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5" />
      <path d="M5 11.5v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5" />
    </>
  ),
  // house — home/rentals (was 🏠)
  home: (
    <>
      <path d="M4 11.5L12 4.5l8 7" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5v-5h4v5" />
    </>
  ),
  // speech bubble — feedback/chat (was 💬)
  chat: (
    <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-7Z" />
  ),
  // warning triangle — overdue/attention (was ⚠)
  alert: (
    <>
      <path d="M12 4.5L21 19.5H3L12 4.5Z" />
      <line x1="12" y1="10" x2="12" y2="14.5" />
      <circle cx="12" cy="17" r="0.4" fill="currentColor" stroke="none" />
    </>
  ),
  // ---- Kingdom glyphs (DR-0198): faith iconography carried as reliable SVG so
  // it renders on every device — the palette is Kingdom-first, not only secular,
  // and never boxes out as tofu on COLG's older phones (was ✝ / 🔥 / 👑). ----
  // Latin cross — the cross / redemption / the Gospel
  cross: (
    <>
      <path d="M12 3.5v17" />
      <path d="M8 8.5h8" />
    </>
  ),
  // flame — Pentecost fire / the refining of the Holy Spirit (Acts 2:3)
  flame: (
    <path d="M12 3.2c.3 2.4 1.7 3.8 2.9 5.4 1 1.4 1.8 2.9 1.8 4.6a4.7 4.7 0 0 1-9.4 0c0-1 .3-1.9.9-2.7.3 1 1 1.7 1.9 2 .3-1.5.1-3-.6-4.4C11.6 6.3 12 4.6 12 3.2Z" />
  ),
  // crown — the King / His Kingdom (Revelation 19:16)
  crown: (
    <>
      <path d="M4 8l3.2 3.2L12 5l4.8 6.2L20 8l-1.6 10H5.6L4 8Z" />
      <path d="M5.6 18h12.8" />
    </>
  ),
};

export const UI_ICON_NAMES = Object.keys(ICONS);

export default function UiIcon({ name, className = '', strokeWidth = 1.9, title }) {
  const inner = ICONS[name];
  if (!inner) return null;
  return (
    <svg
      viewBox={VIEWBOX}
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      focusable="false"
      className={`inline-block shrink-0 ${className}`}
      style={{ verticalAlign: '-0.125em' }}
    >
      {title ? <title>{title}</title> : null}
      {inner}
    </svg>
  );
}
