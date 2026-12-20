// Shared presentational components — extracted from poe-financial-mvp-v28.jsx (r19)
// to end the chronic truncation problem caused by editing the 9,700-line monolith.
// These are small, stateless, rarely-changed components used across many tabs.
// See /docs/01-architecture/* for the long-term split plan.
import React, { useEffect, useRef, useState } from 'react';
import TraceableNumber from './TraceableNumber.jsx';

function MarketCard({ title, need, have }) {
  return (
    <div className="bg-white border border-[#1A1815] p-4">
      <h4 className="text-sm mb-1.5" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{title}</h4>
      <div className="text-[0.625rem] uppercase tracking-[0.2em] text-[#B85838] font-medium mt-2">Need</div>
      <p className="text-xs leading-relaxed mb-2" style={{ fontFamily: '"Fraunces", serif' }}>{need}</p>
      <div className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-medium">What Family Operating Systems has today</div>
      <p className="text-xs leading-relaxed" style={{ fontFamily: '"Fraunces", serif' }}>{have}</p>
    </div>
  );
}

function PricingTier({ name, tagline, monthly, annual, pricePrefix, features, availableNow, shipsLater, shipsTarget, bestFor, badge, replaces, highlight, community, business, onChoose }) {
  const borderClass = highlight ? 'border-[#5A6E3D] border-2' : community ? 'border-[#B85838] border-2' : business ? 'border-[#1A1815] border-2' : 'border-[#1A1815]';
  const isFree = monthly === '0';
  const buttonLabel = isFree ? 'Claim it →' : 'Subscribe →';
  const buttonColor = highlight ? 'bg-[#5A6E3D] hover:bg-[#1A1815]' : community ? 'bg-[#B85838] hover:bg-[#1A1815]' : business ? 'bg-[#1A1815] hover:bg-[#B85838]' : 'bg-[#1A1815] hover:bg-[#B85838]';
  const bullet = highlight ? 'text-[#5A6E3D]' : business ? 'text-[#1A1815]' : 'text-[#B85838]';
  // 2026-06-02 per tier-review (commits d3733f5 / 4cb55b9): a card may split its
  // features into "Available now" (verified-shipped today) and "Ships next"
  // (vision-in-build, founding-member pricing locks in now) so the price stays
  // honest about what is live. Tiers that still pass a flat `features` array
  // render the original single list. onChoose always gets a combined array.
  const allFeatures = features || [...(availableNow || []), ...(shipsLater || [])];
  return (
    <div className={`bg-white border ${borderClass} p-5`}>
      <div className="flex items-baseline justify-between gap-3 mb-2 flex-wrap">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xl" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{name}</h3>
            {badge && <span className="text-[0.5rem] uppercase tracking-[0.15em] text-white bg-[#5A6E3D] px-2 py-0.5 font-semibold whitespace-nowrap">{badge}</span>}
          </div>
          <div className="text-xs text-[#5A5751] mt-0.5">{tagline}</div>
        </div>
        <div className="text-right shrink-0">
          {isFree ? (
            <div className="text-2xl text-[#5A6E3D]" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>Free</div>
          ) : (
            <>
              <div className="text-2xl" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{pricePrefix ? <span className="text-sm text-[#5A5751] mr-1">{pricePrefix}</span> : null}${monthly}<span className="text-sm text-[#5A5751]">/mo</span></div>
              {/* DR-1144: a flat price with no yearly rate (a church) shows no yearly line rather than an invented one. */}
              {annual ? <div className="text-xs text-[#5A5751]">or ${annual}/yr</div> : null}
            </>
          )}
        </div>
      </div>
      {bestFor && (
        <div className="mb-3 text-xs leading-snug" style={{ fontFamily: '"Fraunces", serif' }}>
          <span className="uppercase tracking-[0.15em] text-[#B85838] font-semibold text-[0.625rem]">Best for </span>
          <span className="text-[#5A5751]">{bestFor}</span>
        </div>
      )}
      {replaces && (
        <div className="mb-3 px-3 py-2 bg-[#FAF8F4] border-l-2 border-[#5A6E3D]">
          <div className="text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-medium mb-0.5">Replaces</div>
          <div className="text-xs" style={{ fontFamily: '"Fraunces", serif' }}>{replaces}</div>
        </div>
      )}
      {availableNow ? (
        <>
          <div className="mt-3 text-[0.625rem] uppercase tracking-[0.2em] text-[#5A6E3D] font-semibold">Available now</div>
          <ul className="text-xs text-[#1A1815] space-y-1 mt-1">
            {availableNow.map((f, i) => <li key={i} className="flex gap-2"><span className="text-[#5A6E3D] shrink-0">✓</span><span>{f}</span></li>)}
          </ul>
          {shipsLater && shipsLater.length > 0 && (
            <>
              <div className="mt-3 text-[0.625rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold">
                {shipsTarget ? `Ships ${shipsTarget}` : 'Ships next'} <span className="normal-case tracking-normal text-[#5A5751] font-normal">· founding-member pricing locks in now</span>
              </div>
              <ul className="text-xs text-[#5A5751] space-y-1 mt-1">
                {shipsLater.map((f, i) => <li key={i} className="flex gap-2"><span className="text-[#5A5751] shrink-0">○</span><span>{f}</span></li>)}
              </ul>
            </>
          )}
        </>
      ) : (
        <ul className="text-xs text-[#1A1815] space-y-1 mt-3">
          {allFeatures.map((f, i) => <li key={i} className="flex gap-2"><span className={bullet}>·</span><span>{f}</span></li>)}
        </ul>
      )}
      {onChoose && (
        <button onClick={() => onChoose({ name, tagline, monthly, annual, features: allFeatures, replaces })} className={`mt-4 w-full text-white text-xs uppercase tracking-wider py-2.5 font-semibold ${buttonColor}`}>{buttonLabel}</button>
      )}
    </div>
  );
}

function CommunityPriorities({ moduleInterest, familyModuleInterest = null }) {
  const interests = Object.entries(moduleInterest || {}).map(([key, val]) => {
    const priority = typeof val === 'object' ? val?.priority : 'nice';
    const pts = priority === 'critical' ? 5 : priority === 'important' ? 3 : 1;
    return { key, priority, pts };
  });
  // 0077 — when the module_interest stream is live, the family aggregate is a
  // REAL cross-member count ({ votes, points }); rendered alongside "your"
  // votes so the roadmap weight shown is never a one-device mirage (DR-0076).
  const family = Object.entries(familyModuleInterest || {})
    .map(([key, agg]) => ({ key, votes: agg?.votes || 0, points: agg?.points || 0 }))
    .filter((f) => f.votes > 0)
    .sort((a, b) => b.points - a.points);
  if (interests.length === 0 && family.length === 0) return null;
  const totalPts = interests.reduce((s, i) => s + i.pts, 0);
  const labels = {
    'home-command': 'Home Command Center',
    'health-wellness': 'Health & Wellness',
    'marketplace': 'Family Operating Systems Marketplace',
    'practice-ops': 'Practice Operations',
    'marketing-growth': 'Marketing & Growth',
    'education': 'Education · Literacy Justice',
    'tutors': 'Family Operating Systems Tutors · Educator Marketplace',
    'elder-care-coord': 'Elder Care Coordination',
    'elder-marketplace': 'Elder Care · 1099 Marketplace',
    'home-legacy': 'Home Legacy Program',
    'spiritual': 'Spiritual Life',
  };
  return (
    <div className="bg-white border border-[#B85838] p-4 mb-4">
      {interests.length > 0 && (
        <>
          <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-medium mb-2">Your Priority Votes · {totalPts} total points</div>
          <div className="space-y-1.5">
            {interests.sort((a,b) => b.pts - a.pts).map(i => {
              const pct = (i.pts / 5) * 100;
              return (
                <div key={i.key}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}>{labels[i.key] || i.key}</span>
                    <span className="text-[#5A5751] uppercase tracking-wider text-[0.625rem]">{i.priority} · {i.pts}pt</span>
                  </div>
                  <div className="h-1 bg-[#E8E4DC]"><div className="h-full bg-[#B85838]" style={{ width: `${pct}%` }}></div></div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {family.length > 0 && (
        <>
          <div className={`text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-medium mb-2 ${interests.length > 0 ? 'mt-3' : ''}`}>Family Priority Votes · live across the family</div>
          <div className="space-y-1">
            {family.map(f => (
              <div key={f.key} className="flex justify-between text-xs">
                <span style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}>{labels[f.key] || f.key}</span>
                <span className="text-[#5A5751] uppercase tracking-wider text-[0.625rem]">{f.votes} vote{f.votes === 1 ? '' : 's'} · {f.points}pt</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="text-[0.625rem] text-[#5A5751] italic mt-2" style={{ fontFamily: '"Fraunces", serif' }}>
        When this is multiplied across thousands of families, the highest-weighted modules get built first. Your vote is real input on the roadmap.
      </p>
    </div>
  );
}

function ModuleCard({ moduleKey, status, title, repo, desc, features, moduleInterest, toggleModuleInterest }) {
  const [showPriority, setShowPriority] = useState(false);
  const s = { active: { label: 'Active', border: 'border-[#1A1815]', tag: 'text-[#5A6E3D]' }, planned: { label: 'Planned', border: 'border-[#E8E4DC]', tag: 'text-[#B85838]' }, vision: { label: 'Vision', border: 'border-[#E8E4DC] border-dashed', tag: 'text-[#5A5751]' } }[status];
  const interest = moduleKey && moduleInterest ? moduleInterest[moduleKey] : null;
  // Support both old format (string) and new format (object)
  const isInterested = !!interest;
  const interestPriority = typeof interest === 'object' ? interest?.priority : (interest ? 'nice' : null);
  const interestDate = typeof interest === 'object' ? interest?.signedAt : interest;
  const canSignal = status !== 'active' && moduleKey && toggleModuleInterest;

  const priorities = [
    { key: 'nice',      label: 'Nice to have',    pts: '1pt', emoji: '✓' },
    { key: 'important', label: 'Important to me', pts: '3pts', emoji: '⭐' },
    { key: 'critical',  label: 'Critical · build first', pts: '5pts', emoji: '⭐⭐' },
  ];
  const priorityInfo = priorities.find(p => p.key === interestPriority);

  return (
    <div className={`bg-white border ${s.border} p-5`}>
      <div className="flex items-baseline justify-between mb-1 gap-3">
        <span className={`text-[0.625rem] uppercase tracking-[0.2em] font-medium shrink-0 ${s.tag}`}>{s.label}</span>
      </div>
      {repo && <div className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] mb-2">{repo}</div>}
      <p className="text-sm leading-relaxed mb-3" style={{ fontFamily: '"Fraunces", serif' }}>{desc}</p>
      <ul className="text-xs text-[#5A5751] space-y-1 mb-3">
        {features.map((f, i) => (<li key={i} className="flex gap-2"><span className="text-[#B85838]">·</span><span>{f}</span></li>))}
      </ul>
      {canSignal && (
        <div className="mt-3 pt-3 border-t border-[#E8E4DC]">
          {isInterested ? (
            <div className="space-y-1.5">
              <button onClick={() => toggleModuleInterest(moduleKey, null)} className="w-full text-xs uppercase tracking-wider py-2 border border-[#5A6E3D] text-[#5A6E3D] hover:bg-[#FAF8F4]">
                {priorityInfo?.emoji || '✓'} On the list · {priorityInfo?.label || 'interested'} · since {interestDate ? new Date(interestDate).toLocaleDateString() : 'recently'}
              </button>
              <div className="flex gap-1 text-[0.625rem] uppercase tracking-wider">
                {priorities.filter(p => p.key !== interestPriority).map(p => (
                  <button key={p.key} onClick={() => toggleModuleInterest(moduleKey, p.key)} className="px-1.5 py-1 text-[#5A5751] hover:text-[#B85838]">{p.emoji} {p.label}</button>
                ))}
              </div>
            </div>
          ) : showPriority ? (
            <div className="space-y-1.5">
              <div className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] mb-1">How important is this to your family?</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                {priorities.map(p => (
                  <button key={p.key} onClick={() => { toggleModuleInterest(moduleKey, p.key); setShowPriority(false); }} className="text-xs px-2 py-2 border border-[#B85838] text-[#B85838] hover:bg-[#FAF8F4] hover:text-[#1A1815] text-left">
                    <div>{p.emoji} {p.label}</div>
                    <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751]">{p.pts} priority weight</div>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowPriority(false)} className="text-[0.625rem] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815]">× Cancel</button>
            </div>
          ) : (
            <button onClick={() => setShowPriority(true)} className="w-full text-xs uppercase tracking-wider py-2 border border-[#B85838] text-[#B85838] hover:bg-[#FAF8F4] hover:text-[#1A1815]">
              🔔 Notify me · vote on priority
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// TabScroll — the horizontal scroll container for a sub-tab strip.
//
// Every tab row MUST stay reachable on a phone-width screen. A bare
// `flex gap-1` row of `whitespace-nowrap` tabs does not shrink below its
// content, so when there are more tabs than fit it overflows the page — and
// because #264 made <main> full-width with no page-level horizontal scroll,
// that overflow (a) shoved the dark theme aside and exposed a white band on the
// right (the 2026-06-18 Projects "white void" regression) and (b) left the
// trailing tabs (Decisions / Review / Loops) with no way to scroll to them.
//
// This primitive owns ONLY the scroll + flex layout — the proven
// header/Books/Church pattern (overflow-x-auto wrapper + `flex gap-1` row),
// plus touch momentum and a thin visible scrollbar affordance (.tab-scroll).
// Accent colors stay with the caller's own <button> children, so it drops in
// without changing any tab styling. Extracted so a new sub-tab surface can't
// ship an un-scrollable strip again. `overscroll-x-contain` keeps the swipe
// from chaining to the browser's back-gesture on mobile.
//
// THE ONE tab-strip primitive (Darrell 2026-06-18): every active-underline tab
// row in the app — the main header nav he loves, Books / Church sub-navs, and
// every component sub-tab strip — routes through here, so they all inherit the
// IDENTICAL fluid right-to-left scroll/swipe (native momentum overflow + thin
// affordance + no back-gesture chaining). The tab-overflow-guard enforces it:
// a hand-rolled tab strip (bare overflow-x-auto) no longer passes.
//   - `chrome`        marks the row as fixed nav chrome (`.ts-chrome-region`
//                     zoom-caps font+box so the nav stays put while body text
//                     scales — used by the header/Books/Church navs only).
//   - `className`     extra classes for the OUTER scroll box (e.g. the header's
//                     `px-1 sm:px-6 lg:px-8` gutters, a sub-strip's `mb-3`).
//   - `rowClassName`  extra classes for the INNER flex row (e.g. the main nav's
//                     `sm:text-sm items-stretch`) — lets a caller tune sizing
//                     WITHOUT touching the scroll behavior every row shares.
//   - `label`         when set, marks the row `role="tablist"` + aria-label
//                     (pass only where the children are `role="tab"`).
//   - SHOW ALL — every buried tab, visible from the start of the group.
//
// Darrell, 2026-09-22: "All buried tabs need to be able to be seen from the
// beginning of the top tab group... make sense?" It does, and the scrolling row
// alone could not do it. A tab past the right edge is reachable only by knowing
// it is there and swiping for it — which is exactly how he lost the Voice tab
// for a day, and how every strip in this app hides its tail.
//
// So when the row ACTUALLY overflows, a "show all" control appears and unwraps
// the strip into as many lines as it needs. Nothing is hidden and nothing
// scrolls. Three properties make it safe to put on the ONE primitive rather
// than on one screen:
//   * It only appears when there is something buried. A strip that fits shows
//     no control, so no surface gains a button it does not need.
//   * The choice PERSISTS per strip, because a person who opens the drawer is
//     telling you their screen is too narrow for the default and re-collapsing
//     it on every navigation would be a small daily insult.
//   * Collapsed behaviour is unchanged, so nothing about the nav he likes moves.
function TabScroll({ children, chrome = false, className = '', rowClassName = '', label }) {
  const boxRef = useRef(null);
  const storeKey = `tabscroll:showall:${label || 'row'}`;
  const [showAll, setShowAll] = useState(() => {
    try { return localStorage.getItem(storeKey) === '1'; } catch (_) { return false; }
  });
  const [overflows, setOverflows] = useState(false);

  // MEASURED, not guessed: the control appears because this row genuinely does
  // not fit, on this screen, at this text size. A media query would be a guess
  // about width; scrollWidth is the answer.
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => setOverflows(el.scrollWidth > el.clientWidth + 4);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);

  const toggle = () => {
    setShowAll((v) => {
      const next = !v;
      try { localStorage.setItem(storeKey, next ? '1' : '0'); } catch (_) { /* private mode */ }
      return next;
    });
  };

  // THE WRAPPER MUST BE ALLOWED TO SHRINK (Darrell 2026-09-23, Fold, header
  // tucked away: "It's hard to get to the edges of the app anymore?!" and
  // "Lost the whole header?!"). This wrapper arrived with the Show-all control
  // (#1734, DR-0565) as `w-full` only. As a flex ITEM of the header's nav row
  // its min-width was `auto` -- the min-content width of a row of nowrap tabs
  // -- so at any width where the tabs did not fit, the wrapper refused to
  // shrink, the nav row grew past the viewport, and everything pinned to the
  // row's right edge (the header hideaway's own chevron, the one control that
  // brings the header back) was pushed off-screen. Measured in Chromium at the
  // Fold's 1812px: nav row 1953px wide, toggle at x=1912. `min-w-0 flex-1`
  // restores the shrink the scroll box below relies on; in a block parent the
  // pair is inert and `w-full` still fills.
  return (
    <div className="min-w-0 flex-1 w-full flex items-start gap-1">
      {/* AND SO MUST THE BOX INSIDE IT (Darrell 2026-11-12, from his phone on
          Learn, with a narrow and a wide screenshot side by side: "The less
          button is hidden on narrow screens". The wrapper above was taught to
          shrink; this box was not, and it only bites in ONE state. Collapsed,
          the box is `overflow-x-auto`, so its `min-width: auto` resolves to 0
          and it yields room to the control beside it. The moment ALL is tapped
          it becomes `overflow-visible`, `min-width: auto` reverts to MIN-
          CONTENT -- the width of the widest single chip, and on Learn that chip
          is `AI-103 - AI LEGAL BLUEPRINT: WHAT NEVER TO TELL A CHATBOT`, wider
          than a phone -- so the box refuses to shrink and pushes the `Less`
          button past the right edge. The one control that undoes the state is
          only rendered IN that state, so the row cannot be put back: the exact
          "buried control" this primitive exists to prevent, reintroduced by its
          own expanded mode. `min-w-0` holds the shrink in both states; the
          wrapping row inside still lays out at whatever width is left. */}
      <div
        ref={boxRef}
        className={`tab-scroll min-w-0 flex-1 w-full ${showAll ? 'overflow-visible' : 'overflow-x-auto'} overscroll-x-contain ${className}`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div
          className={`${chrome ? 'ts-chrome-region ' : ''}flex ${showAll ? 'flex-wrap' : ''} gap-1 text-xs ${rowClassName}`.trim()}
          role={label ? 'tablist' : undefined}
          aria-label={label}
        >
          {children}
        </div>
      </div>
      {(overflows || showAll) && (
        <button
          type="button"
          onClick={toggle}
          data-testid="tabscroll-show-all"
          aria-expanded={showAll}
          aria-label={showAll ? 'Show fewer tabs on one line' : 'Show every tab, including the ones past the edge'}
          title={showAll ? 'Back to one line' : 'Show all tabs'}
          className={`${chrome ? 'ts-chrome-region ' : ''}shrink-0 self-start min-h-[36px] px-2 py-2 text-[0.625rem] uppercase tracking-wider border border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]`}
        >
          {showAll ? 'Less' : 'All'}
        </button>
      )}
    </div>
  );
}

// NavControls — the in-app BACK / FORWARD pair, behaving like a browser.
//
// Pinned at the left of the main nav row (never scrolls with the tabs). Wired to
// useBrowserHistoryNav (lib/nav-history.js): Back = previous in-app view, Forward
// re-advances. Disabled when there's nowhere to go (no dead-ends). Kept here with
// the other stateless chrome so the one back/forward affordance is reused, not
// re-styled per surface. `chrome` opts the cluster into .ts-chrome-region so it
// stays fixed-size while body text scales (text-size scope split), matching the
// tab row it sits beside. Disabled buttons use the WCAG 1.4.3 inactive-control
// exemption; the enabled state holds AA on the cream header (#5A5751 on #FAF8F4).
function NavControls({ canGoBack, canGoForward, goBack, goForward, chrome = false }) {
  const base = 'px-2 py-2.5 text-base leading-none transition-colors focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-30 disabled:cursor-default';
  const live = 'text-[#5A5751] hover:text-[#1A1815] cursor-pointer';
  return (
    <div className={`${chrome ? 'ts-chrome-region ' : ''}flex items-stretch shrink-0 border-r border-[#E8E4DC] pr-1 mr-1`} role="group" aria-label="Page navigation">
      <button
        type="button"
        onClick={goBack}
        disabled={!canGoBack}
        aria-label="Back to previous page"
        title="Back"
        className={`${base} ${live}`}
      >
        &#8592;
      </button>
      <button
        type="button"
        onClick={goForward}
        disabled={!canGoForward}
        aria-label="Forward to next page"
        title="Forward"
        className={`${base} ${live}`}
      >
        &#8594;
      </button>
    </div>
  );
}

// The page-title header is DISPLAY CHROME (the PoeTech Standard, Darrell
// 2026-07-14): raising text size must grow the BODY copy, not the big title —
// a title that scaled with the control overran the screen. `.ts-chrome-region`
// caps this row (font + box) via zoom; at Normal it is an EXACT no-op, so
// default users are pixel-identical. Every surface that uses <SectionTitle>
// inherits the capped header for free.
function SectionTitle({ children, eyebrow }) {
  return (
    <div className="ts-chrome-region mb-5 pb-3 border-b-2 border-[#1A1815] section-title-wrapper">
      {eyebrow && <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#B85838] mb-1.5 font-semibold">{eyebrow}</div>}
      <h2 className="text-2xl sm:text-3xl leading-tight section-title-text" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}>{children}</h2>
    </div>
  );
}

function MetricCell({ label, value, sub, accent, small, trace, traceAction = null }) {
  const valueColor = accent === 'green' ? 'text-[#5A6E3D]' : accent === 'rust' ? 'text-[#B85838]' : 'text-[#1A1815]';
  const valueEl = (
    <div className={`${small ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'} ${valueColor} leading-tight`} style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}>{value}</div>
  );
  return (<div className="bg-[#FAF8F4] p-2.5 sm:p-3"><div className="text-[0.5625rem] uppercase tracking-[0.15em] text-[#5A5751] mb-1 leading-tight">{label}</div>{trace ? <TraceableNumber trace={trace} label={label} sourceAction={traceAction}>{valueEl}</TraceableNumber> : valueEl}{sub && <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] mt-0.5 leading-tight">{sub}</div>}</div>);
}

// Named exports — main file imports these explicitly.
// =============================================================================
// DmUnreadBadge — the number on the Messages TAB
// =============================================================================
// Darrell 2026-09-23, Fold screenshot: every other app in his dock carried a
// count and PoeTech carried nothing — and inside the app the Messages tab
// itself said nothing either. The launcher half is sw-door-scope.js (DR-0584);
// this is the in-app half. It listens to the one DM subscription the app-wide
// watcher owns (lib/dm-notify.js raises DM_UNREAD_EVENT on every change — the
// LifeHub tile and AppAlerts already read it the same way), and draws nothing
// until it has heard a real count. A literal number never appears here; zero
// renders nothing, so the tab reads exactly as before when there is nothing
// to say. Pure display: no fetch, no second channel.
function DmUnreadBadge() {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onUnread = (e) => {
      const n = Number(e && e.detail && e.detail.next);
      setUnread(Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
    };
    window.addEventListener('poetech:dm-unread', onUnread);
    return () => window.removeEventListener('poetech:dm-unread', onUnread);
  }, []);
  if (!unread) return null;
  const shown = unread > 99 ? '99+' : String(unread);
  return (
    <span
      data-testid="dm-unread-badge"
      aria-label={`${unread} unread ${unread === 1 ? 'message' : 'messages'}`}
      className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-[#B85838] text-white text-[0.625rem] font-semibold leading-none align-middle"
    >
      {shown}
    </span>
  );
}

export { MarketCard, PricingTier, CommunityPriorities, ModuleCard, SectionTitle, MetricCell, TabScroll, NavControls, DmUnreadBadge };
