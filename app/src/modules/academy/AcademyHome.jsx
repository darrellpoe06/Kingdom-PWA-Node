// The Academy homepage. The sections run in the order Darrell and Christina's
// brief gives them; keep that order.
import React from 'react';
import { Skyline, Icon } from './art.jsx';
import { Go } from './nav.jsx';
import { LAUNCHED } from './launch.js';
import { FAQS, FREE_PREVIEWS, STATS, TOOLS } from './catalog.js';
import { Heading, CourseCards, CompletePackage, ToolCards, BookCards, Faq } from './blocks.jsx';

export function FreeCards() {
  return (
    <div className="pa-grid pa-grid-tight">
      {/* Once open, only what can actually be read is offered. */}
      {FREE_PREVIEWS.filter((f) => !LAUNCHED || ['lesson', 'chapter'].includes(f.id)).map((f) => (
        <article key={f.id} className="pa-card">
          {!['lesson', 'chapter'].includes(f.id) && <span className="pa-badge">Coming soon</span>}
          <h3 style={{ fontSize: '1.1rem' }}>{f.name}</h3>
          <p className="pa-muted">{f.text}</p>
          {['lesson', 'chapter'].includes(f.id) && (
            <Go to="free" className="pa-btn pa-btn-line pa-push">
              Read free
            </Go>
          )}
        </article>
      ))}
    </div>
  );
}

export default function AcademyHome() {
  return (
    <>
      <section className="pa-hero" data-section="hero">
        <Skyline />
        <div className="pa-wrap pa-center pa-rise">
          <p className="pa-hero-over">POE PROPERTIES ACADEMY</p>
          <h1>
            FROM PROPERTY <span>TO PROSPERITY</span>
          </h1>
          <p className="pa-tag">Faith. Financial Freedom. Real Estate. Generational Wealth.</p>
          <p className="pa-lead" style={{ marginBottom: '2rem' }}>
            Learn how to manage your finances, purchase real estate, build a rental property portfolio and establish a lasting legacy for your family.
          </p>
          <div className="pa-row">
            <Go to="courses" className="pa-btn pa-btn-red">
              Explore Our Courses
            </Go>
            <Go to="free" className="pa-btn pa-btn-line">
              Get Started for Free
            </Go>
          </div>
        </div>
      </section>

      <section className="pa-sec pa-alt" data-section="welcome">
        <div className="pa-wrap pa-center">
          <Heading title="Welcome to Poe Properties Academy" />
          <p className="pa-lead">
            Poe Properties Academy provides practical financial and real estate education grounded in biblical stewardship, financial psychology and real-world
            property ownership experience.
          </p>
          <p className="pa-lead" style={{ marginTop: '1.25rem' }}>
            Whether you are preparing to purchase your first home, working toward financial freedom, considering your first rental property or expanding an
            existing real estate portfolio, our educational programs provide knowledge and practical tools to help you make informed decisions.
          </p>
        </div>
      </section>

      <section className="pa-sec" data-section="glance">
        <div className="pa-wrap">
          <Heading title="The Academy at a Glance" />
          <div className="pa-stats" style={{ marginTop: '2rem' }}>
            {STATS.map((s) => (
              <div key={s.label} className="pa-stat">
                <strong>{s.big || <Icon name={s.icon} />}</strong>
                {s.label}
                {s.note && <em>{s.note}</em>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pa-sec pa-alt" data-section="path">
        <div className="pa-wrap">
          <Heading eyebrow="Five programs" title="Explore Your Learning Path" />
          <CourseCards />
        </div>
      </section>

      <section className="pa-sec" data-section="complete">
        <div className="pa-wrap">
          <CompletePackage />
        </div>
      </section>

      <section className="pa-sec pa-alt" data-section="tools">
        <div className="pa-wrap">
          <Heading
            title="Financial and Real Estate Tools"
            lead="Practical calculators and planners for each step of the path. Estimates for planning and learning, not financial advice."
          />
          <ToolCards tools={TOOLS} />
        </div>
      </section>

      <section className="pa-sec" data-section="bookstore">
        <div className="pa-wrap">
          <Heading title="Poe Properties Bookstore" lead={LAUNCHED ? 'The book and the workbook.' : 'Proposed products. Temporary covers are shown until the official artwork is ready.'} />
          <BookCards />
        </div>
      </section>

      <section className="pa-sec pa-alt" data-section="free">
        <div className="pa-wrap">
          <Heading title="Start Your Journey for Free" lead="Explore the Academy before making a purchase." />
          <FreeCards />
        </div>
      </section>

      <section className="pa-sec" data-section="faq">
        <div className="pa-wrap">
          <Heading title="Frequently Asked Questions" />
          <Faq items={FAQS} />
        </div>
      </section>

      <section className="pa-hero" data-section="closing">
        <Skyline />
        <div className="pa-wrap pa-center">
          <h2 className="pa-h2">YOUR FINANCIAL FUTURE BEGINS HERE.</h2>
          <div className="pa-rule" />
          <p className="pa-tag">Build knowledge. Create opportunities. Establish a legacy.</p>
          <div className="pa-row">
            <Go to="courses" className="pa-btn pa-btn-line">
              Explore Courses
            </Go>
            <Go to="enroll" className="pa-btn pa-btn-red">
              Enroll Now
            </Go>
            <Go to="login" className="pa-btn pa-btn-line">
              Student Login
            </Go>
          </div>
        </div>
      </section>
    </>
  );
}
