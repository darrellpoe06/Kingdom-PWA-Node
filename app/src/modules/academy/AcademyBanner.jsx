// The homepage promotion. It sits on the Poe Properties homepage below the six portals and above the
// rentals (HomeBanner.jsx), and shows there only once the launch switch is on.
// Wide screens show the supplied artwork; narrow ones get real text that fits.
import React from 'react';
import { Wordmark } from './art.jsx';

export default function AcademyBanner({ href = '/academy/', image = '/academy/banner.jpg', onClick }) {
  return (
    <a className="pa-banner" href={href} onClick={onClick} aria-label="Explore the Academy: From Property to Prosperity">
      <img
        src={image}
        width="2000"
        height="667"
        alt="Poe Properties Academy. From Property to Prosperity: the complete guide to financial freedom, real estate and generational wealth. Explore the Academy."
      />
      <span className="pa-banner-small">
        <span className="pa-logo">
          <Wordmark />
        </span>
        <span style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: '1.75rem', lineHeight: 1.15 }}>
          From Property to <span style={{ color: 'var(--gold2)' }}>Prosperity</span>
        </span>
        <span className="pa-muted" style={{ display: 'block', margin: '.75rem 0 1.1rem' }}>
          Build wealth God’s way. Buy and manage rentals. Grow your real estate portfolio. Create a lasting legacy.
        </span>
        <span className="pa-btn pa-btn-red">Explore the Academy ›</span>
      </span>
    </a>
  );
}
