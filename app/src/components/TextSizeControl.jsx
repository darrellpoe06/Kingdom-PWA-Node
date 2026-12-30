// =============================================================================
// TextSizeControl — the large-print control surface (WCAG 2.1 Resize Text 1.4.4)
// =============================================================================
// A simple, obvious A / A+ / A++ / A+++ / A44 stepper that drives the shared-core
// text-size primitive (lib/text-size.js). Big tap targets, plain labels, no
// jargon — built for a non-technical, elderly reader who just wants the words
// bigger. The active step is announced for screen readers (aria-pressed), and
// the whole group is keyboard reachable.
//
// Two variants from one component:
//   variant="header" — compact, lives beside the theme swatches in the header.
//   variant="panel"  — prominent labeled card for the reading-heavy areas
//                       (The Word, Learn, Conference) and the About/Settings page.
//   variant="compact" — ONE small dropdown holding all five sizes, for the
//                       collapsed row on a phone (Darrell 2026-09-24: "can the
//                       text sizes fit in the top right corner of smaller screen
//                       or a drop down with all options?" / "Keeping the screen
//                       real-estate as clear as possible?"). A native select: the
//                       phone's own picker, keyboard and screen-reader ready.
import React from 'react';
import { useTextSize, stepTextSizeKey, DEFAULT_TEXT_SIZE } from '../lib/text-size.js';
import UiIcon from './UiIcon.jsx';
import BrandMark from './shell/BrandMark.jsx';

export default function TextSizeControl({ variant = 'header', className = '' }) {
  const [active, setSize, steps] = useTextSize();
  const isPanel = variant === 'panel';
  // THE FIXED COMFORT BAR PUBLISHES ITS HEIGHT (DR-0438). At Largest / Big
  // Print the header's comfort row becomes a fixed bottom bar (.ts-escape-hatch,
  // index.css) — and the floaters (reading pill, back-to-top, Feedback, Give)
  // sat ON it: measured 2026-09-16 at 360px, every floater overlapped the bar
  // at both sizes. The bar's real height goes out as --ts-hatch-h on <html> so
  // the floaters step above it by exactly that much; 0px whenever the row is in
  // the flow. Re-published on every size step (position flips at Largest) and
  // on every resize of the row (it wraps differently per width).
  const rootRef = React.useRef(null);
  React.useEffect(() => {
    if (isPanel || typeof document === 'undefined') return undefined;
    const bar = rootRef.current && rootRef.current.closest('.ts-escape-hatch');
    const doc = document.documentElement;
    if (!bar) return undefined;
    const publish = () => {
      const fixed = getComputedStyle(bar).position === 'fixed';
      doc.style.setProperty('--ts-hatch-h', fixed ? `${Math.round(bar.getBoundingClientRect().height)}px` : '0px');
    };
    publish();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(publish); ro.observe(bar); }
    return () => { if (ro) ro.disconnect(); doc.style.setProperty('--ts-hatch-h', '0px'); };
  }, [isPanel, active]);

  const buttons = (
    <div
      className="flex flex-wrap items-stretch gap-1"
      role="group"
      aria-label="Text size — make reading text larger"
    >
      {steps.map((s, i) => {
        const selected = active === s.key;
        // The label font is FIXED in px (a gentle step up per option, so "bigger =
        // more plusses" still reads at a glance) and deliberately does NOT scale
        // with the root multiplier — otherwise the control would compound with its
        // own setting and overflow at Largest. The page behind the control is what
        // previews the real effect; this control just stays a usable control.
        const labelPx = (isPanel ? [15, 17, 19, 21, 24] : [12, 13, 14, 15, 16])[i] || 15;
        // Header variant rides inside a `.ts-chrome-region` (the header controls
        // row, DR-0276) whose zoom would shrink a raw px label to ~6px at Big
        // Print. Dividing by --ts-chrome-scale cancels the zoom exactly — the
        // label renders at labelPx on screen at every step. Outside any capped
        // region the same formula grows the label gently with the chrome
        // multiplier (bounded ~1.9x at Big Print), never the full content scale.
        const labelSize = isPanel ? `${labelPx}px` : `calc(${labelPx}px / var(--ts-chrome-scale, 1))`;
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => setSize(s.key)}
            aria-pressed={selected}
            aria-label={`${s.name} text size${selected ? ' (current)' : ''}`}
            title={`${s.name} text`}
            className={[
              'flex items-end justify-center font-semibold leading-none rounded-md transition-all whitespace-nowrap',
              'focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]',
              // The PANEL variant's box is fixed px too (Darrell 2026-09-15, Big
              // Print on a lesson: the chips were huge). The label was already fixed;
              // the box was rem and rode the 2.75x root — 48px min-height became
              // 132px. Pixel-identical at Normal, fixed at every step, like the label.
              // The header variant keeps rem: it lives inside a .ts-chrome-region
              // whose zoom already bounds it.
              isPanel ? 'flex-1 min-w-[52px] px-[8px] py-[12px] min-h-[48px]' : 'px-2 py-1.5 min-w-[2rem] min-h-[2rem]',
              selected
                ? 'bg-[#1A1815] text-white border-2 border-[#1A1815]'
                : 'bg-white text-[#1A1815] border-2 border-[#E8E4DC] hover:border-[#1A1815]',
            ].join(' ')}
            style={{ fontSize: labelSize }}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );

  if (variant === 'compact') {
    const current = steps.find((s) => s.key === active) || steps[0];
    return (
      <label ref={rootRef} className={`flex items-center gap-1 text-[#1A1815] font-semibold ${className}`} style={{ fontSize: 'calc(12px / var(--ts-chrome-scale, 1))' }}>
        <span aria-hidden="true" className="text-[#5A5751] leading-none select-none">
          <span style={{ fontSize: '0.75em' }}>A</span>a
        </span>
        <select
          data-testid="text-size-compact"
          aria-label={`Text size — now ${current.name}`}
          value={active}
          onChange={(e) => setSize(e.target.value)}
          className="bg-white text-[#1A1815] border-2 border-[#1A1815] rounded-md px-1.5 py-1 min-h-[2rem] font-semibold focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]"
          style={{ fontSize: 'calc(13px / var(--ts-chrome-scale, 1))' }}
        >
          {steps.map((s) => (
            <option key={s.key} value={s.key} aria-label={`${s.name} text size`}>{s.label}</option>
          ))}
        </select>
      </label>
    );
  }

  if (!isPanel) {
    // Header variant: an aA icon hint + the stepper, kept tight.
    return (
      <div ref={rootRef} className={`flex items-center gap-1.5 ${className}`}>
        <span aria-hidden="true" className="text-[#5A5751] leading-none select-none hidden sm:inline" style={{ fontSize: '0.95rem' }}>
          <span style={{ fontSize: '0.7em' }}>A</span>A
        </span>
        {buttons}
      </div>
    );
  }

  // Panel variant: a labeled, prominent card for reading areas + settings.
  const current = steps.find((s) => s.key === active);
  return (
    <div className={`bg-white border-2 border-[#E8E4DC] rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
        <div>
          <div className="text-sm font-semibold text-[#1A1815]">Text size</div>
          <div className="text-xs text-[#5A5751]">Make the words bigger or smaller — your choice is saved on this device.</div>
        </div>
        <div className="text-xs font-semibold text-[#B85838] whitespace-nowrap">{current ? current.name : ''}</div>
      </div>
      {buttons}
    </div>
  );
}

// =============================================================================
// TextSizeQuick — A- / A+ on every screen, without opening the reader (DR-0724)
// =============================================================================
// Darrell 2026-09-30: "Text sizes are the main reason why I keep opening the
// reader... give an option for that on each screen even without the other
// controls... make sense?"
//
// MEASURED, not assumed: inside an open lesson the app header flows away with
// the page (DR-0652, one bar owns the top), so once he scrolls into the words
// the header's five size buttons are gone, and the lesson bar carries none.
// The only size control left on screen was inside the read-aloud panel; the
// repo's own layout probe counted mid-lesson size controls only AFTER tapping
// the reader open. So the reader became the text-size button.
//
// This pair rides beside the read-aloud button, which is already on every
// screen of the app, in the corner that is already the floaters' corner, so
// it adds no new region over the words. It walks the SAME five steps through
// the SAME store (lib/text-size.js useTextSize -> setTextSize), so the header
// row, the reader panel and this pair are one switch: change one, all reflect
// it. The reset ("A", back to Normal) shows only when the size is above
// Normal, and from 360px up (at 320px three buttons would reach the Feedback
// button, so the narrowest phones get A- / A+ only). Chrome, not reading
// text: .ts-chrome-region keeps it its Normal size at every step (DR-0438), so big text is always reversible (DR-0276 rule 3).
// 44px targets (2.75rem inside the chrome cap = 44px on screen at every step).
// `dim` mirrors the read-aloud button's idle-reveal so the pair settles back
// with it and never sits bright over the words.
export function TextSizeQuick({ dim = false, className = '' }) {
  const [active, setSize, steps] = useTextSize();
  const i = Math.max(0, steps.findIndex((s) => s.key === active));
  const current = steps[i];
  const atMin = i === 0;
  const atMax = i === steps.length - 1;
  const btn = 'w-11 h-11 flex items-center justify-center font-semibold leading-none text-[#1A1815] hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#1A1815]';
  return (
    <div
      role="group"
      aria-label={`Text size — now ${current.name}`}
      data-testid="text-size-quick"
      data-text-size-now={current.key}
      className={`ts-chrome-region flex items-center bg-white border-2 border-[#1A1815] rounded-full shadow-lg overflow-hidden transition-[opacity,transform] duration-500 hover:opacity-100 focus-within:opacity-100 ${dim ? 'opacity-40 translate-y-2' : 'opacity-100 translate-y-0'} ${className}`}
    >
      <button
        type="button"
        data-testid="text-size-quick-smaller"
        onClick={() => setSize(stepTextSizeKey(active, -1))}
        disabled={atMin}
        aria-label={atMin ? 'Smaller text (already the smallest)' : `Smaller text size (now ${current.name})`}
        title="Smaller text"
        className={`${btn} rounded-l-full`}
        style={{ fontSize: 'calc(14px / var(--ts-chrome-scale, 1))' }}
      >A−</button>
      {!atMin && (
        <button
          type="button"
          data-testid="text-size-quick-reset"
          onClick={() => setSize(DEFAULT_TEXT_SIZE)}
          aria-label={`Back to Normal text size (now ${current.name})`}
          title="Normal text"
          className={`${btn} hidden min-[360px]:flex border-x border-[#E8E4DC]`}
          style={{ fontSize: 'calc(12px / var(--ts-chrome-scale, 1))' }}
        >A</button>
      )}
      <button
        type="button"
        data-testid="text-size-quick-bigger"
        onClick={() => setSize(stepTextSizeKey(active, 1))}
        disabled={atMax}
        aria-label={atMax ? 'Bigger text (already the biggest)' : `Bigger text size (now ${current.name})`}
        title="Bigger text"
        className={`${btn} rounded-r-full`}
        style={{ fontSize: 'calc(18px / var(--ts-chrome-scale, 1))' }}
      >A+</button>
    </div>
  );
}


// THE BRAND LOCKUP, ONE DEFINITION FOR BOTH PLACES IT RIDES (DR-0640). The
// collapsed row carries it, and on a one-tab door the top row carries it too
// (components/TopNavRow.jsx). Darrell 2026-09-24, asked whether the brand
// should move to the top row or stay on the collapsed row: "Both places are
// good... why not". One component, so the two places can never drift apart in
// face, size or wrap rule. Fixed px (divided by --ts-chrome-scale), so it
// never compounds with the text-size setting.
/** A name that needs a word of explanation. PoeTech is the name; this says what it is. */
export const BRAND_EXPLAINS = Object.freeze({ PoeTech: 'Family Operating System' });

export function BrandLockup({ name = '', tagline = '', nameTestId = 'collapsed-site-name', taglineTestId = 'collapsed-site-tagline', className = '' }) {
  const n = String(name || '').trim();
  const t = String(tagline || '').trim();
  if (!n) return null;
  // WHAT THE NAME IS, BESIDE IT (Darrell 2026-12-22: "Family Operating System
  // is still capable of fitting without looking crazy... we could condense
  // more"). On a phone it takes the tagline's line; from 640 px it follows the
  // name and the tagline stays beneath.
  const explains = BRAND_EXPLAINS[n] || '';
  const small = { fontSize: 'calc(11px / var(--ts-chrome-scale, 1))' };
  return (
    <span className={`brand-lockup min-w-0 flex items-center gap-2 ${className}`}>
      <BrandMark name={n} size={28} />
      <span className="min-w-0 flex flex-col leading-tight">
      <span className="flex items-baseline gap-1.5">
      <span
        data-testid={nameTestId}
        className="text-[#1A1815] font-semibold break-words"
        style={{ fontFamily: '"Fraunces", serif', fontSize: 'calc(15px / var(--ts-chrome-scale, 1))', letterSpacing: '-0.01em' }}
      >
        {n}
      </span>
      {explains && <span data-testid="brand-explains" className="brand-explains hidden sm:inline font-semibold whitespace-nowrap" style={small}>{explains}</span>}
      </span>
      {explains && <span aria-hidden="true" className="brand-explains sm:hidden font-semibold whitespace-nowrap" style={{ fontSize: 'calc(10px / var(--ts-chrome-scale, 1))', letterSpacing: '-0.01em' }}>{explains}</span>}
      {t && (
        <span
          data-testid={taglineTestId}
          className={`uppercase text-[#B85838] font-semibold break-words ${explains ? 'hidden sm:inline' : ''}`}
          style={{ fontSize: 'calc(9px / var(--ts-chrome-scale, 1))', letterSpacing: '0.2em' }}
        >
          {t}
        </span>
      )}
      </span>
    </span>
  );
}

// =============================================================================
// TextSizeEscapeHatch — the way OUT of big text survives the header hideaway
// =============================================================================
// Darrell, 2026-08-30, at Big Print 44 on his phone: "large font block the
// ability to change it afterwards after selecting it...!!!!!!!!??????"
//
// MEASURED, not guessed (chrome-layout-probe, 360px + 412px, Big Print and
// Largest): with the header EXPANDED, five text-size controls render and all
// five are fully on screen — the DR-0276 escape hatch works. With the header
// COLLAPSED, the count is ZERO. The header hideaway unmounts the whole comfort
// row (account, voice, FONT, theme), so the escape hatch was not merely pushed
// off screen — it did not exist in the DOM. The only control left was the
// collapse chevron, which looks like a chevron, not like the way back to
// normal text.
//
// DR-0276 rule 3 says text-size controls are chrome so "big text is ALWAYS
// reversible." The hideaway broke that word: reversible only from a state the
// reader may have left. This restores it without taking the hideaway away —
// Darrell built that for dashboard room and it stays.
//
// IT USED TO RENDER NOTHING AT NORMAL, and that was a measured mistake
// (corrected 2026-09-19, DR-0524). The reasoning written here was "at 1x there
// is no trap, so a reader who tucked the top bar away for room gets exactly the
// clean surface they asked for." That is true of getting OUT of big text and
// FALSE of getting INTO it. Darrell, reading L179 on his phone with the header
// tucked away: "Can't change the text side nor etc on o cellphone reader fix
// it." Measured at 360px, mid-lesson, header collapsed, size Normal:
//
//     header EXPANDED   -> 5 text-size controls, all 5 on screen
//     header COLLAPSED  -> ZERO text-size controls in the DOM
//
// Zero is a trap whichever direction the reader wanted to go. DR-0276's rule is
// that text-size controls are chrome so the size is ALWAYS changeable; a reader
// who cannot make the words BIGGER is as stuck as one who cannot make them
// smaller. So the hatch now renders whenever the header is tucked away, at
// every size. The hideaway still hides what Darrell built it to hide — the
// account row, the voice picker, the theme swatches, the date and build lines —
// so the room he asked for is still there; one thin row is not the dashboard.
//
// At Normal it sits in the flow inside the .ts-safe-sticky header (the header
// is sticky, measured: position:sticky at top 0), and the existing index.css
// rules still take over at the sizes that trap harder — sticky at Larger, a
// fixed bottom bar at Largest and Big Print. No new layout mechanism.
// `inline` (DR-0640): on a one-tab door the row is mounted INSIDE the top nav
// row, between the back/forward pair and the header chevron, so the lone tab
// row and this row become ONE row. It then drops its own top border and takes
// the row's free width. At Largest and Big Print the index.css rule still
// lifts it out to the fixed bottom bar, exactly as before. On a phone the
// in-row order is set in index.css (.ts-hatch-inline), measured at 320 px.
export function TextSizeEscapeHatch({ collapsed, onShowHeader = null, siteName = '', siteTagline = '', inline = false, tight = false }) {
  // Read so the row re-renders on every step, and so the ts-hatch-h publisher
  // inside TextSizeControl re-measures when the position flips.
  useTextSize();
  // Only when the header is tucked away — at ANY size (see above).
  if (!collapsed) return null;
  return (
    <div data-testid="collapsed-row" className={`ts-chrome-region ts-escape-hatch bg-[#FAF8F4] ${inline ? 'ts-hatch-inline flex-1 min-w-0' : 'border-t border-[#E8E4DC]'} ${tight ? 'pp-tight px-0' : 'px-3'} py-1 flex items-center justify-end gap-2 flex-wrap`}>
      {/* THE WAY BACK FROM THE HIDEAWAY, IN WORDS, ON THE LEFT (Darrell
          2026-09-23, Fold: "Lost the whole header?!!!!!!!!!!!" / "What
          happened to the features?!"). The only control that brought the
          header back was a chevron pinned to the RIGHT of the tab row — and
          when the row overflowed the screen (DR-0577), it was off-screen.
          A way back that depends on an edge is not a way back. This row is
          the one thing that always renders while the header is tucked away,
          so the way back lives here too, as words a person can read, on the
          side the tab row never pushes off. */}
      {/* THE WAY BACK AND THE BRAND TRAVEL TOGETHER, ON THE LEFT (Darrell
          2026-09-24: "Hopefully it looks good on a smaller screen too...
          make sure"). Measured at 320 px: with the two as separate row items,
          the button wrapped alone to the RIGHT. One left-anchored group keeps
          the way back on the left at every width, the lockup beside it (or
          just under it on the narrowest phones). */}
      <div data-testid="collapsed-left-group" className="mr-auto flex-1 flex items-center gap-x-1.5 sm:gap-x-2 gap-y-1 flex-wrap min-w-0">
      {onShowHeader && (
        <button
          type="button"
          onClick={onShowHeader}
          data-testid="show-full-header"
          aria-label="Show the full header (name, account, voice, font, theme controls)"
          className={`flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white font-semibold whitespace-nowrap focus:outline focus:outline-2 focus:outline-[#B85838]`}
          style={{ fontSize: 'calc(11px / var(--ts-chrome-scale, 1))' }}
        >
          <UiIcon name="chevronDown" /> <span className={`hidden ${tight ? 'min-[840px]:inline' : 'sm:inline'}`}>Show header</span><span className={tight ? 'min-[840px]:hidden' : 'sm:hidden'}>Header</span>
        </button>
      )}
      {/* THE DOOR'S NAME STAYS ON THE ROW (Darrell 2026-09-23, same sitting,
          with the header tucked away on the church door: "I believe we can
          still say the site's names when the header is hidden... still in the
          space available"). The wordmark left with the header; this row has
          the room, so the name the person opened rides here, in the same
          face the header uses for it. Fixed px like the row's other words,
          so it never compounds with the text-size setting. */}
      {/* THE WHOLE BRAND, NOT A BLAND WORD (Darrell 2026-09-24, a screenshot
          of this row beside the header lockup: "make the short tab fit this in
          that space... to promote what it is... Currently it shows a bland
          PoeTech" / "Next to show header"). The row carries the header's own
          lockup: the name in its display face, the tagline in its small
          uppercase accent beneath. The name WRAPS rather than cuts off mid-word
          (the 2026-07-06 rule for the header name). Fixed px like the row's
          other words, so it never compounds with the text-size setting. */}
      <BrandLockup name={siteName} tagline={siteTagline} />
      </div>
      {/* Plain words, not an icon: the reader who needs this is the reader who
          could not find it. Fixed px (like the control's own labels) so the
          way out never compounds with the setting it undoes. */}
      {/* ON A PHONE, ONE DROPDOWN IN THE CORNER (Darrell 2026-09-24: "can the
          text sizes fit in the top right corner of smaller screen or a drop
          down with all options?" / "Keeping the screen real-estate as clear as
          possible?"). Below 640 px the five buttons took a line of their own;
          the dropdown holds all five in one control beside the way back. From
          640 px up the full row fits and stays. */}
      {/* `tight` (2026-12-28, Darrell: "a lot of space at the top"): Poe Properties' name, the way back, the sizes and the way
          out share one bar, so below 1100 px the sizes are the same dropdown a phone has. */}
      <div className={`${tight ? 'min-[1100px]:hidden' : 'sm:hidden'} [&_label>span]:hidden`}>{/* the two small letters beside the menu give their room to the name */}
        <TextSizeControl variant="compact" />
      </div>
      <div className={`hidden ${tight ? 'min-[1100px]:flex' : 'sm:flex'} items-center gap-2`}>
        <span className="text-[#5A5751] font-semibold whitespace-nowrap" style={{ fontSize: 'calc(11px / var(--ts-chrome-scale, 1))' }}>
          Text size
        </span>
        <TextSizeControl variant="header" />
      </div>
    </div>
  );
}
