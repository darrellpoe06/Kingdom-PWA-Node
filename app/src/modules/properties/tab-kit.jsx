// =============================================================================
// tab-kit — the three small pieces every door tab is drawn with
// =============================================================================
// Lifted out of DoorTabs.jsx unchanged (DR-2114) so a tab can live in its own
// file and still look like its neighbors: one button, one card, one empty line.
// =============================================================================
import React from 'react';

export const Btn = ({ children, onClick, tone = 'ghost', disabled, ...rest }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40 ${
      tone === 'primary'
        ? 'bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]'
        : 'bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]'
    }`}
    {...rest}
  >
    {children}
  </button>
);

export const Card = ({ title, children, right }) => (
  <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
    {(title || right) && (
      <div className="flex items-baseline justify-between gap-3 mb-2">
        {title && <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50]">{title}</h3>}
        {right}
      </div>
    )}
    {children}
  </section>
);

export const Empty = ({ children }) => <p className="text-[0.8125rem] text-[#6B665E] leading-relaxed">{children}</p>;
