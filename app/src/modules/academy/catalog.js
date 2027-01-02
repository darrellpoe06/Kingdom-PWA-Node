// The one place Academy words and prices live. Phase 2 moves this to a table the
// Governor edits in the app; until then nothing else in the module holds a price.
import { CHAPTERS } from './chapters.js';
import { LAUNCHED } from './launch.js';

export const CONTACT_EMAIL = 'contact@poetech.us';

export const STATS = Object.freeze([
  { big: '20+', label: 'Years of Real Estate Experience' },
  { big: '26', label: 'Educational Chapters' },
  { big: '5', label: 'Comprehensive Learning Programs' },
  { icon: 'tools', label: 'Interactive Financial Tools' },
  { icon: 'clock', label: 'Self-Paced Learning' },
  { icon: 'faith', label: 'Faith-Centered Education' },
]);

const course = (c) =>
  Object.freeze({ ...c, chapters: CHAPTERS.slice(c.from - 1, c.to), range: c.from === c.to ? `Chapter ${c.from}` : `Chapters ${c.from}–${c.to}` });

export const COURSES = Object.freeze([
  course({
    id: 'financial-freedom',
    no: '01',
    title: 'Financial Freedom God’s Way',
    price: 197,
    from: 1,
    to: 7,
    accent: '#D9B45A',
    motif: 'column',
    description: 'Stewardship, giving, the psychology of money, budgeting, savings, debt and credit: the foundation everything else is built on.',
    topics: [
      'Building wealth God’s way',
      'Honoring God with your finances',
      'The psychology of money',
      'Budgeting',
      'Emergency savings',
      'Breaking free from debt',
      'Understanding credit',
    ],
    audience: 'Anyone who wants a steadier financial foundation before buying a home or investing.',
    tools: ['assessment', 'tithing', 'budget', 'savings', 'debt'],
  }),
  course({
    id: 'homeowner',
    no: '02',
    title: 'Becoming a Homeowner',
    price: 97,
    from: 8,
    to: 9,
    accent: '#9FBF9A',
    motif: 'house',
    description: 'Weigh renting against buying, prepare your finances and walk the home purchase from preparation to closing.',
    topics: ['Renting versus buying', 'Preparing for homeownership', 'Understanding the homebuying process', 'Purchasing your first home'],
    audience: 'Renters and first-time buyers preparing to purchase a home.',
    tools: ['affordability'],
  }),
  course({
    id: 'investor',
    no: '03',
    title: 'Becoming a Real Estate Investor',
    price: 397,
    from: 10,
    to: 16,
    accent: '#D99A6C',
    motif: 'duplex',
    description: 'How rental property builds wealth, how to buy the first one, and how to judge a deal, a neighborhood, repair financing and a maximum offer.',
    topics: [
      'How rental properties build wealth',
      'Buying your first rental property',
      'Identifying profitable real estate opportunities',
      'Researching neighborhoods',
      'Buying properties below market value',
      'Financing property repairs',
      'Understanding the 70 percent rule',
    ],
    audience: 'People considering their first rental property.',
    tools: ['deal', 'seventy'],
  }),
  course({
    id: 'empire',
    no: '04',
    title: 'Building Your Real Estate Empire',
    price: 497,
    from: 17,
    to: 23,
    accent: '#A9C1DA',
    motif: 'skyline',
    description: 'Mortgage payoff, refinancing, BRRRR, commercial property, tax deductions, real monthly profit and growing a portfolio.',
    topics: [
      'Rental property mortgage payoff strategies',
      'Cash-out refinancing',
      'Buy, Rehab, Rent, Refinance and Repeat',
      'Commercial real estate investing',
      'Real estate tax deductions',
      'Calculating actual monthly rental profit',
      'Growing from one rental property to ten',
    ],
    audience: 'Owners of one or more properties who want to expand with care.',
    tools: ['payoff', 'refinance', 'profit', 'portfolio'],
  }),
  course({
    id: 'legacy',
    no: '05',
    title: 'Protecting Your Wealth and Legacy',
    price: 197,
    from: 24,
    to: 26,
    accent: '#D8A0A0',
    motif: 'arch',
    description: 'Protect what you have built, plan what you will leave and make financial decisions with faith, knowledge and discipline.',
    topics: ['Protecting real estate investments', 'Building generational wealth', 'Establishing a family legacy', 'Making wise financial decisions'],
    audience: 'Families and property owners thinking about protection and the next generation.',
    tools: ['legacy'],
  }),
]);

export const INDIVIDUAL_VALUE = COURSES.reduce((sum, c) => sum + c.price, 0);

export const COMPLETE = Object.freeze({
  title: 'Complete Academy',
  price: 997,
  includes: [
    'All five educational programs',
    'All 26 chapters',
    'Complete digital book',
    'Interactive worksheets',
    'Financial calculators',
    'Real estate investment tools',
    'Knowledge assessments',
    'Self-paced learning',
    'Certificates of completion',
  ],
});

export const TOOLS = Object.freeze([
  { id: 'assessment', name: 'Financial Readiness Assessment', text: 'See where you are starting from before you make your next financial move.' },
  { id: 'tithing', name: 'Tithing and Giving Calculator', text: 'Plan your tithe and offerings inside your monthly budget.' },
  { id: 'budget', name: 'Personal Budget Builder', text: 'Give every dollar of your monthly income a purpose.' },
  { id: 'savings', name: 'Emergency Savings Planner', text: 'Set a savings goal and see how long it may take to reach it.' },
  { id: 'debt', name: 'Debt Payoff Calculator', text: 'Compare the debt snowball and debt avalanche for your own balances.' },
  { id: 'affordability', name: 'Home Affordability Calculator', text: 'Estimate a housing payment you can live with comfortably.' },
  { id: 'deal', name: 'Rental Property Deal Analyzer', text: 'Test a property’s income, expenses and cash flow before you offer.' },
  { id: 'seventy', name: '70 Percent Rule Calculator', text: 'Work out a maximum offer from after repair value and repair costs.' },
  { id: 'payoff', name: 'Mortgage Payoff Simulator', text: 'Explore how extra principal payments could change a payoff date.' },
  { id: 'refinance', name: 'Cash-Out Refinance Calculator', text: 'Compare equity, new payment and cash flow before refinancing.' },
  { id: 'profit', name: 'Rental Property Profit Calculator', text: 'Find the real monthly profit after reserves, vacancy and repairs.' },
  { id: 'portfolio', name: 'Real Estate Portfolio Growth Planner', text: 'Map the path from one rental property toward your goal.' },
  { id: 'legacy', name: 'Generational Wealth Planner', text: 'Organize what you own and what you intend to leave your family.' },
]);

// `later`: priced, not offered at launch (owner's decision, 2026-12-29). Remove the mark to offer it.
export const BOOKS = Object.freeze([
  { id: 'printed', name: 'From Property to Prosperity — Printed Book', short: 'Printed Book', price: 59, later: true },
  { id: 'digital', name: 'From Property to Prosperity — Digital Book', short: 'Digital Book', price: 39 },
  { id: 'audio', name: 'From Property to Prosperity — Audiobook', short: 'Audiobook', price: 49, later: true },
  { id: 'workbook', name: 'Interactive Workbook', short: 'Workbook', price: 29 },
  { id: 'collection', name: 'Complete Book Collection', short: 'Collection', price: 129, later: true },
]);

export const FREE_PREVIEWS = Object.freeze([
  { id: 'readiness', name: 'Free financial readiness assessment', text: 'A short look at your income, savings, debt and goals.' },
  { id: 'lesson', name: 'Free introductory lesson', text: 'An introduction to stewardship, the foundation of the Academy.' },
  { id: 'chapter', name: 'Sample book chapter', text: 'Chapter 1, Building Wealth God’s Way.' },
  { id: 'investor', name: 'Real estate investment readiness assessment', text: 'Questions to answer before buying a first rental.' },
]);

export const FAQS = Object.freeze([
  {
    q: 'Who is Poe Properties Academy designed for?',
    a: 'People preparing to buy a first home, working toward financial freedom, considering a first rental property or expanding an existing portfolio.',
  },
  { q: 'Do I need real estate experience?', a: 'No. The learning path starts with the foundations of managing money before it moves into property.' },
  { q: 'Do I need to own property already?', a: 'No. Several programs are written for people who do not yet own property.' },
  { q: 'Can I complete the courses at my own pace?', a: LAUNCHED ? 'Yes. Every program is self-paced.' : 'The programs are being designed for self-paced learning.' },
  { q: 'Can I purchase courses individually?', a: LAUNCHED ? 'Yes. Each of the five programs is priced and sold on its own.' : 'That is the plan: each of the five programs is priced on its own. Purchasing is not open yet.' },
  { q: 'What is included in the Complete Academy?', a: `The ${LAUNCHED ? '' : 'proposed '}package is: ${COMPLETE.includes.join(', ').toLowerCase()}.` },
  {
    q: 'Will I receive a certificate of completion?',
    a: `${LAUNCHED ? 'Yes, when you complete a course.' : 'Certificates of completion are planned.'} The Academy does not claim any accreditation.`,
  },
  { q: 'Can I access the Academy from my phone?', a: 'Yes. The pages are built for phones, tablets, foldables and computers.' },
  {
    q: 'Is the Academy providing individualized financial or investment advice?',
    a: 'No. It is general education. Consult qualified professionals about your own circumstances.',
  },
]);

export const DISCLAIMER =
  'Poe Properties Academy content is for general educational purposes only. It is not individualized financial, investment, legal, tax or mental health advice. Examples are illustrative and financial outcomes are not guaranteed. Consult qualified professionals about your circumstances.';

export const money = (n) => `$${n.toLocaleString('en-US')}`;
export const courseById = (id) => COURSES.find((c) => c.id === id) || null;
export const toolById = (id) => TOOLS.find((t) => t.id === id) || null;
