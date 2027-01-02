// The smaller Academy pages.
import React from 'react';
import { DISCLAIMER, FAQS, TOOLS } from './catalog.js';
import { Heading, CourseCards, CompletePackage, ToolCards, BookCards, Faq } from './blocks.jsx';
import { FreeCards } from './AcademyHome.jsx';
import FreeLessons from './FreeLessons.jsx';
import { LAUNCHED, META_PIXEL_ID, POLICIES_APPROVED } from './launch.js';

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
    <Heading level={1} title="Poe Properties Bookstore" lead={LAUNCHED ? 'The book and the workbook.' : 'Ordering opens with the Academy launch.'} />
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
const Draft = () => (POLICIES_APPROVED ? null : <p className="pa-demo">Draft for the owner’s approval. It is not in force.</p>);
export const Privacy = () => (
  <Legal title="Privacy Policy">
    <Draft />
    <p>We keep what you give us: your name, email address and, if you add it, your phone number.</p>
    <p>We keep what you do in the Academy: your purchases, lesson progress, downloads, quiz attempts, certificates, notes and saved figures.</p>
    <p>Payments are taken on Square’s page. We do not receive or store your card number. Square also collects a shipping address for printed books.</p>
    {META_PIXEL_ID && (
      <p>
        To measure our advertising we tell Meta (Facebook and Instagram) when an Academy page is visited, an account is made or a purchase is completed.
        A purchase report can include your email address in a scrambled (hashed) form, your browser type and the advertisement you came from. Meta
        handles what it receives under its own privacy policy.
      </p>
    )}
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
    <p>Your purchase gives you access for as long as Poe Properties Academy operates.</p>
    <p>You may ask for a refund within 14 days of your purchase by writing to contact@poetech.us.</p>
    <p>
      A course is substantially completed once you have marked more than half of its lessons complete or received its certificate. A substantially
      completed course is not refunded.
    </p>
    <p>Once you have downloaded the digital book or workbook it is not refunded, unless the file is faulty and we cannot replace it.</p>
    <p>
      For the Complete Academy, we refund what you paid less the separate price of each course you have substantially completed and each file you have
      downloaded.
    </p>
    <p>A refund ends your access to what was refunded. Nothing here takes away a right the law gives you.</p>
  </Legal>
);
export const Disclaimer = () => <Legal title="Educational Disclaimer">{DISCLAIMER}</Legal>;
