import React, { useCallback, useEffect, useState } from 'react';
import { NavContext } from './nav.jsx';
import { parsePath, pathFor, OPEN_PAGES } from './routes.js';
import { ACADEMY_CSS } from './theme.js';
import AcademyShell from './AcademyShell.jsx';
import AcademyHome from './AcademyHome.jsx';
import CoursePage from './CoursePage.jsx';
import AcademyBanner from './AcademyBanner.jsx';
import * as P from './pages.jsx';
import AdminScreen from './AdminScreen.jsx';
import Tool from './Tools.jsx';
import Enroll from './Enroll.jsx';
import { courseById } from './catalog.js';
import { keepAdClick, track } from './pixel.js';
import { Dashboard, Lesson } from './Learn.jsx';
import { Verify } from './Assess.jsx';
import { Login, Register, Reset, Account } from './Account.jsx';

const TITLES = {
  home: '',
  courses: 'Courses',
  bookstore: 'Bookstore',
  tools: 'Financial Tools',
  tool: 'Tool',
  free: 'Start Free',
  enroll: 'Enroll',
  login: 'Student Login',
  register: 'Create Account',
  reset: 'Password',
  account: 'My Account',
  dashboard: 'My Courses',
  lesson: 'Lesson',
  verify: 'Verify a Certificate',
  admin: 'Administration',
  privacy: 'Privacy Policy',
  terms: 'Terms',
  disclaimer: 'Educational Disclaimer',
  banner: 'Banner Preview',
};

function Screen({ page, id }) {
  if (page === 'course') {
    const c = courseById(id);
    return c ? <CoursePage course={c} /> : <P.Courses />;
  }
  if (page === 'enroll') return <Enroll />;
  if (page === 'dashboard') return <Dashboard />;
  if (page === 'lesson') return <Lesson />;
  if (page === 'admin') return <AdminScreen />;
  if (page === 'banner')
    return (
      <section className="pa-sec">
        <div className="pa-wrap">
          <p className="pa-demo" style={{ marginBottom: '1.5rem' }}>
            Preview of the homepage banner. It is not on the live homepage.
          </p>
          <AcademyBanner />
        </div>
      </section>
    );
  const Map = {
    courses: P.Courses,
    bookstore: P.Bookstore,
    tools: P.Tools,
    tool: Tool,
    free: P.Free,
    login: Login,
    register: Register,
    reset: Reset,
    account: Account,
    verify: Verify,
    privacy: P.Privacy,
    terms: P.Terms,
    disclaimer: P.Disclaimer,
  };
  const C = Map[page] || AcademyHome;
  return <C />;
}

// Without the preview only the account pages exist; every other address is the holding page, however it was reached.
export default function AcademyApp({ preview = true, holding = null }) {
  const [at, setAt] = useState(() => parsePath(window.location.pathname));
  useEffect(() => {
    const pop = () => setAt(parsePath(window.location.pathname));
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const go = useCallback((page, id = '') => {
    window.history.pushState(null, '', pathFor(page, id));
    setAt({ page, id });
    window.scrollTo(0, 0);
    document.getElementById('pa-main')?.focus({ preventScroll: true });
  }, []);
  useEffect(() => keepAdClick(), []);
  // Only the pages anyone may read are counted as visits.
  useEffect(() => {
    if (!preview || OPEN_PAGES.includes(at.page) || at.page === 'admin') return;
    const c = at.page === 'course' ? courseById(at.id) : null;
    track('PageView');
    if (c) track('ViewContent', { value: c.price, name: c.title });
  }, [at, preview]);
  useEffect(() => {
    const t = at.page === 'course' ? courseById(at.id)?.title : TITLES[at.page];
    document.title = t ? `${t} · Poe Properties Academy` : 'Poe Properties Academy';
  }, [at]);
  return (
    <NavContext.Provider value={{ ...at, go, hrefFor: pathFor, mainSite: '/properties/' }}>
      {preview ? (
        <AcademyShell>
          <Screen {...at} />
        </AcademyShell>
      ) : OPEN_PAGES.includes(at.page) ? (
        <div className="pa">
          <style>{ACADEMY_CSS}</style>
          <main id="pa-main" tabIndex={-1}>
            <Screen {...at} />
          </main>
        </div>
      ) : (
        holding
      )}
    </NavContext.Provider>
  );
}
