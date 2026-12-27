// The smaller Academy pages.
import React from 'react';
import { Go } from './nav.jsx';
import { COMPLETE, DISCLAIMER, FAQS, TOOLS, courseById, money, CONTACT_EMAIL } from './catalog.js';
import { Heading, CourseCards, CompletePackage, ToolCards, BookCards, Faq } from './blocks.jsx';
import { FreeCards } from './AcademyHome.jsx';

const Page = ({ children }) => (
  <section className="pa-sec">
    <div className="pa-wrap">{children}</div>
  </section>
);

export const Courses = () => (
  <Page>
    <Heading
      level={1}
      eyebrow="Course catalog"
      title="Explore Your Learning Path"
      lead="Five programs that follow From Property to Prosperity from the first budget to the family legacy."
    />
    <CourseCards />
    <div style={{ marginTop: '3rem' }}>
      <CompletePackage />
    </div>
  </Page>
);

export const Bookstore = () => (
  <Page>
    <Heading level={1} title="Poe Properties Bookstore" lead="None of these products can be purchased yet." />
    <BookCards />
  </Page>
);

export const Tools = () => (
  <Page>
    <Heading level={1} title="Financial and Real Estate Tools" lead="Every tool below is under development. None calculates anything yet." />
    <ToolCards tools={TOOLS} />
  </Page>
);

export const Free = () => (
  <Page>
    <Heading level={1} title="Start Your Journey for Free" lead="These previews arrive in Phase 2. Nothing is collected from you here." />
    <FreeCards />
    <Faq items={FAQS.slice(0, 3)} />
  </Page>
);

export function Enroll({ id }) {
  const c = courseById(id);
  const what = c ? `${c.title} — ${money(c.price)}` : id === 'complete' ? `The Complete Academy Experience — ${money(COMPLETE.price)}` : null;
  return (
    <Page>
      <Heading level={1} title="Enrollment is not open yet" lead="No payment is taken and no account is created on this page." />
      <div className="pa-card pa-center" style={{ maxWidth: '34rem', margin: '0 auto' }}>
        {what && (
          <>
            <p className="pa-eyebrow">You were looking at</p>
            <p className="pa-price" style={{ fontSize: '1.4rem' }}>
              {what}
            </p>
          </>
        )}
        <div className="pa-row">
          <Go to="courses" className="pa-btn pa-btn-line">
            Explore Courses
          </Go>
          <a className="pa-btn pa-btn-red" href={`mailto:${CONTACT_EMAIL}?subject=Poe%20Properties%20Academy%20interest`}>
            Email Us Your Interest
          </a>
        </div>
      </div>
    </Page>
  );
}

export const Login = () => (
  <Page>
    <Heading level={1} title="Student Login" lead="Student accounts are not active yet. You can look through the dashboard design with sample data." />
    <div className="pa-row" style={{ justifyContent: 'center' }}>
      <Go to="dashboard" className="pa-btn pa-btn-red">
        Preview the Student Dashboard
      </Go>
      <Go to="admin" className="pa-btn pa-btn-line">
        Preview the Administration Dashboard
      </Go>
    </div>
  </Page>
);

const Legal = ({ title, children }) => (
  <Page>
    <Heading level={1} title={title} />
    <div className="pa-lead pa-center">{children}</div>
  </Page>
);
export const Privacy = () => (
  <Legal title="Privacy Policy">This policy has not been written or approved yet. It will be in place before any student account or payment is accepted.</Legal>
);
export const Terms = () => (
  <Legal title="Terms and Conditions">
    The terms have not been written or approved yet. No refund, access-duration or accreditation promise is being made.
  </Legal>
);
export const Disclaimer = () => <Legal title="Educational Disclaimer">{DISCLAIMER}</Legal>;
