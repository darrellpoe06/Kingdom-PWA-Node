// The banner as the Poe Properties homepage shows it. It brings the Academy's own scoped styles, without
// the full-page height and background the Academy's pages use, so the homepage around it looks as it did.
import React from 'react';
import AcademyBanner from './AcademyBanner.jsx';
import { ACADEMY_CSS } from './theme.js';

export default function HomeBanner() {
  return (
    <div className="pa" style={{ minHeight: 0, background: 'transparent', margin: '1.5rem 0', padding: '0 1rem' }}>
      <style>{ACADEMY_CSS}</style>
      <AcademyBanner />
    </div>
  );
}
