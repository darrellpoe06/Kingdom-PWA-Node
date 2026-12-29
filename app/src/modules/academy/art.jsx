import React from 'react';

export function Mark() {
  return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <path d="M2 34 28 6l18 19" fill="none" stroke="#D4AF57" strokeWidth="4" />
      <path d="M36 15 44 8l18 19" fill="none" stroke="#E0262C" strokeWidth="4" />
      <path d="M47 11V5h6v12" fill="#E0262C" />
      <path d="M23 24h4v4h-4zm6 0h4v4h-4zm-6 6h4v4h-4zm6 0h4v4h-4z" fill="#D4AF57" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <>
      <Mark />
      <span>
        <b>
          <i>Poe</i> Properties
        </b>
        <small>ACADEMY</small>
      </span>
    </>
  );
}

// Line drawing of columns, gables and towers behind the hero and the closing call.
export function Skyline() {
  return (
    <svg className="pa-arch" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M0 299h1200M40 299V180l70-55 70 55v119M70 299v-70h40v70M130 200h30v30h-30z" />
      <path d="M220 299V90h90v209M235 110h60M235 140h60M235 170h60M235 200h60M235 230h60M265 90V55" />
      <path d="M360 299V210l60-45 60 45v89M400 299v-55h40v55" />
      <path d="M500 120l100-70 100 70zM510 135h180M525 135v164M565 135v164M605 135v164M645 135v164M675 135v164M500 285h200" />
      <path d="M730 299V200l55-42 55 42v99M760 215h25v25h-25zM800 215h25v25h-25z" />
      <path d="M880 299V70l45-30 45 30v229M895 100h60M895 135h60M895 170h60M895 205h60M895 240h60" />
      <path d="M1010 299V175l75-60 75 60v124M1060 299v-65h50v65M1030 195h30v28h-30zM1110 195h30v28h-30z" />
    </svg>
  );
}

const MOTIFS = {
  column: 'M10 64h80M20 60V22M40 60V22M60 60V22M80 60V22M12 18h76L50 4z',
  house: 'M8 64h84M18 64V32L50 8l32 24v32M42 64V44h16v20M26 38h10v10H26zM64 38h10v10H64z',
  duplex: 'M4 64h92M10 64V30l20-16 20 16v34M50 30l20-16 20 16v34M24 64V48h12v16M64 64V48h12v16',
  skyline: 'M4 64h92M10 64V36h18v28M34 64V12h22v52M62 64V26h16v38M82 64V44h12v20M40 20h10M40 30h10M40 40h10',
  arch: 'M8 64h84M20 64V34a30 30 0 0 1 60 0v30M34 64V36a16 16 0 0 1 32 0v28M50 20v44',
};
export function Motif({ name }) {
  return (
    <svg viewBox="0 0 100 68" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d={MOTIFS[name] || MOTIFS.house} />
    </svg>
  );
}

const ICONS = {
  tools: 'M5 3h14v18H5zM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0',
  clock: 'M12 3a9 9 0 1 0 .1 0zM12 7v5l4 2',
  faith: 'M12 3v18M7 8h10',
};
export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

const SERIF = '"Playfair Display",Georgia,"Times New Roman",serif';
const SANS = '"DM Sans",-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

/** The book's cover, drawn: one design for every format. The same drawing is printed on the downloads. */
export function Cover({ kind }) {
  const line = (y, size, fill, words, more = {}) => (
    <text x="400" y={y} textAnchor="middle" fontSize={size} fill={fill} fontFamily={SERIF} {...more}>
      {words}
    </text>
  );
  return (
    <svg className="pa-cover-art" viewBox="0 0 800 1000" role="img" aria-label={`From Property to Prosperity by Christina Poe, LCSW: ${kind}`}>
      <rect width="800" height="1000" fill="#0B0B0C" />
      <rect x="24" y="24" width="752" height="952" fill="none" stroke="#D4AF57" strokeWidth="4" />
      <rect x="38" y="38" width="724" height="924" fill="none" stroke="#3A3222" strokeWidth="2" />
      <g transform="translate(304 76) scale(3)">
        <path d="M2 34 28 6l18 19" fill="none" stroke="#D4AF57" strokeWidth="4" />
        <path d="M36 15 44 8l18 19" fill="none" stroke="#E0262C" strokeWidth="4" />
        <path d="M47 11V5h6v12" fill="#E0262C" />
        <path d="M23 24h4v4h-4zm6 0h4v4h-4zm-6 6h4v4h-4zm6 0h4v4h-4z" fill="#D4AF57" />
      </g>
      <text x="400" y="258" textAnchor="middle" fontSize="50" fontWeight="700" fontFamily={SERIF} fill="#F5EFE0">
        <tspan fill="#E0262C" fontStyle="italic">
          Poe
        </tspan>{' '}
        Properties
      </text>
      <text x="406" y="296" textAnchor="middle" fontSize="22" letterSpacing="12" fontFamily={SANS} fill="#D4AF57">
        ACADEMY
      </text>
      <path d="M250 330h300" stroke="#D4AF57" strokeWidth="2" />
      {line(438, 76, '#F5EFE0', 'From Property', { fontWeight: 700, fontStyle: 'italic' })}
      {line(505, 54, '#F5EFE0', 'to', { fontStyle: 'italic' })}
      {line(620, 120, '#F0D489', 'Prosperity', { fontWeight: 800, fontStyle: 'italic' })}
      <path d="M140 664C300 630 470 630 660 646 500 642 320 650 140 664Z" fill="#C40F16" />
      {line(722, 28, '#CFC7B2', 'The Complete Guide to Financial Freedom,')}
      {line(760, 28, '#CFC7B2', 'Real Estate, and Generational Wealth')}
      {line(840, 34, '#F5EFE0', 'Christina Poe, LCSW')}
      <rect x="40" y="878" width="720" height="82" fill="#9E0B11" />
      <text x="405" y="930" textAnchor="middle" fontSize="30" letterSpacing="7" fontWeight="700" fontFamily={SANS} fill="#FFF8EC">
        {String(kind).toUpperCase()}
      </text>
    </svg>
  );
}
