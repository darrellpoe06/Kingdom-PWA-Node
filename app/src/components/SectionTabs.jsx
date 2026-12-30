// =============================================================================
// SectionTabs — the "sliding tabs" feel, INSIDE a tab (no more long scroll)
// =============================================================================
// Darrell, 2026-07-04: "let's use the sliding tabs for all tabs instead of a long
// scroll on any tab, I love how it flows and you feel like you can get where you
// want." The top nav already slides (the header tab strip); this brings that same
// motion DOWN into a single tab's body — a long vertical surface becomes a row of
// swipeable section tabs with one section shown at a time, so you jump straight to
// the part you want instead of scrolling past everything else.
//
// Built on the SAME primitive the top nav uses — <TabScroll> (components/shared.jsx)
// — so the strip scrolls/swipes identically (native touch momentum, thin scrollbar
// only when it overflows) and the active underline matches (rust border-b-2). No new
// scroll behavior invented; the guarded, proven one is reused. Icons are <UiIcon>
// (bundled SVG, never emoji); every size is rem so the large-print control scales it.
//
// A11y: a real WAI-ARIA tablist — role tablist/tab/tabpanel, aria-selected,
// aria-controls, roving tabindex, and Arrow/Home/End keyboard navigation (an
// improvement over the top nav, which has none). Only the active panel is mounted,
// so a heavy section (a fetch, a chart) does its work only when you open it.
//
// Reusable by design: pass a `sections` array of { id, label, icon?, render }. The
// optional `explain` (what the area is, what to do there, when it is
// complete) shows under the strip for the open area, and `done: true` marks
// the tab complete with a check (an image with a name, never text — a tab's
// text stays its label). `detail` is the honest count beside the explain
// line ("3 of 30 hours"). (DR-0355: explain each area; show it complete.)
// Admin report is the first surface to adopt it; other long tabs follow the same call.
//
// THE THIRD ROW (Darrell 2026-07-05: "we need a 3rd row of sliding tabs if that
// tab scrolls really long — users will never read down that low; we want fully
// viable systems that seem intuitive"). When a SECOND-row section's panel is still
// a multi-screen scroll, nest another SectionTabs inside it with variant="sub".
// The sub variant renders as a compact chip row (active = ink pill) instead of a
// third identical underline strip, so the eye reads the hierarchy: nav slides,
// section slides, sub-section slides — and no panel is ever a long read-down.
// Same TabScroll primitive, same tablist a11y, same lazy panel mount.
// =============================================================================
import React, { useState, useRef, useCallback, useEffect } from 'react';
import UiIcon from './UiIcon.jsx';
import { TabScroll } from './shared.jsx';
import { subscribeSurfaceHome, takePendingSurfaceHome } from '../lib/surface-home.js';

export default function SectionTabs({
  sections = [],
  ariaLabel = 'Sections',
  defaultId = null,
  idBase = 'sect',
  variant = 'section', // 'section' (2nd row, underline) | 'sub' (3rd row, chips)
  // Optional CONTROLLED mode (DR-0344): a parent may drive the active tab
  // (activeId) and hear changes (onActiveChange) so a panel can send the
  // reader to a sister tab ("Open Training"). Uncontrolled by default.
  activeId = null,
  onActiveChange = null,
  // Optional control that rides at the END of the tab row instead of taking a
  // row of its own (Darrell 2026-09-24, of "Try the Life Hub" alone on a full
  // line: "taking up a lot of space... why?!"). The tabs keep the room and
  // scroll; the control never shrinks.
  trailing = null,
  // A class for the strip's wrapper (DR-1171: the TLC door hides its strip
  // below `sm`, where a bottom bar drives the same active id). The tablist
  // stays in the DOM and keyboard-reachable; only its box is styled.
  stripClassName = '',
  // A row of QUICK LINKS may have NO current tab (DR-1233: the Learn course
  // chips before any course is chosen, and the chips of courses that only
  // SERVE a department, none of which is the open one). Opt-in: with it, a
  // controlled activeId that matches no section selects nothing instead of
  // falling back to the first chip, and no panel renders. Off by default so
  // every existing caller keeps its first-tab fallback.
  allowNone = false,
  // Extra classes for every tab button (e.g. a taller touch target on a chip
  // row that is tapped from a phone). Appended after the variant's own.
  chipClassName = '',
}) {
  const valid = sections.filter(Boolean);
  const [activeState, setActiveState] = useState(() => {
    if (defaultId && valid.some((s) => s.id === defaultId)) return defaultId;
    return valid.length ? valid[0].id : null;
  });
  const active = activeId != null && (allowNone || valid.some((s) => s.id === activeId)) ? activeId : activeState;
  // A TAB TAP IS A VISIT TO THIS SURFACE'S FRONT PAGE (DR-1718). Tapping the tab
  // you are already on bails out of the shell's render, so the strip kept the
  // section the reader had wandered to -- "Records?!!!!!!!" was My Record doing
  // exactly what Learn did. This is the one place 57 surfaces share, so they are
  // all answered here. Only the OPEN surface is mounted, so the ask never
  // reaches another tab's strip. A controlled strip (activeId) is untouched:
  // its owner drives it, and resetting our unused inner state changes nothing.
  useEffect(() => {
    const home = () => setActiveState(defaultId && valid.some((s) => s.id === defaultId) ? defaultId : valid.length ? valid[0].id : null);
    const off = subscribeSurfaceHome(home);
    if (takePendingSurfaceHome()) home();
    return off;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultId, valid.map((s) => s.id).join('|')]);
  const setActive = useCallback(
    (id) => {
      setActiveState(id);
      if (onActiveChange) onActiveChange(id);
    },
    [onActiveChange]
  );
  const btnRefs = useRef({});

  // Arrow / Home / End move focus AND selection along the strip (roving tabindex).
  const onKeyDown = useCallback(
    (e) => {
      if (!valid.length) return;
      const focused = valid.findIndex((s) => btnRefs.current[s.id] && btnRefs.current[s.id] === e.currentTarget);
      const idx = focused >= 0 && valid[focused].go ? focused : valid.findIndex((s) => s.id === active);
      if (idx < 0 && !allowNone) return;
      let next = null;
      // With nothing selected (allowNone), Right/Down go to the first chip and
      // Left/Up to the last, so the keyboard still reaches every link.
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = idx < 0 ? valid[0] : valid[(idx + 1) % valid.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = idx < 0 ? valid[valid.length - 1] : valid[(idx - 1 + valid.length) % valid.length];
      else if (e.key === 'Home') next = valid[0];
      else if (e.key === 'End') next = valid[valid.length - 1];
      if (next) {
        e.preventDefault();
        // A tab that opens another page (`go`) is only focused by the arrows; Enter or a tap opens it.
        if (!next.go) setActive(next.id);
        const el = btnRefs.current[next.id];
        if (el && el.focus) el.focus();
      }
    },
    [active, valid, setActive, allowNone]
  );

  if (!valid.length) return null;
  const current = valid.find((s) => s.id === active) || (allowNone ? null : valid[0]);
  const sub = variant === 'sub';

  const strip = (
    <TabScroll
      label={ariaLabel}
      rowClassName={sub ? 'items-center gap-1.5 py-0.5' : 'items-center gap-1 px-1'}
      className={sub ? '' : 'bg-[#E8E4DC] rounded-xl'}
    >
      {valid.map((s, i) => {
        const on = !!current && s.id === current.id;
        // Roving tabindex still needs ONE reachable stop when nothing is
        // selected: the first chip takes it.
        const stop = on || (!current && i === 0);
        // Sub (3rd-row) tabs are chips — active fills with ink — so a nested
        // strip never reads as a duplicate of the underline row above it.
        // THE HERITAGE TRAY (DR-1046): the section row is a soft tray of pill
        // tabs (the selected one filled in the house ink, which the themes
        // remap — forest on Heritage); the sub row stays chips, now rounded.
        // Roles, ids, keyboard order and the done mark are unchanged.
        const cls = sub
          ? `px-2.5 py-1.5 min-h-[36px] whitespace-nowrap text-[0.6875rem] uppercase tracking-wider border rounded-full transition-colors focus:outline focus:outline-2 focus:outline-[#B85838] inline-flex items-center gap-1.5 ${on ? 'poe-selected bg-[#1A1815] border-[#1A1815] text-white font-medium' : 'bg-transparent border-[#C9BFA8] text-[#5A5751] hover:text-[#1A1815] hover:border-[#1A1815]'}`
          : `px-3 py-2 my-1 whitespace-nowrap rounded-lg transition-colors focus:outline focus:outline-2 focus:outline-[#B85838] inline-flex items-center gap-1.5 text-sm ${on ? 'poe-selected bg-[#1A1815] text-white font-medium' : 'text-[#5A5751] hover:text-[#1A1815] hover:bg-white'}`;
        const btnCls = chipClassName ? `${cls} ${chipClassName}` : cls;
        return (
          <React.Fragment key={s.id}>
          {/* An optional heading inside the strip: a door that separates its office tools names them (TLC). */}
          {s.groupStart ? <span role="presentation" className="shrink-0 mx-1 pl-3 border-l border-[#C9BFA8] text-[0.625rem] uppercase tracking-wider font-semibold text-[#5A5751] whitespace-nowrap">{s.groupStart}</span> : null}
          <button
            type="button"
            ref={(el) => {
              btnRefs.current[s.id] = el;
            }}
            role="tab"
            id={`${idBase}-tab-${s.id}`}
            aria-selected={on}
            aria-controls={`${idBase}-panel-${s.id}`}
            tabIndex={stop ? 0 : -1}
            onClick={() => (s.go ? s.go() : setActive(s.id))}
            onKeyDown={onKeyDown}
            className={btnCls}
          >
            {s.icon ? <UiIcon name={s.icon} /> : null}
            {s.label}
            {s.done === true ? (
              <span
                role="img"
                aria-label="complete"
                title="Complete"
                className={`inline-flex items-center justify-center w-4 h-4 rounded-full ${on ? 'bg-white text-[#1A1815]' : 'bg-[#5A6E3D] text-white'}`}
              >
                <UiIcon name="check" className="w-3 h-3" />
              </span>
            ) : null}
          </button>
          </React.Fragment>
        );
      })}
    </TabScroll>
  );

  return (
    <div className={sub ? 'space-y-3' : 'space-y-4'}>
      {stripClassName ? (
        <div className={stripClassName}>
          {trailing ? (
            <div className="flex items-center gap-2" data-testid={`${idBase}-tab-row`}>
              <div className="min-w-0 flex-1">{strip}</div>
              <div className="shrink-0">{trailing}</div>
            </div>
          ) : (
            strip
          )}
        </div>
      ) : trailing ? (
        <div className="flex items-center gap-2" data-testid={`${idBase}-tab-row`}>
          <div className="min-w-0 flex-1">{strip}</div>
          <div className="shrink-0">{trailing}</div>
        </div>
      ) : (
        strip
      )}
      {current && current.explain ? (
        <p
          id={`${idBase}-explain-${current.id}`}
          className="text-[0.6875rem] text-[#5A5751] leading-relaxed flex flex-wrap items-baseline gap-x-2"
          aria-live="polite"
        >
          <span>{current.explain}</span>
          {current.done === true ? (
            <span className="font-semibold text-[#3F5226]">Complete{current.detail ? ` · ${current.detail}` : ''}</span>
          ) : current.detail ? (
            <span className="text-[#8A857C]">{current.detail}</span>
          ) : null}
        </p>
      ) : null}
      {current ? (
        <div role="tabpanel" id={`${idBase}-panel-${current.id}`} aria-labelledby={`${idBase}-tab-${current.id}`} tabIndex={0} className="focus:outline-none">
          {current.render()}
        </div>
      ) : null}
    </div>
  );
}
