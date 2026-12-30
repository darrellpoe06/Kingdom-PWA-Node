import React, { useEffect, useState } from 'react';
import { Wordmark } from './art.jsx';
import { Go, useNav } from './nav.jsx';
import { CONTACT_EMAIL, DISCLAIMER } from './catalog.js';
import { LAUNCHED } from './launch.js';
import { ACADEMY_CSS } from './theme.js';

const NAV = [
  ['home', 'Academy Home'],
  ['courses', 'Explore Courses'],
  ['bookstore', 'Bookstore'],
  ['tools', 'Financial Tools'],
  ['login', 'Student Login'],
];

function Links() {
  const { page, mainSite } = useNav();
  return (
    <>
      {NAV.map(([to, label]) => (
        <Go key={to} to={to} aria-current={page === to ? 'page' : undefined}>
          {label}
        </Go>
      ))}
      <Go to="enroll" className="pa-btn pa-btn-red">
        Enroll Now
      </Go>
      <a className="pa-back" href={mainSite}>
        Return to Poe Properties
      </a>
    </>
  );
}

export default function AcademyShell({ children }) {
  const { page, id, mainSite } = useNav();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [page, id]);
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);
  return (
    <div className="pa">
      <style>{ACADEMY_CSS}</style>
      <a
        className="pa-skip"
        href="#pa-main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('pa-main')?.focus();
        }}
      >
        Skip to content
      </a>
      {!LAUNCHED && <div className="pa-ribbon">Private preview. Enrollment, payments and student accounts are not open.</div>}
      <header className="pa-head">
        <div className="pa-wrap pa-head-row">
          <Go to="home" className="pa-logo" aria-label="Poe Properties Academy home">
            <Wordmark />
          </Go>
          <nav className="pa-nav" aria-label="Academy">
            <Links />
          </nav>
          <button
            type="button"
            className="pa-burger focus:outline focus:outline-2"
            aria-expanded={open}
            aria-controls="pa-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true">{open ? '✕' : '☰'}</span> Menu
          </button>
        </div>
        {open && (
          <nav id="pa-drawer" className="pa-wrap pa-drawer" aria-label="Academy mobile">
            <Links />
          </nav>
        )}
      </header>
      <main id="pa-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="pa-foot">
        <div className="pa-wrap">
          <div className="pa-logo">
            <Wordmark />
          </div>
          <ul>
            <li>
              <Go to="courses">Course Catalog</Go>
            </li>
            <li>
              <Go to="bookstore">Bookstore</Go>
            </li>
            <li>
              <Go to="tools">Financial Tools</Go>
            </li>
            <li>
              <Go to="login">Student Login</Go>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}?subject=Poe%20Properties%20Academy`}>Contact Us</a>
            </li>
            <li>
              <Go to="privacy">Privacy Policy</Go>
            </li>
            <li>
              <Go to="terms">Terms and Conditions</Go>
            </li>
            <li>
              <Go to="disclaimer">Educational Disclaimer</Go>
            </li>
            <li>
              <a href={mainSite}>Return to Poe Properties</a>
            </li>
          </ul>
          <p>{DISCLAIMER}</p>
        </div>
      </footer>
    </div>
  );
}
