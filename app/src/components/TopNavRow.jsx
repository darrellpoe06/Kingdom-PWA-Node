// =============================================================================
// TopNavRow: the family shell's top nav row, and the one-tab door's brand row
// =============================================================================
// Darrell 2026-09-24, on his Fold (1812 px) in The Love Corner with the header
// tucked away: "Why does the Church tab space need that? Can we save even more
// space if not... can we add another Love Corner etc tag in the space? Make
// sense?" And, asked whether the brand should then leave the collapsed row:
// "Both places are good... why not".
//
// MEASURED before the change, in Chromium, on /?lovecorner=1&view=church with
// the header collapsed: the top nav row held the back/forward pair, ONE tab
// ("Church"), and the chevron, with the rest of a full-width row empty. The
// Church sub-strip right under it already says where you are, so that row
// named the page twice and spent 39-43 px doing it.
//
// So when the tab list holds exactly ONE tab (the church door filters every
// other tab away, poe-financial-mvp-v28.jsx), the row stops being a tab row:
//   * back/forward stays on the left and the header chevron on the right;
//   * the lone tab is not drawn. Screen readers still hear where they are
//     (an sr-only "Church" marked aria-current="page");
//   * at Normal, Large and Larger the collapsed row (Show header, the brand
//     lockup, text size) sits INSIDE this row, so the two rows become one;
//   * at Largest and Big Print that collapsed row is the fixed bottom bar
//     (DR-0438, index.css) and leaves the row, so the row carries the brand
//     lockup of its own. That is the "both places": the top of the screen and
//     the bottom bar, each with the brand;
//   * with the header open, the header's own wordmark is right above, and the
//     row carries the lockup too, as he asked.
// Every other shell (many tabs) renders exactly the row it rendered before.
import AppMapButton from './shell/AppMapButton.jsx';
import React from 'react';
import { TabScroll, NavControls } from './shared.jsx';
import UiIcon from './UiIcon.jsx';
import { BrandLockup } from './TextSizeControl.jsx';

// The one tab, when the list holds exactly one (separators excluded); else null.
export function loneTab(children) {
  const tabs = React.Children.toArray(children).filter((c) => React.isValidElement(c) && c.key !== '.$sep');
  return tabs.length === 1 ? tabs[0] : null;
}

// THE PICTURE STAYS WHEN THE HEADER IS TUCKED AWAY (DR-1600). Darrell's
// 2026-11-19 tablet screenshot was the collapsed header: "Show header", the
// brand, Text size, and no picture, because the account lived only in the open
// header. `account` (the shell's HeaderAuthButton in its compact form) rides
// this row, right of the tabs and left of the chevron, ONLY while collapsed;
// open, the header carries it at its own top right. This row never moves to
// the bottom bar at Largest or Big Print, so the picture stays at the top at
// every text size.
export default function TopNavRow({ hatch = null, navHistory = {}, collapsed = false, onToggleHeader, brandName = '', brandTagline = '', home = null, tabsHidden = false, account = null, map = null, children }) {
  // `ml-auto`: from `lg` the sidebar carries the tabs and the strip steps aside,
  // so nothing in this row grows; measured at 1812px the chevron sat at x=377.
  // The account takes the slack, so it and the chevron hold the right edge.
  const acct = collapsed && account ? <div data-testid="top-nav-account" className="ml-auto shrink-0 self-center px-1">{account}</div> : null;
  const lone = loneTab(children);
  // Learn and the Institute as tabs of their own in the strip (Darrell
  // 2026-11-26: one click). The quick links of the reader's own gated groups
  // (lib/nav-items NAV_QUICK_LINKS), so a door without Church shows neither.
  const quickLinks =
    map && typeof map.onNavigate === 'function' && Array.isArray(map.groups) ? map.groups.flatMap((g) => (Array.isArray(g.links) ? g.links : [])) : [];
  // ONE WAY BACK PER PHONE ROW (DR-0640). When the collapsed row sits inside
  // the one-tab row, its "Show header" button and this chevron do the same
  // thing side by side. Measured at 320 px: with both, "Show header" and the
  // size dropdown could not share a line (220 px needed, 187 px free) and the
  // merged row came out TALLER than the two rows it replaced. Below 640 px, in
  // that one state and only while the collapsed row is IN the row (not at
  // Largest or Big Print, where it is the bottom bar), the chevron yields to
  // the words, the way back DR-0577 asked for (index.css). Everywhere else it
  // stays.
  const chevronYields = !!lone && collapsed;
  const chevron = (
    // HEADER HIDEAWAY toggle: pinned to the right of the row so it is ALWAYS
    // visible (it never scrolls with the tabs). One tap hides the whole top
    // chrome for max room; one tap brings it back. Points UP to tuck away and
    // DOWN to bring back. The color is a chrome token (#5A5751, 5.9:1 on the
    // bar, remapped to #888888 on midnight); the icon inherits it.
    <button
      type="button"
      onClick={onToggleHeader}
      aria-expanded={!collapsed}
      aria-label={collapsed ? 'Show the full header (date, account, voice, font, theme controls)' : 'Hide the top bar — keep only the tabs for more room'}
      title={collapsed ? 'Show the full header' : 'Hide the top bar (keep tabs)'}
      className={`${chevronYields ? 'one-tab-chevron-yields ' : ''}ts-chrome-region shrink-0 self-stretch px-2.5 sm:px-3 flex items-center justify-center border-l border-[#E8E4DC] text-[#5A5751] hover:text-[#1A1815] hover:bg-[#E8E4DC] focus:outline focus:outline-2 focus:outline-[#B85838]`}
    >
      <UiIcon name={collapsed ? 'chevronDown' : 'chevronUp'} className="text-base" />
      <span className="sr-only">{collapsed ? 'Show header' : 'Hide header'}</span>
    </button>
  );
  const back = (
    <div className="pl-1 sm:pl-6 lg:pl-8 flex items-stretch">
      {/* The menu: everywhere the reader can go, as the Love Corner has it (DR-1627). */}
      <AppMapButton map={map} />
      <NavControls chrome {...navHistory} />
    </div>
  );

  if (!lone) {
    // THE reference tab row Darrell loves ("easy and fluid," "classy"): ONE
    // flat row of every top-level surface through the shared <TabScroll>
    // (`chrome` = .ts-chrome-region caps it while body text scales). A 6-area
    // cluster nav was tried (#381) and reverted 2026-06-26: grouping the
    // familiar tabs read as "lost the tabs". Back/Forward stay pinned left,
    // never scrolling away (lib/nav-history.js). Unchanged by DR-0640.
    return (
      <>
        {hatch}
        <nav className="border-t border-[#E8E4DC]">
          <div className="flex items-stretch">
            {back}
            {/* THE SIDEBAR CARRIES THE TABS AT LAPTOP WIDTH (DR-1046, Phase 2):
                with `tabsHidden` the strip steps aside from `lg` up, where
                components/shell/SideNav.jsx draws the same list beside the
                page; back/forward, the opener and the chevron keep the row.
                Below `lg` nothing changes: the flat row Darrell loves is the
                nav on every phone and tablet. */}
            <div data-testid="top-nav-tabs" className={`min-w-0 flex-1 flex items-stretch ${tabsHidden ? 'lg:hidden' : ''}`}>
              <TabScroll chrome className="pr-1 sm:pr-6 lg:pr-8 min-w-0 flex-1" rowClassName="sm:text-sm items-stretch">
                {children}
              </TabScroll>
            </div>
            {/* LEARN AND THE INSTITUTE, ALWAYS IN VIEW (Darrell 2026-11-26: "one
                click"). Pinned beside the strip, not inside it: at the end of
                ~35 scrolling tabs they sat off-screen (measured at 800px), and
                a door you must scroll to find is not one click. The strip's
                own order is unchanged. From lg the sidebar carries them.
                THEY HOLD THEIR SIZE LIKE THE TABS DO (Darrell 2026-12-19, Fold,
                A++: "Why does the Bible and other tabs push out the other
                one"). This group was the one part of the row WITHOUT the
                chrome cap (.ts-chrome-region) and the strip's type size, so it
                ran 16px at Normal and grew with the reading text while the
                tabs beside it held. Measured at 673px: at A++ it took 285px
                and left the strip 166px; at Big Print it took 461px, the strip
                got 0px and the page overflowed. Same cap and the same
                text-xs/sm:text-sm as the strip, so the two read as one row. */}
            {quickLinks.length > 0 && (
              <div data-testid="top-nav-quick" className={`ts-chrome-region hidden sm:flex shrink-0 items-stretch text-xs sm:text-sm border-l border-[#E8E4DC] ${tabsHidden ? 'lg:hidden' : ''}`}>
                {quickLinks.map((q) => {
                  const on = map.view === q.view && map.churchView === q.churchView;
                  return (
                    <button
                      key={`q-${q.key}`}
                      type="button"
                      data-testid={`top-nav-quick-${q.key}`}
                      title={q.title}
                      aria-current={on ? 'page' : undefined}
                      onClick={() => map.onNavigate(q.view, null, q.churchView)}
                      className={`px-2.5 sm:px-3 py-2.5 whitespace-nowrap border-b-2 transition-colors focus:outline focus:outline-2 focus:outline-[#B85838] ${on ? 'border-[#B85838] text-[#1A1815] font-medium' : 'border-transparent text-[#5A5751] hover:text-[#1A1815]'}`}
                    >
                      {q.words}
                    </button>
                  );
                })}
              </div>
            )}
            {/* THE OPENERS LEFT THIS ROW (Darrell 2026-10-21: "The Garage Door
                will get pressed accidentally move it to the open space in the
                header"). The garage and the household openers now sit in the
                header's own row (components/OpenerButton.jsx,
                components/GarageHeaderButton.jsx, mounted by the shell beside
                the bell), away from the tabs a thumb scrolls through. */}
            {acct}
            {chevron}
          </div>
        </nav>
      </>
    );
  }

  const label = lone.props && lone.props.children;
  return (
    <nav className="border-t border-[#E8E4DC]" aria-label="Main">
      <div data-testid="one-tab-brand-row" className="flex items-stretch">
        {back}
        <span data-testid="one-tab-current" className="sr-only" aria-current="page">{label}</span>
        {/* The row's own lockup. With the collapsed row inside this row it
            would say the name twice side by side, so it yields to it there
            (.one-tab-brand--float, index.css) and returns at Largest and Big
            Print, when the collapsed row has moved to the bottom bar. */}
        <div data-testid="one-tab-brand" className={`${collapsed ? 'one-tab-brand--float ' : 'flex '}ts-chrome-region flex-1 min-w-0 items-center px-3 py-1`}>
          <BrandLockup name={brandName} tagline={brandTagline} nameTestId="top-brand-name" taglineTestId="top-brand-tagline" />
        </div>
        {collapsed && hatch && React.isValidElement(hatch) ? React.cloneElement(hatch, { inline: true }) : null}
        {/* THE WAY HOME (Darrell 2026-10-02, in the Love Corner door with his
            tabs gone: "They only let me go back when I push a certain
            button... it wasn't obvious!!!!!"). The church door is church-only
            by design (DR-0640); a family member who lands here still owns the
            whole PoeTech app, so the brand row names the way back to it in
            words, not a chevron. Rendered only when the shell passes `home`
            (a family member on the church door); a church member never sees
            it. */}
        {/* QUIETER ON A CHURCH-BRANDED APP (Darrell 2026-11-11, a Love Corner
            screenshot with POETECH APP beside the church's own lockup:
            "PoeTech is not supposed to be that obvious on the Love Corner
            App... put the connection somewhere else not as prominent as it
            is"). It is NOT removed — the 2026-10-02 complaint above is the
            reason it exists, and removing it would re-create that. It now
            rides the EXPANDED header only, so the church app's always-visible
            chrome carries the church's name and not the platform's, and a
            family member is still one tap (Show header) from the way back. */}
        {home && home.href && !collapsed ? (
          <a
            href={home.href}
            data-testid="one-tab-way-home"
            className="ts-chrome-region shrink-0 self-stretch px-3 flex items-center gap-1 border-l border-[#E8E4DC] text-[0.625rem] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] hover:bg-[#E8E4DC] focus:outline focus:outline-2 focus:outline-[#B85838] whitespace-nowrap"
            title={home.title || `Open ${home.label}`}
          >
            {home.label} <span aria-hidden="true">→</span>
          </a>
        ) : null}
        {acct}
        {chevron}
      </div>
    </nav>
  );
}
