import React from 'react';

/** The Institute's drawn mark: an open Bible under a cap, in laurel. Drawn, not generated. */
export function InstituteArt({ className = '' }) {
  return (
    <svg viewBox="0 0 160 120" className={`lc-inst-svg ${className}`} aria-hidden="true" focusable="false">
      <g className="lc-laurel" fill="none" strokeWidth="2.2" strokeLinecap="round">
        <path d="M22 96c-10-10-12-28-4-42" />
        <path d="M18 90c-6-2-10-7-11-13" />
        <path d="M19 78c-6-1-10-6-11-12" />
        <path d="M22 66c-5-2-8-7-8-13" />
        <path d="M138 96c10-10 12-28 4-42" />
        <path d="M142 90c6-2 10-7 11-13" />
        <path d="M141 78c6-1 10-6 11-12" />
        <path d="M138 66c5-2 8-7 8-13" />
      </g>
      <path className="lc-page" d="M34 92c14-8 30-8 46-2 16-6 32-6 46 2V46c-14-8-30-8-46-2-16-6-32-6-46 2z" />
      <path className="lc-spine" d="M80 44v46" />
      <g className="lc-lines" strokeLinecap="round" strokeWidth="2">
        <path d="M42 56h28M42 64h28M42 72h22M90 56h28M90 64h28M90 72h22" />
      </g>
      <path className="lc-ribbon" d="M80 44l6 10-6 8-6-8z" />
      <path className="lc-cap" d="M80 8L44 24l36 16 36-16z" />
      <path className="lc-capband" d="M58 30v12c0 6 44 6 44 0V30" />
      <path className="lc-tassel" d="M116 24v18" strokeWidth="2" strokeLinecap="round" />
      <circle className="lc-tassel-end" cx="116" cy="44" r="3" />
    </svg>
  );
}
