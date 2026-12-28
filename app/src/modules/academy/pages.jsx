// The smaller Academy pages.
import React from 'react';
import { DISCLAIMER, FAQS, TOOLS } from './catalog.js';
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
    <Heading level={1} title="Financial and Real Estate Tools" lead="Estimates for planning and learning. They are not financial advice." />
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
