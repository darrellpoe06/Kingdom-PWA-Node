import React, { useCallback, useEffect, useState } from 'react';
import { NavContext } from './nav.jsx';
import { parsePath, pathFor } from './routes.js';
import AcademyShell from './AcademyShell.jsx';
import AcademyHome from './AcademyHome.jsx';
import CoursePage from './CoursePage.jsx';
import AcademyBanner from './AcademyBanner.jsx';
import * as P from './pages.jsx';
import { StudentDashboard, AdminDashboard } from './dashboards.jsx';
import { courseById } from './catalog.js';

const TITLES = {
  home: '',
  courses: 'Courses',
  bookstore: 'Bookstore',
  tools: 'Financial Tools',
  free: 'Start Free',
  enroll: 'Enroll',
  login: 'Student Login',
  dashboard: 'Student Dashboard Preview',
  admin: 'Administration Preview',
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
  if (page === 'enroll') return <P.Enroll id={id} />;
  if (page === 'dashboard') return <StudentDashboard />;
  if (page === 'admin') return <AdminDashboard />;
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
    free: P.Free,
    login: P.Login,
    privacy: P.Privacy,
    terms: P.Terms,
    disclaimer: P.Disclaimer,
  };
  const C = Map[page] || AcademyHome;
  return <C />;
}

export default function AcademyApp() {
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
  useEffect(() => {
    const t = at.page === 'course' ? courseById(at.id)?.title : TITLES[at.page];
    document.title = t ? `${t} · Poe Properties Academy` : 'Poe Properties Academy';
  }, [at]);
  return (
    <NavContext.Provider value={{ ...at, go, hrefFor: pathFor, mainSite: '/properties/' }}>
      <AcademyShell>
        <Screen {...at} />
      </AcademyShell>
    </NavContext.Provider>
  );
}
