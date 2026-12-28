// The smaller Academy pages.
import React from 'react';
import { DISCLAIMER, FAQS, TOOLS } from './catalog.js';
import { Heading, CourseCards, CompletePackage, ToolCards, BookCards, Faq } from './blocks.jsx';
import { FreeCards } from './AcademyHome.jsx';
import FreeLessons from './FreeLessons.jsx';
import { LAUNCHED } from './launch.js';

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
    <Heading level={1} title="Poe Properties Bookstore" lead={LAUNCHED ? 'The book, the audiobook and the workbook.' : 'Ordering opens with the Academy launch.'} />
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
    <Heading level={1} title="Start Your Journey for Free" lead="Free lessons are read with a free student account." />
    <div className="pa-center">
      <FreeLessons />
    </div>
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
const Draft = () => <p className="pa-demo">Draft for the owner’s approval. It is not in force.</p>;
export const Privacy = () => (
  <Legal title="Privacy Policy">
    <Draft />
    <p>We keep what you give us: your name, email address and, if you add it, your phone number.</p>
    <p>We keep what you do in the Academy: your purchases, lesson progress, quiz attempts, certificates, notes and saved figures.</p>
    <p>Payments are taken on Square’s page. We do not receive or store your card number. Square also collects a shipping address for printed books.</p>
    <p>
      Other students cannot see your records. Academy administrators can see your profile, purchases, progress and certificates, not your notes or saved
      figures.
    </p>
    <p>Marketing email is sent only if you tick the box, and you can untick it on your account page.</p>
    <p>To ask about your information or to have it removed, write to contact@poetech.us.</p>
  </Legal>
);
export const Terms = () => (
  <Legal title="Terms and Conditions">
    <Draft />
    <p>Courses, books and tools are for education. They are not financial, legal or tax advice, and no result is promised.</p>
    <p>A purchase is for your own use. Do not share your sign-in or copy and distribute the materials.</p>
    <p>A certificate records that you completed a course here. It is not an academic or professional credential.</p>
    <p>Refunds, how long access lasts and shipping times have not been decided. Nothing is promised about them until they are written here.</p>
  </Legal>
);
export const Disclaimer = () => <Legal title="Educational Disclaimer">{DISCLAIMER}</Legal>;
