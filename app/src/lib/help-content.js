// =============================================================================
// help-content — the ONE registry of in-app contextual help + the user roadmap
// =============================================================================
// Darrell, 2026-06-29: "I can't tell what the users' experience is or will be —
// we need roadmaps for users to know, or click HELP and get an understanding of
// that tab or tool. Discrete but informative and helpful."
//
// This module is the single source of truth for WHAT every surface's help says.
// One canonical primitive per axis (DR-0079): every "?" affordance in the app
// reads from here, so help is consistent and no surface ships a one-off blurb.
//
// THE SHAPE OF GOOD HELP (Anxiety-Clarity Principle, docs/00-foundations):
//   anxiety is informational at root — people don't know what to do. Every help
//   entry answers WHAT this is, HOW to use it, and WHY it matters (and WHEN where
//   it helps). It is DISCRETE: a short summary first, an optional "more" for the
//   reader who wants depth — never a wall of text in the face of someone who just
//   wanted a hint.
//
// TIED TO ARI (lib/ari.js): the help speaks in Ari's plain, on-task voice — the
// A.I. explaining the surface you're looking at. Per Ari's posture it stays
// clear and never preachy; faith-area help (Scripture, Study, The Word) holds
// the Typographic Theology (God references capitalized; the adversary never).
//
// VERIFICATION (DR-0076): every entry below is grounded in a REAL surface that
// ships today (the nav in poe-financial-mvp-v28.jsx + the surface registry in
// surfaces.js). The test in __tests__/help-content.test.js fails the build if
// any registered nav id is missing help, if any help entry is empty/TODO, or if
// a roadmap step points at a view that does not exist — so "no empty help" is a
// machine-checked promise, not a hope.
// =============================================================================

import { ARI } from './ari.js';

// Ari's name, surfaced so help UIs attribute the explanation to the one A.I.
// identity rather than re-deriving copy. The lead line a help sheet shows above
// the explanation — plain and warm, in Ari's voice, never preachy.
export const HELP_VOICE_NAME = ARI.name;
export function ariHelpLead() {
  return `${ARI.name}, the Black Lion — here it is in plain words.`;
}

// -----------------------------------------------------------------------------
// THE REGISTRY. Keyed by the surface's nav id. Top-level views key by their
// `view` id (e.g. 'forecast'); church/books sub-surfaces key as
// 'church:<churchView>' / 'books:<booksView>'. Each entry:
//   title : the surface's plain name (what the tab is called)
//   tag   : a one-line "what is this" for the help button's tooltip/preview
//   what  : 2-3 plain sentences — what this surface IS and does
//   how   : ordered, concrete steps — how to actually use it
//   why   : why it matters / what it's for (the payoff)
//   when  : (optional) when you'd reach for it
//   more  : (optional) a deeper paragraph for the reader who taps "more"
//   section: the roadmap section this surface belongs to (see ROADMAP)
// -----------------------------------------------------------------------------
export const HELP = {
  // ── Money ────────────────────────────────────────────────────────────────
  overview: {
    title: 'Big Picture',
    tag: 'Your whole financial life on one screen.',
    what: 'The Big Picture is your home base. It pulls your real numbers — cash on hand, what is coming in, what is owed, and what is coming up — into one calm view so you always know where you stand without opening a spreadsheet.',
    how: [
      'Read it top to bottom: the headline numbers first, then upcoming events and anything flagged for attention.',
      'Tap any number that looks off to trace where it came from.',
      'Use the quick actions to jump straight to Books, Real Estate, or Projects when something needs a closer look.',
    ],
    why: 'When you can see the whole board at a glance, the worry quiets down — you are not guessing, you are looking at what is actually true.',
    when: 'Start here each time you open the app to take the temperature of everything.',
    section: 'money',
  },
  books: {
    title: 'Money',
    tag: 'The ledger: accounts, transactions, debts, and the calendar.',
    what: 'Books is the financial system of record — your entities, accounts, transactions, debts, subscriptions, 1099 contractors, and the money calendar all live here. Balances are derived from the real transaction ledger, not typed in by hand, so they stay honest.',
    how: [
      'Use the sub-tabs across the top to move between Accounts, Transactions, Debts, and the Calendar.',
      'Add or edit a transaction and the balances that depend on it update themselves.',
      'Open the Calendar to see recurring bills and one-time events laid out by date.',
    ],
    why: 'This is the source of truth every other money view reads from. Keep it current and the Big Picture, Forecast, and reports all stay trustworthy.',
    section: 'money',
  },
  'books:entities': {
    title: 'Entities',
    tag: 'The households and businesses you keep books for.',
    what: 'Entities are the separate "books" you keep — the family, a rental LLC, a practice, a side business. Each one rolls up its own accounts, income, and obligations so money never gets blended by accident.',
    how: [
      'Pick an entity to focus the whole Books view on just its numbers.',
      'Add a new entity when a business or property needs its own clean set of books.',
      'Watch each entity\'s roll-up to see how that piece is doing on its own.',
    ],
    why: 'Keeping entities separate is what makes taxes, ownership, and "how is this business actually doing" answerable instead of a guess.',
    section: 'money',
  },
  'books:accounts': {
    title: 'Accounts',
    tag: 'Bank and cash accounts, with balances derived from the ledger.',
    what: 'Accounts lists your bank and cash accounts. Each balance is computed from its opening figure plus every settled transaction — so the number you see is the number the ledger supports, not a stale entry.',
    how: [
      'Add an account with its opening balance once; transactions do the rest.',
      'Set a buffer target to track how much of your safety cushion is funded.',
      'Flag an account as legal/reserve to keep set-aside money out of "spendable".',
    ],
    why: 'Honest account balances are the foundation of every other number — this is where "how much do we actually have" gets answered.',
    section: 'money',
  },
  'books:debts': {
    title: 'Debts',
    tag: 'What is really owed, with a payoff (snowball) plan.',
    what: 'Debts is a live view of what you actually owe — it pulls your credit and loan accounts (like the Line of Credit) and your rental mortgages straight from your real data. It builds a payoff plan, can order debts smallest-first (the snowball), and shows how a little extra each month shortens the road to free.',
    how: [
      'Total Debt fills in automatically from your credit/loan accounts and rental mortgages — nothing to type.',
      'For a payoff date, each debt needs its rate and minimum payment; a debt missing those shows "Add terms" instead of a fake finish date.',
      'Set an extra-payment amount to see the payoff date move; switch the sort to compare snowball order against highest-rate-first.',
    ],
    why: 'Debt is the weight that limits choices. Showing the REAL balances (never a hollow "$0 / debt-free") and an honest finish line turns vague dread into a path you can walk.',
    more: 'Because it reads live accounts, the debt view can never drift from reality. It also refuses to project a payoff it cannot honestly compute — if a balance has no rate or minimum yet, it shows the real amount owed and asks you to add the terms rather than inventing a date.',
    section: 'money',
  },
  'books:transactions': {
    title: 'Transactions',
    tag: 'The living record of money in and out — sort, filter, evaluate.',
    what: 'Transactions is the line-by-line ledger of money moving in and out, and the home of two work views: History (every cleared row) and Evaluate (the real picture). Every balance in the app is built from these entries.',
    how: [
      'In History, click any column header to sort (date, amount, account, payee, category), and use the bar to filter by account, date range, or text.',
      'Open a row to set or fix its category; the deterministic classifier fills most in for you, and your edits stick.',
      'Switch to the Evaluate sub-tab to see how many rows are categorized vs still need review, each account\'s derived balance, and income vs outflow by category.',
    ],
    why: 'This is the ground truth of your finances. Sort and filter to find anything fast; categorize so the Evaluate picture — and every forecast downstream — is real.',
    section: 'money',
  },
  'books:imported': {
    title: 'Imported',
    tag: 'The bank data imported into your ledger — deterministic, always loads.',
    what: 'Imported is a read-only view of the bank transactions that have been imported into your ledger. It reads straight from your synced app database — no outside workflow to reach — so it always loads and never shows a "could not connect" error. The underlying data is refreshed by a plain, deterministic job on your own NAS.',
    how: [
      'Browse the imported rows; filter by account or date, or search a payee.',
      'The 30-day in/out and counts are computed live from the ledger.',
      'To categorize or edit a row, use the Transactions tab (History) — Imported is the read-only mirror.',
    ],
    why: 'A dependable, sovereign view of what came in from the bank — grounded in your own data, not a fragile connection to an outside service.',
    section: 'money',
  },
  'books:cart': {
    title: 'Subscriptions',
    tag: 'Recurring subscriptions and what they cost you.',
    what: 'Subscriptions tracks the recurring charges you pay — the small monthly bleeds that add up. It keeps them visible so nothing renews in the dark.',
    how: [
      'Add each subscription with its amount and cycle.',
      'Tie it to the entity that pays for it.',
      'Review the list periodically and cut what you no longer use.',
    ],
    why: 'Recurring charges are the easiest money to lose track of. Seeing them all in one place is how you stop paying for what you forgot.',
    section: 'money',
  },
  'books:k1099': {
    title: '1099 Contractors',
    tag: 'The independent workers you pay, for clean tax time.',
    what: 'The 1099 tab tracks the independent contractors you pay across the year, with the totals you need when tax forms come due.',
    how: [
      'Add each contractor and the entity that pays them.',
      'Let their payments accumulate as you record transactions.',
      'Pull the year-end totals when it is time to issue forms.',
    ],
    why: 'Reconstructing contractor pay in January is painful. Tracking it as you go makes tax season a lookup instead of a scramble.',
    section: 'money',
  },
  'books:plan': {
    title: 'Plan',
    tag: 'The written family plan — and the three trust provisions that hold it.',
    what: 'Plan carries two things. First, your family financial plan in plain words: the strategy, then every worksheet behind it — debts, the monthly budget, the cash plan, payoff checkpoints, the bill calendar. Second, the Legacy Provisions system: the family constitution your trust points at, the spendthrift review, and the produce-before-you-take ledger. Only your own family can see either one.',
    how: [
      'Read the plan top to bottom — the wording first, then the tables it rests on.',
      'Open Constitution to read each article, and attest to the ones you have read. What nobody has attested shows as unattested.',
      'Open The wall to answer the spendthrift review questions for your house. An unanswered question reads as unknown, never as protection.',
      'Open Produce before you take to add each beneficiary and record what actually happened — contributions, distributions, exemptions. Leave the amount blank when nothing was costed.',
      'Copy the constitution or the three provisions to take to your attorney, or to start your own house’s version.',
    ],
    why: 'Money handed down without principles handed down with it usually does not survive to the grandchildren. The plan says where you stand today; the provisions decide whether any of it reaches the generation after you. Every status here is computed from real records — an empty ledger says no record, never a passing score.',
    when: 'Read the plan when you want the whole money picture in one place. Work the provisions when you are drafting or reviewing a trust, forming an heir, or deciding on a distribution.',
    more: 'The full teaching is a free course in Church → Learn — “Secure the Legacy: The Provisions That Hold” — six self-paced lessons at any age, covering what each provision does and, just as important, what it does NOT do. This surface and that course are teaching and a family operating system, not legal advice: trust law is state-specific, a spendthrift clause is strong but not absolute, and a licensed estate attorney in your own state drafts and executes the instrument.',
    section: 'money',
  },
  'books:overview': {
    title: 'Money Overview',
    tag: 'How much you can safely spend or put toward debt, after everything that has to be paid.',
    what: 'The Overview opens every time you come into Money. Its first card is Safe to Spend Now: your ledger-calculated cash, walked day by day through the bills, minimum debt payments, taxes, savings and cushion that land before your next paycheck, so the lowest point of the period decides the number. Below it: this month at a glance and your most recent transactions.',
    how: [
      'Pick whose money (Personal, one business, or all entities) and the planning period (until next paycheck, 7, 14 or 30 days, or a custom date).',
      'Tap "How this was figured" to read every step, every dated item and every assumption.',
      'When a figure is labeled Estimate or Unavailable, open Settings: the guided setup names exactly what is missing.',
      'Use the eye button to hide amounts when someone is nearby.',
    ],
    why: 'A healthy month-end balance can still mean an overdraft next Tuesday. Seeing the lowest point first is how spending stays safe.',
    section: 'money',
  },
  'books:budget': {
    title: 'Budget',
    tag: 'Planned against actual, by category, for the month you choose.',
    what: 'Budget shows each category\'s planned amount, what the ledger says you have actually spent this month, and what remains. A blank plan falls back to the three-month average of real spending. Transfers, debt payments and balance adjustments are never counted as spending.',
    how: [
      'Choose the month, then type a planned amount beside any category.',
      'Watch the status: on plan, running hot, over, or under.',
      'The reserves card shows what Safe to Spend already holds back so nothing is reserved twice.',
    ],
    why: 'A plan you can see against the real ledger is the difference between hoping and knowing.',
    section: 'money',
  },
  'books:bills': {
    title: 'Bills',
    tag: 'Everything due in the next sixty days, confirmed and inferred told apart.',
    what: 'Bills lists every dated obligation the Safe-to-Spend engine lays on the calendar: recurring obligations, debt minimums, mortgages, tax items, incidents and the rhythms it infers from the ledger. Each is grouped as essential, debt, subscription, business or property, with a list view and a calendar view.',
    how: [
      'Mark an item scheduled, paid, overdue, canceled or needs review; the note is yours and never edits a transaction.',
      'An inferred item stays labeled until you confirm it on the Calendar tab as a recurring obligation.',
      'Subscriptions and Owed keep their own tabs here.',
    ],
    why: 'A bill you can see coming is a bill that never surprises the account.',
    section: 'money',
  },
  'books:goals': {
    title: 'Goals',
    tag: 'Save toward a target, or pay off a linked debt, from your real numbers.',
    what: 'Goals carries the planner: what to set aside per period, on or off track, the projected finish, and the proactive guidance with its reason. The Plan tab beside it holds the written family plan.',
    how: [
      'Add a goal: a saving target with a date, or a payoff linked to a real debt.',
      'Update the saved amount as money is set aside; a payoff goal follows the live debt balance.',
      'The required pace is what Safe to Spend reserves when no monthly savings figure is entered in Settings.',
    ],
    why: 'A goal with a date and a pace is a decision; a goal without them is a wish.',
    section: 'money',
  },
  'books:debt-freedom': {
    title: 'Debt Freedom',
    tag: 'Snowball, avalanche or hybrid — compared on your own debts.',
    what: 'Debt Freedom runs your debts through each strategy with the same extra payment and shows the projected debt-free date, the months, and the interest each would cost, next to minimums only. The Debts tab beside it is where rates, minimums and balances are edited.',
    how: [
      'Set the extra per month and choose a strategy.',
      'Read each debt\'s projected payoff month and interest under that order.',
      'A debt without a known rate or minimum is named and left out of the dates rather than guessed.',
    ],
    why: 'The order you pay in changes the interest you pay. Seeing the three side by side makes the choice yours.',
    section: 'money',
  },
  'books:reports': {
    title: 'Reports',
    tag: 'The report library over your ledger — CSV or print.',
    what: 'Reports lists the standard finance reports built from the ledger as it stands: monthly summary, by category, by account, all income, all outputs, income versus expense, and the 1099 summary. Taxes and 1099s keep their own tabs here.',
    how: [
      'Download any report as CSV or print it.',
      'For a filtered view, open the Imported tab; for the forward projection, open Forecast.',
    ],
    why: 'A report you can hand to an accountant, a spouse or a lender is the books doing their job.',
    section: 'money',
  },
  'books:settings': {
    title: 'Money Settings',
    tag: 'The guided setup: the dates and figures the books never held.',
    what: 'Settings is the guided setup for Safe to Spend: paycheck dates and frequency, debt payment due days, the rent and mortgage due days, recurring bill dates, tax obligations, planned savings and the minimum cash cushion. Each step shows what is entered and what is still missing, and the sync line says whether a change is saved on this device, pending, or synchronized.',
    how: [
      'Work the steps top to bottom; a step that does not apply to your books says so.',
      'Nothing is guessed: a value you leave empty stays visibly missing on the Overview.',
      'Add a recurring bill here or on the Calendar; both write the same record.',
    ],
    why: 'Safe to Spend is only as honest as the dates behind it. This is where those dates come from.',
    section: 'money',
  },
  'books:calendar': {
    title: 'Money Calendar',
    tag: 'Bills, income, and events laid out by date.',
    what: 'The Calendar lays your recurring bills, expected income, and one-time money events out across the dates they land — so a tight week never surprises you.',
    how: [
      'Add recurring items (rent, payroll, loan payments) once and they repeat.',
      'Drop in one-time events as they come up.',
      'Scan ahead to spot the weeks where outflow stacks up.',
    ],
    why: 'Cash-flow trouble is almost always a timing problem. Seeing the month ahead is how you steer around the tight spots before they hit.',
    section: 'money',
  },
  'books:legal': {
    title: 'Legal',
    tag: 'Your legal papers, the steps that make PoeTech official, and what PoeTech owns.',
    what: 'Legal holds four things, top to bottom: accounts you have fenced off while they are in legal limbo; the steps that make PoeTech’s work officially owned, each marked done only when its paper is on your shelf; your legal documents on four shelves (personal, real estate, business, tax); and PoeTech’s own IP register. The tab sits behind your app PIN.',
    how: [
      'To fence off a disputed or frozen account, open it on Accounts and tap Move to Legal. It leaves your cash totals until you restore it.',
      'Open Make it official to see each step, who owns it, why it matters and how to do it. The next step to work is named at the top.',
      'File each paper on the right shelf with Add a document. Upload the file, or record where the paper actually is. Pick the type the step names and the step turns done by itself.',
      'Mark every document privileged or not. The export tool can only strip privileged papers if each one has been decided.',
      'To keep your household in step, tap Share with household on one of your own documents. It stays private until you do, and you can stop sharing at any time.',
      'Open the IP register to see what PoeTech owns, what it does not, and the one document that moves every row.',
    ],
    why: 'Papers you cannot find on the worst day of the year are papers you do not have. Keeping them in one private place, next to the steps they prove, means anyone helping can see what is done and what is next without asking.',
    when: 'Reach for it when a legal paper arrives, when you finish a step toward making PoeTech official, or when someone asks what the company owns.',
    more: 'Every document is private to whoever filed it. Its filer may share it with the household: then the other owners, admins and members of the household can read and open it, while only the filer can change or remove it. Viewers and assistants never see shared legal paper. A step done on another account counts here once its paper is shared. Files sit in a private vault opened by links that expire in five minutes; encryption with your own key is designed and not built yet. The full write-up behind the steps, with costs and sources, is in the repository at docs/99-session-notes/2026-10-16-research-review-what-is-proprietary-and-how-to-make-it-official.md. Not legal advice.',
    section: 'money',
  },
  'books:taxes': {
    title: 'Taxes',
    tag: 'Every tax year’s documents, with the original still printable.',
    what: 'Taxes is the family’s archive of tax documents, year by year. Each year keeps its original files, still printable, and the figures read from them so you can see one year beside the next. A year whose figures have not been verified says pending instead of showing a guess.',
    how: [
      'Open a year to see its documents and print any original.',
      'Upload a new tax document and it is filed under its year on your own NAS.',
      'Read the year-over-year figures to see how income, tax and refunds have moved.',
    ],
    why: 'Years of returns are a record of how the household has actually lived. Kept in one place you own, they are ready for an accountant, a lender, or your own planning.',
    section: 'money',
  },
  forecast: {
    title: 'Forecast',
    tag: 'Where the money is headed — projections, not promises.',
    what: 'Forecast projects your cash flow forward from your real numbers and lets you test scenarios — best, base, and worst case, plus the effect of a new property, a tier change, or a capital move. Everything here is a projection, not a promise.',
    how: [
      'Read the base projection first — the straight line from where you are now.',
      'Switch scenarios to see best and worst bounds around it.',
      'Add a what-if (a property, a hire, a big purchase) and watch the line bend.',
      'Compare projected against actual over time to see how reality tracked the plan.',
    ],
    why: 'Decisions live in the future. Seeing the likely shape of the next months — and the range around it — lets you choose with eyes open instead of hoping.',
    when: 'Reach for it before any big money decision, and monthly to check projected against actual.',
    section: 'money',
  },
  budget: {
    title: 'Goals & guidance',
    tag: 'Set a target; get the plan and the proactive warnings.',
    what: 'The goal-driven budget engine. Set a goal — "save $6,000 by December" or "pay off the card" — and it plans from your real income and upcoming bills: what to set aside each month, whether you are on or off track, and when the goal lands. It also watches your categorized spending and warns before an overspend, telling you the reason ("hold this — insurance is due", "you are covered here").',
    how: [
      'Add a goal with a target amount and a date (pay-off goals track the live debt balance).',
      'Read the monthly set-aside and the on/off-track status — competing goals share your free cash, so the plan is honest.',
      'Scan Proactive guidance for act-now and heads-up signals, each with its reason.',
      'Check Category vs plan for anything running hot this month, and Down the pipeline for bills to save ahead for.',
    ],
    why: 'A budget you look at once a month is a scorecard; a budget that warns you before the overspend is a coach. This is planning guidance on your own numbers — not investment advice, and no money moves here.',
    when: 'Set goals once, then glance at the guidance whenever a spend decision comes up.',
    section: 'money',
  },
  markets: {
    title: 'Markets',
    tag: 'A simple watchlist for the symbols you follow.',
    what: 'Markets is a lightweight watchlist for the stocks or symbols you want to keep an eye on — quotes at a glance, no day-trading theatrics.',
    how: [
      'Add a symbol to your watchlist.',
      'Glance at the list to track what you care about.',
      'Remove what you no longer follow.',
    ],
    why: 'A short, intentional watchlist keeps you informed without pulling you into the noise of a full trading platform.',
    section: 'money',
  },
  rentals: {
    title: 'Real Estate',
    tag: 'Your properties: leases, tenants, upkeep, and returns.',
    what: 'Real Estate is the home for your rental properties — leases, tenants, equipment, rooms, maintenance, and the math on what each property actually returns.',
    how: [
      'Open a property to see its lease, tenant, and upkeep in one place.',
      'Log maintenance and equipment so nothing falls through.',
      'Use the evaluator and snowball math to judge a property\'s real return.',
    ],
    why: 'Property is a business, not just an asset. Tracking it like one is the difference between a rental that builds wealth and one that quietly drains it.',
    section: 'business',
  },

  // ── Run the business ───────────────────────────────────────────────────────
  inbound: {
    title: 'Inbound',
    tag: 'Calls, messages, and inquiries turned into action.',
    what: 'Inbound is where calls, messages, and inquiries come in and become something you can act on — a new project, a logged incident, or a lead to follow up.',
    how: [
      'Review incoming items as they arrive.',
      'Turn each one into the right next step — a project, an incident, or an inquiry.',
      'Configure how voice and message intake is handled.',
    ],
    why: 'Opportunities and problems both arrive as messages. A single intake that routes them to the right place is how nothing important slips through.',
    section: 'business',
  },
  projects: {
    title: 'Projects',
    tag: 'Active work, managed from start to done.',
    what: 'Projects is the management hub for active work. Each project moves through real stages derived from its status, keeps a lifecycle trail, and carries inline discussions so the thinking lives with the work.',
    how: [
      'Open a project to see its stage, history, and discussion.',
      'Update its status and the stage follows automatically.',
      'Archive finished work so the active list stays focused.',
    ],
    why: 'Work that is tracked gets finished; work that lives in your head gets dropped. This keeps every effort visible until it is truly done.',
    section: 'business',
  },
  practice: {
    title: 'Practice',
    tag: 'Operations and client growth for a practice.',
    what: 'Practice is the operations surface for a service practice — the place to run client-facing work and grow the client base with a guided, ethical acquisition flow.',
    how: [
      'Use the operations tools to run the day-to-day of the practice.',
      'Open Client Growth to work the acquisition stages.',
      'Keep outbound on the approve-first track so nothing goes out unreviewed.',
    ],
    why: 'A practice lives or dies on steady, ethical client flow. Structure turns "hope someone calls" into a repeatable pipeline.',
    section: 'business',
  },
  tlc: {
    title: 'TLC',
    tag: 'The whole TLC office in one workspace.',
    what: 'TLC is the single workspace that runs TLC Therapy Solutions end to end — intake, practice operations and the clinician roster, and the referral/outreach assistant — as three views of the same office instead of scattered tabs.',
    how: [
      'Open Practice to run day-to-day operations and match clients to a preferred provider.',
      'Open Intake to turn incoming calls and messages into a project, incident, or lead.',
      'Open Assistant to work the referral database and outreach, one geographic circle at a time.',
    ],
    why: 'One office, one place. Running intake, operations, and outreach from a single workspace is how nothing about the practice falls between the seams.',
    section: 'business',
  },
  opportunities: {
    title: 'Dev/Ops',
    tag: 'The builder/operator workspace for the platform itself.',
    what: 'Dev/Ops is the problem-solving workspace — where the system itself is built, observed, and improved. It is the Dev/Ops half of the input-to-output surface, paired with the listening Council Chamber.',
    how: [
      'Bring a problem or build request here and work it through.',
      'Watch the operational signals the platform exposes.',
      'Hand structured work off to the right surface.',
    ],
    why: 'The tools that run the family also run themselves here. Keeping that work in the open is how the platform stays trustworthy and improvable.',
    section: 'business',
  },
  crm: {
    title: 'CRM',
    tag: 'One shared, consent-respecting acquisition backbone.',
    what: 'CRM is the single relationship engine every funnel rides on — businesses, pipelines, and follow-up in one place, with a consent gate and draft-only outreach so nothing goes out without your say.',
    how: [
      'See live inquiries and leads federated from across the app.',
      'Move a lead along its pipeline as the relationship grows.',
      'Review draft follow-ups and approve what should actually send.',
    ],
    why: 'Relationships are the real asset of any business. One honest backbone — that asks consent and never auto-blasts — protects them while it grows them.',
    section: 'business',
  },
  relationships: {
    title: 'Relationships',
    tag: 'Who can do what — by the relationship between two people.',
    what: 'Relationships is where access stops being "is someone signed in" and becomes what the relationship grants. It models three relationships — guardian and child, family, and landlord and tenant — with an explicit can/can\'t matrix, and it is where you set the parts that are yours to set.',
    how: [
      'Open Matrix to see, live from the model, exactly what each role can and cannot do.',
      'In Guardian & Child, set what a child can do — child-safe by default, with outbound and sensitive actions locked or ask-first.',
      'In Landlord & Tenant, run the rent roll, maintenance, rent records (no money moves), notices, and messages — each side scoped to its own.',
    ],
    why: 'A child should do age-appropriate things and not spend money; a tenant should see their unit and not your portfolio. Making the relationship the unit of permission keeps that true by design, not by hope.',
    section: 'business',
  },
  inventory: {
    title: 'Inventory',
    tag: 'A real inventory system of record (derived on-hand).',
    what: 'Inventory is a genuine inventory-control system: on-hand quantities are derived from an append-only ledger of movements, so the count is always provable rather than typed over.',
    how: [
      'Add items and record movements (received, used, adjusted) as they happen.',
      'Read the derived on-hand — it reflects the full movement history.',
      'Run counts to reconcile reality against the ledger.',
    ],
    why: 'Inventory you cannot trust is worse than none. A movement ledger means every count traces to something that actually happened.',
    section: 'business',
  },
  center: {
    title: 'Command, Control & Serve',
    tag: 'The steward\'s seat — see, command, control, serve.',
    what: 'The Center is the steward\'s cockpit: it composes the platform\'s real operating surfaces — the ops board, quality proof, orchestration, and the conflict loop — under four postures: See, Command, Control, Serve. It is braked by design (it reads and decides; it never runs off-leash).',
    how: [
      'Start in See to read the live state of the system.',
      'Move to Command and Control to direct work.',
      'Use Serve to act for the family and community.',
    ],
    why: 'A complex system needs one seat to govern it from. This is where the human stays in charge — with the receipts in front of them.',
    section: 'business',
  },
  admin: {
    title: 'Admin',
    tag: 'Quiet utility surface for switching to the sovereign hosts.',
    what: 'Admin is a quiet utility page, not a marketing surface. It shows how to reach the family\'s own sovereign hosts (the NAS over Tailscale or the local network) and lists the internal surfaces that run there.',
    how: [
      'Open it from the footer link or the ?view=admin address.',
      'On the public site it shows the Tailscale/LAN addresses to switch to.',
      'On the internal network it lists the live internal surfaces.',
    ],
    why: 'The serious internal tools live on the family\'s own hardware. This is the quiet door to them — access is the network itself, not a password here.',
    section: 'business',
  },

  // ── Capture & create ───────────────────────────────────────────────────────
  notes: {
    title: 'Notes',
    tag: 'Capture a thought before it slips away.',
    what: 'Notes is the quick-capture space — the thinking space where a thought, an idea, or something you want to hold onto gets written down before it is lost.',
    how: [
      'Jot the thought the moment you have it.',
      'Come back later to sort, keep, or carry it into Study or Create.',
      'Keep it light — capture first, organize second.',
    ],
    why: 'The mind is for having ideas, not holding them. Capturing freely is the first step of the capture-reflect-create flow.',
    section: 'create',
  },
  study: {
    title: 'Study',
    tag: 'A private space to sit with the Word and reflect.',
    what: 'Study is a private reflection space for the study circle — a place to sit with Scripture and the Word, work through deep reflections, and distill them into plain, lasting takeaways. It honors the whole Godhead — Yahweh the Father, Jesus the Son, and the Holy Spirit — even-handedly.',
    how: [
      'Bring a passage or a question and reflect on it here.',
      'Use the connections to follow a theme across Scripture.',
      'Finalize a deep reflection into a plain, keepable form.',
    ],
    why: 'Reflection that is captured becomes formation. This is where time with the Word turns into something you carry, not just a moment that passed.',
    section: 'create',
  },
  create: {
    title: 'Create',
    tag: 'Make a document or image, right in the app.',
    what: 'Create is a document and image workspace built into the app — write a document or compose an image and export it (PNG/JPG), all offline and dependency-free. It is the "produce" end of capture → reflect → create.',
    how: [
      'Pick a workspace type and start composing.',
      'Lay out text and images on the canvas.',
      'Export to an image file when it is ready to share.',
    ],
    why: 'Ideas become useful when they take a shareable shape. Making them here keeps the whole flow — from a Note to a finished piece — inside one tool you own.',
    section: 'create',
  },
  cameras: {
    title: 'Cameras',
    tag: 'Your cameras, inside the app, from your own server.',
    what: 'Cameras shows the family\'s own cameras from the family\'s own NAS: a snapshot of each one every five seconds while the tab is open, and full motion in place when you tap a tile. It works the way tinyCam Pro and the other camera apps work: the NAS signs in to the camera maker once, then pulls video straight from each camera. Nothing goes through a stranger\'s cloud to reach you.',
    how: [
      'Open Cameras. If you see the sign-in form, the NAS is up and simply has no cameras yet.',
      'For Wyze: press Open the Wyze API key page, sign in there with your Wyze email and password, press Create an API Key, and copy the API ID and API Key it shows (the key is shown once).',
      'Come back, fill in the four boxes (Wyze email, Wyze password, API ID, API Key) and press Sign in and add my cameras. What you typed stays on this device until the NAS accepts it, so a reload never makes you type it again.',
      'Press Hear the steps to have them read aloud, start to finish.',
      'Every camera that answers is live in its tile, all the time; a view that drops reconnects itself and says how many times. The switch at the top turns live tiles off for frames every 5 s if a device struggles.',
      'Press Big on any camera for the large view; press Close to take it down.',
      'Views: press + View on any camera to add it to the view at the top; drag the handle (or use the arrows) to put them in your order while they stream; choose how many across (Auto, 1 to 4); make as many views as you want with + New view and name them. Remove or Clear takes them down.',
      'Every control is on its camera: Big (the large view), + View, Record and keep, the clip count, Garage when the camera has a door, Why? when the picture is blank.',
      'In a view or in the window, click a camera\'s picture (or press Select on a remote) to make it the largest; click it again and every camera goes back to where it was. Nothing stops streaming in between.',
      'Record keeps clips on the NAS only. In Recordings, the ↓ beside a clip opens Download: Original, Ultra (4K), Extra large (2.5K), Large (1080p), Medium (720p) or Small (480p), each the best picture that fits (a camera that records 1080p gives its full picture for every size from Large up, never stretched), with its size shown (measured once made, estimated before). A size not made yet is made on the NAS first; the menu shows its place in line and the file saves when it is ready.',
      'In Recordings, a tap on a clip plays it here from the NAS; the ↓ beside it offers every size to Watch (in place) or Download. Nothing is saved unless you choose Download.',
      'Setup → Add a system you own: pick RTSP/RTMP, ONVIF, HTTP snapshot/MJPEG or any source line, fill the boxes (the preview hides the password), press Add and test — the NAS registers the camera and asks it for one picture, and says "works" with the picture\'s size and time, or the camera\'s own reason. Test asks again; Remove takes it out. Ring signs in the same way as Wyze, with the code Ring sends. Signed up with Google or Apple? Set a password in that maker\'s own app once; their systems only take their own sign-in.',
      'After every deploy and every half hour, a witness on the NAS checks that the cameras still answer; a drop opens a prioritized incident the lane fixes first.',
      'A camera the Wyze app shows offline is counted on the wall as off at the camera itself, apart from one that is on but out of the NAS\'s reach; press Why? on its tile for Wyze\'s own word.',
      'A Wyze camera the NAS cannot reach on its own network (another house, old firmware) rides the Wyze bridge on the NAS, the relay road the Wyze app itself uses; Setup shows the bridge in one line and a tile\'s Why? names its road and lets the owner choose one.',
      'A live picture is never seeked: a tile that trails live catches up by playing a little faster, and one more than 12 s behind opens a fresh stream, so the same seconds never replay.',
      'A live tile tends itself: a picture that stops moving for six seconds reconnects by itself and says so; a picture that falls behind is pulled back to now. In a grid, in a view with more than one camera, and in the window, each tile plays the camera\'s own smaller substream so a Firestick carries several at once; the camera you make the largest, or watch alone, plays in HD.',
      'Under every camera a line says how it has been doing this hour from the NAS\'s own numbers: its rate, codecs, up%, and drops while someone watched. Why? on a camera that dropped lists the drops with their times. A camera that sends only H.265 gets an H.264 twin on the NAS, and a device that cannot decode H.265 plays the twin by itself.',
      'Four sections inside Cameras: Live (your views and every camera), Recordings (the disk budget and the clips), Who can see (access links and screen codes), Setup (the service, the live-tile switch, another camera system, a different Wyze account). Nothing is below the cameras to scroll for.',
      'A tile with no picture names the reason under its name. Press Why? and the NAS answers in plain words from its own log: unreachable on its network (a camera at the other house), firmware without DTLS, a refused sign-in, or asleep.',
      'Doors: a camera with a Wyze garage controller gets a Garage button at the top of the tab and on its tile. It sends the same one command the Wyze app sends, through the NAS, with no video in the way; it works when the picture is blank. The button rests three seconds so a door is never told twice.',
      'You never type the Wyze sign-in twice. The NAS keeps it; if the restreamer ever comes back with no cameras, press Add my cameras again (or wait a moment: the NAS re-adds them itself).',
      'Window puts the cameras of a view into one full-size window that fits them to the screen; Smaller and Bigger set the size (kept with the view, so a TV that cuts its edges is set once); Back, Esc or Close leaves.',
      'Who can see the cameras: the owner presses Give someone access, names the person, picks every camera or only some, how long (or until taken back) and whether the doors are included, and gets a link shown once. Text it or hand over the phone; opening it gives that device access with nothing to type and no password ever shared. Take back ends it that moment.',
      'The live view has a Road chooser: Auto picks the road that has worked best on this device (MP4 or HLS) and swaps one that fails; you can pin MP4 or HLS. The measured record for each road is shown under the player. Frames every 5 s are the road that always works.',
      'A TV or any screen with no key: open Cameras on it and it shows a six-letter code and a QR. Scan the QR with your phone, or type the code into Who can see the cameras on your phone, press Let this screen in, and the TV opens on its own. Nothing is typed on the TV.',
      'Recorded loops: in the Recorded loops panel press Record on a camera and choose how long to keep it (a day to a year). One disk budget rules them all and the oldest clip goes first. Press Clips to play what a camera kept, by day and time.',
      'Any other system you own (Ring, ONVIF, RTSP) is one line in the restreamer\'s config.',
      'If the camera service is behind its code, the tab says so and offers Update the camera service now; one press, no terminal.',
    ],
    why: 'The home is the family\'s business. Seeing your own doors and yards from the same app that holds your money, your lessons and your church, served by hardware you own, is the whole point of a family operating system.',
    when: 'Open it when you want to see the house, or once, as the Wyze account owner, to sign in so everyone in the family can.',
    section: 'start',
  },
  voice: {
    title: 'Voice',
    tag: 'Listen to anything, in a voice you choose.',
    what: 'Voice lets you listen to text read aloud in a chosen voice — a free system voice today, with consent-gated personal (cloned) voices as a subscriber feature. It will never present a stand-in as a real cloned timbre, and never clones a voice without consent.',
    how: [
      'Pick a voice from the picker.',
      'Send text to be read aloud and listen.',
      'Enroll a personal voice only with the speaker\'s own consent.',
      'On a TV the Read Aloud controls sit on the two sides of the screen, always there: play on the left, speed, voice, colors and follow-along on the right. Sides / Tall in its header flips it and the choice is kept on that screen.',
      'Full screen (on the left rail) leaves only the Word and the voice; Back on the remote, Esc, or the faint Controls mark in the corner brings the controls back.',
      'On a TV the bottom bar also has Up and Down, which move the page most of a screen per press, and every list opens to its full height so nothing is cut off.',
      'After a reading, the panel says what it did, including the waits between sentences and where the longest one was, so a slow reading comes with its numbers.',
      'The same line says the pace: what pace the voice spoke at, whether the player stretched it (below 1× slurs words), about how many letters a second you heard, and whether this device took longer to play a sentence than the sentence was. Changing speed mid-reading asks the voice again at the new pace from the next sentence, so nothing is stretched.',
    ],
    why: 'Hearing the words opens the app to people who would rather listen than read — the "hear" half of seeing and hearing, built for every age and ability.',
    section: 'create',
  },
  library: {
    title: 'Library',
    tag: 'Books built from the house\'s own writing, with a reader.',
    what: 'Library holds books assembled from the household\'s own corpus, with an in-app reader whose chapters link back into the live app. Reading is open to every signed-in user; the build Studio is family-gated.',
    how: [
      'Open a book and read it in the built-in reader.',
      'Follow a chapter\'s links back to the live surfaces it references.',
      'If you have Studio access, assemble new books from the corpus.',
    ],
    why: 'The family\'s own thinking, gathered into books that point back at the working app, turns scattered writing into a library that teaches the system.',
    section: 'create',
  },
  recipes: {
    title: "Chef's Corner",
    tag: 'Recipes, scaled and converted — start with Chef Mario\'s.',
    what: "Chef's Corner is the recipe surface, starting with the Poe Family Vegan Recipes by Chef Mario. It scales servings, converts between metric and American units honestly, and can even read a recipe from a photo. Your own added recipes are saved privately.",
    how: [
      'Open a recipe and set the number of servings — the amounts rescale.',
      'Switch units between metric and American as you like.',
      'Add your own recipe, or import one from a photo.',
    ],
    why: 'Good food is part of a good life. A recipe that scales and converts itself takes the friction out of cooking for however many are at the table.',
    section: 'create',
  },

  // ── Church & worship ───────────────────────────────────────────────────────
  church: {
    title: 'Church',
    tag: 'The home for worship, service, and church life.',
    what: 'Church is the gathering place for everything the congregation does together — worship and the order of service, the choir, the Word, Scripture, learning, conferences, and community venues. Its sub-tabs run across the top.',
    how: [
      'Use the sub-tabs to move between Choir, Order of Service, The Word, Scripture, Learn, and more.',
      'The home view holds prayer requests and the church\'s shared voice.',
      'Staff tools (Harvest, Video Wall, Observation) appear for church staff.',
    ],
    why: 'A church runs on many moving parts. Gathering them in one place — built for an elderly, tech-novice congregation first — is how the work of worship stays simple to do.',
    section: 'church',
  },
  'church:home': {
    title: 'Church Home',
    tag: 'Prayer requests and the church\'s shared voice.',
    what: 'The Church home view is the front door of church life — where prayer requests are raised and carried, and where the congregation\'s shared voice and notices live.',
    how: [
      'Add a prayer request and mark it as it is prayed and sent.',
      'Add to the church\'s shared voice.',
      'Move into a sub-tab for choir, the Word, or learning.',
    ],
    why: 'Prayer and a shared voice are the heartbeat of a congregation. Keeping them at the front keeps the people, not just the programs, at the center.',
    section: 'church',
  },
  'church:engagement': {
    title: 'Engagement',
    tag: 'How the congregation is connecting and taking part.',
    what: 'Engagement shows how the congregation is connecting and participating — a read on who is taking part so leaders can shepherd, not just broadcast.',
    how: [
      'Review the engagement signals the surface gathers.',
      'Notice who may be drifting and reach out.',
      'Use it to plan what the body actually needs next.',
    ],
    why: 'Shepherding starts with knowing the flock. Seeing engagement helps leaders care for people by name instead of guessing at a crowd.',
    section: 'church',
  },
  'church:choir': {
    title: 'Choir',
    tag: 'The songbook, renditions, and how the choir has sung.',
    what: 'Choir is the music surface — a searchable songbook cross-referenced to Scripture and theme, the renditions of each song (the different ways the choir has sung it), and keyboardist notes on key and arrangement.',
    how: [
      'Search the songbook by Scripture or theme and add a song to a service.',
      'Open a song to see its renditions and how it was sung before.',
      'Read the keyboardist notes for key and arrangement help.',
    ],
    why: 'A choir\'s repertoire is hard-won knowledge. Capturing it — songs, renditions, and how-to-play — means it is never lost when memories fade or singers move on.',
    section: 'church',
  },
  'church:program': {
    title: 'Order of Service',
    tag: 'One master order of worship, shared to every team.',
    what: 'Order of Service is the single master plan for a Sunday. From that one order, each team — choir, pulpit, music, media, ushers, hospitality — gets its own derived view, and the closing loop reconciles what was planned against what actually happened.',
    how: [
      'Build the master order for the service. A steward can start it from an Order of Service already filed on Choir → Team Docs: tap "From Team Docs or email", choose the order, and its words load into an editable box with a preview of the segments before anything is saved.',
      'Each team reads its own slice, derived automatically.',
      'After the service, reconcile actual against planned to learn for next time.',
    ],
    why: 'When every team works from one source, the service flows. Reconciling afterward turns each Sunday into a better blueprint for the next.',
    section: 'church',
  },
  'church:pulpit': {
    title: 'The Word',
    tag: 'Sermons and messages, by speaker, kept and searchable.',
    what: 'The Word is where sermons and messages live — attributed to a real speaker (one canonical identity, not loose spellings), kept and made searchable so a message preached once can be found and revisited.',
    how: [
      'Browse messages by speaker or topic.',
      'Open one to read or present it.',
      'Follow a message\'s lineage when it is re-preached.',
    ],
    why: 'The preaching is the heart of the gathering. Keeping it — well-attributed and findable — lets the Word keep working long after Sunday.',
    section: 'church',
  },
  'church:scripture': {
    title: 'Scripture',
    tag: 'A themed Scripture library, read through His love.',
    what: 'Scripture is a themed library of passages backing the spiritual life of the app — grouped by theme, read through the lens of His perspective and His love, with grace and truth held together and no condemnation. Public-domain translations are shown verbatim; others are linked.',
    how: [
      'Browse by theme to find passages that speak to a need.',
      'Open a passage to read it and follow its cross-references.',
      'Use it as the backbone for Study and for Learn.',
    ],
    why: 'The Word is the source of answers. A library that fetches the real text — never invented or paraphrased without saying so — keeps that source trustworthy.',
    section: 'church',
  },
  'church:learn': {
    title: 'Learn',
    tag: 'Self-paced courses that teach how to think, not what to conclude.',
    what: 'Learn is the teaching engine — courses and lessons that run through one paced arc (open, teach, engage, apply, send-off). It includes a discernment track that teaches how to think through a charged claim, with every side labeled and sourced.',
    how: [
      'Pick a course or lesson and move through it at your own pace.',
      'Engage with the practice and reflection steps, not just the reading.',
      'Carry the apply step into real life — that is where it lands.',
    ],
    why: 'Formation, not just information. Teaching the how of thinking — fairly, with sources — equips people to walk wisely instead of just handing them a conclusion.',
    section: 'church',
  },
  'church:eternal-algorithms': {
    title: 'Eternal Algorithms',
    tag: "Yahweh's if/then truths as decision-logic — studies for honest self-examination.",
    what: 'A public study series that reads Yahweh\'s conditional (if/then) truths as His eternal decision-logic. Entry #1, Conditional Truth, is about the gap between what we say we believe and what we actually do. Every point is anchored in Scripture (the Word is the arbiter), held in both mercy and accountability, and open-handed — we are still piecing together the Truth.',
    how: [
      'Read the teaching — tap "Go deeper" on any point to see the fuller treatment and the Scripture behind it.',
      'Answer the self-examination honestly; your answers stay on your device only, never sent anywhere.',
      'Run the belief-vs-action round — each choice is scored on the same eight Yahweh axes the Generations game uses — solo or in a family / team Game Night.',
    ],
    why: 'Doing the word, not just hearing it, is the proof of real agreement (James 1:22). A mirror held in grace and truth helps a person close the distance between profession and action — for the soul, and for the Kingdom.',
    section: 'church',
  },
  'church:conference': {
    title: 'Conference',
    tag: 'Register for and run a conference event.',
    what: 'Conference handles a conference end to end — open registration without a login, an optional account on-ramp that links the signup to the app, and a day-of variance view comparing who was anticipated against who actually came.',
    how: [
      'Share the open registration so anyone can sign up.',
      'On the day, use check-in to mark arrivals.',
      'Read the variance view to see no-show rate, meals served, and rooms used.',
    ],
    why: 'Events are expensive to run blind. Knowing anticipated-vs-actual turns guesswork about food, space, and follow-up into numbers you can plan on.',
    section: 'church',
  },
  'church:events': {
    title: 'Venues',
    tag: 'Community use of the campuses — no double-booking.',
    what: 'Venues manages community use of the church campuses — funerals, weddings, and gatherings — with a no-double-book engine, clear responsibilities, and the real revenue each booking brings.',
    how: [
      'Request or schedule a campus for an event.',
      'The engine blocks conflicts so two events never collide.',
      'Track responsibilities and the revenue for each booking.',
    ],
    why: 'The buildings are a gift to the community and a real resource. Booking them cleanly serves the neighborhood without chaos or collisions.',
    section: 'church',
  },
  'church:posts': {
    title: 'From the Office',
    tag: 'What the church office puts up each week.',
    what: 'The Bible study class points, the Bible trivia with every week behind it, the Bible reading, the calendar, the letter and the flyers, read from the church’s own website.',
    how: [
      'Tap a picture to make it larger.',
      'Read the trivia question, then tap Show the answer.',
      'Tap Show older weeks to go back.',
    ],
    why: 'What the office works on each week is easy to find, without leaving the app.',
    section: 'church',
  },
  'church:movies': {
    title: 'Movie Night',
    tag: 'Pick the exact seat you want.',
    what: 'Movie Night shows the room as seats. A gift toward the cause holds the seat you pick. Everybody is welcome without giving, and sits where a seat is open.',
    how: [
      'Tap the part of the room, then tap your seats.',
      'Give by one of the church’s ways to give, with your code in the note.',
      'Keep your code. It opens your seats on any phone.',
    ],
    why: 'What comes in goes to something the community needs, and the page says what that is and how far along it is.',
    section: 'church',
  },
  'church:harvest': {
    title: 'Harvest',
    tag: 'No service recording lost — every video fans out.',
    what: 'Harvest reads every service we have from its own words, in our own house, and keeps what it gave: points, scriptures, stories, questions, music and the call to give, each with the minute it happened.',
    how: [
      'Tap a service, then tap a time to hear it right there.',
      'Type or speak into Find what was said to look through every service at once.',
      'A new service is read by itself within minutes of its words arriving, about two days after the service.',
      'Whoever runs it can still mark something by hand, and that mark stays.',
    ],
    why: 'Every recording is seed. Harvesting all of it — and proving none was dropped — multiplies one service into a week of nourishment.',
    section: 'church',
  },
  'church:videowall': {
    title: 'Video Wall',
    tag: 'Drive the sanctuary screens from the app.',
    what: 'Video Wall is the staff surface for driving what the sanctuary screens show — lyrics, Scripture, and lower-thirds — sent out over the church network to the displays.',
    how: [
      'Choose what the wall should show.',
      'Push lyrics or Scripture live during worship.',
      'Keep the screens in step with the order of service.',
    ],
    why: 'What the room sees shapes the worship. Driving it from the same app that holds the songs and the order keeps the screens true to the plan.',
    section: 'church',
  },
  'church:observe': {
    title: 'Observation',
    tag: 'A steward space for watching church operations.',
    what: 'Observation is a staff-only space for watching how church operations are running — a quiet read on the systems behind the gathering.',
    how: [
      'Open it as church staff to see the operational read.',
      'Watch for anything that needs attention.',
      'Act through the right surface when something is off.',
    ],
    why: 'Smooth Sundays are built on systems no one in the pew sees. A place to watch them keeps the unseen work healthy.',
    section: 'church',
  },

  // ── Pricing / front door ───────────────────────────────────────────────────
  'church:my-record': {
    title: 'My Record',
    tag: 'Your own church record, your document shelf, and what the office can see.',
    what: 'My Record is yours. It holds your member record, filled in by you and nobody else, the covenant you signed, and your own shelf of documents. A document on your shelf stays private until you choose to share it with the church office.',
    how: [
      'Fill in or correct your record whenever something changes. Only you can write it.',
      'Add a document to your shelf as a file, or note where the paper actually is.',
      'Tap share on a document only when you want the office to see it. You can stop sharing it at any time.',
      'Use the export to take a copy of your whole record with you.',
    ],
    why: 'Your record belongs to you. Keeping it in your own hands, and sharing only what you choose, is how a church can know its people without anyone being sorted or exposed.',
    more: 'Office stewards see a separate roll tab that only they can open; the server decides who sees it, not this screen. Your giving is never on your member record. Your own giving history lives in the Give panel on the Church tab.',
    section: 'church',
  },
  'church:clothes': {
    title: 'Clothes Ministry',
    tag: 'What came in, who it went to, and how it is spread.',
    what: 'Whoever runs the clothes ministry writes down what comes in, gives it to people, and sees who has waited longest. Only they and the church office can open it.',
    how: [
      'Tap What came in to write down clothes, how many, who brought them, and a picture.',
      'Tap Give something, find the person or add them by first name, and choose what they are taking. The count goes down by itself.',
      'Tap How it is spread to see how many different people were helped and what is running low.',
    ],
    why: 'What comes in can reach many people and not only a few, and somebody with no phone and no address is still known by name.',
    section: 'church',
  },
  'church:giving-book': {
    title: 'Giving Book',
    tag: 'The church office’s book of what the church received, and the statements it issues.',
    what: 'The Giving Book is the church office’s record of gifts received. A steward uploads the payment app’s statement, each lump deposit is split back into the gifts it was made of and checked against the bank, and the month-end reports and each member’s contribution statement come from the same rows.',
    how: [
      'Upload the statement file. Reading it shows what was found and changes nothing.',
      'Confirm who each gift came from. A proposed match stays a proposal until a steward confirms it.',
      'Press the button to write the gifts into the book.',
      'Choose a person and issue their contribution statement for the year.',
    ],
    why: 'It replaces re-typing the same numbers into three spreadsheets, and it gives every giver a statement the church can stand behind at tax time.',
    when: 'Open it after each deposit, at month end, and in January when members need their statements.',
    more: 'Only the church office sees this tab. It never reads a giver’s own private ledger, and it never appears on a member’s record.',
    section: 'church',
  },
  databack: {
    title: 'Your Data',
    tag: 'Bring your photos, mail and files home from a company’s cloud.',
    what: 'Your Data walks you, one step at a time, through getting your own photos, mail and files out of a company’s cloud and onto something you own. Each step says exactly what to tap, and nothing is ever deleted until you have checked that everything arrived.',
    how: [
      'Choose the service your things are in.',
      'Follow the one step on screen: ask for your copy, then save it when it is ready.',
      'Do the safety check to make sure everything arrived before you delete anything.',
    ],
    why: 'What you made should live where you can always reach it, not only where a company keeps it. A company’s copy can arrive incomplete, so the safety check comes first.',
    section: 'records',
  },
  about: {
    title: 'About',
    tag: 'What PoeTech is, who it serves, and the plans.',
    what: 'About is the front door — what PoeTech is, the community-first mission behind it, and the plans available. It is where you can see pricing and subscribe, and where the modules being built (and how to vote on what comes next) are laid out.',
    how: [
      'Read the mission and what the platform stands for.',
      'Compare the plans and what each unlocks.',
      'Vote on the modules you most want built next.',
    ],
    why: 'Knowing what a tool is for — and who it is built to serve — is the start of trusting it. This page answers that before you commit a thing.',
    section: 'start',
  },

  // ── Reactions key (the "Images of the Godhead" legend) ─────────────────────
  // Not a nav tab — a shared reference reachable from the "?" beside any reaction
  // control. The KEY itself (each symbol + meaning + Scripture) is rendered by
  // ReactionKey.jsx straight from lib/reactions.js, the SAME source the picker's
  // hover reads, so this never duplicates the meanings (legend: 'reactions').
  reactions: {
    title: 'Reaction key — the Images of the Godhead',
    tag: 'What each reaction symbol means and the Scripture behind it.',
    what: 'The reactions on messages and decisions are not just a heart and a thumbs-up. Most of them are images of Yahweh — the Father, the Son, and the Holy Spirit — each drawn from a specific verse: the Lion of Judah, the Lamb of God, the Dove of the Spirit, the Cloud of Glory, and more. This key names every symbol so you can react with the one that fits how the Word landed.',
    how: [
      'Read the key below: it is grouped by the Son, the Spirit, and the Father, with the plain reactions (Like, Love, Amen, Wrestling) at the top.',
      'Each row shows the symbol, what it means when you tap it (how the Word landed), and the Scripture it comes from.',
      'On any message or decision, tap "React" to open the same palette — hover a symbol there and you will see this same meaning and verse.',
      'Tap your reaction to add it, tap it again to remove it; you carry one reaction per item, and the counts add up for everyone to see.',
    ],
    why: 'These symbols are a language for how Scripture meets you — humbled like the Lamb, emboldened like the Lion, given peace like the Dove. Learning the key lets the whole body react with meaning, not just a like, and keeps every reaction anchored to the Word.',
    more: 'The key is read straight from the one reaction registry the picker uses, so it can never fall out of step with what the app actually offers — add a reaction and it appears here automatically, with its verse.',
    section: 'church',
    legend: 'reactions',
  },
};

// -----------------------------------------------------------------------------
// THE USER ROADMAP — the "what is the experience" overview + first-run tour.
// Major sections of the app, each a short journey: where to start, what each
// stop is for, and how the pieces connect. The walkthrough and the "how this
// works" overview both render from this. Each step's `to` navigates the app.
// -----------------------------------------------------------------------------
export const ROADMAP = [
  {
    key: 'start',
    title: 'Start here',
    blurb: 'PoeTech is your family operating system — money, church, business, and the things you make, all in one place you own. Here is the lay of the land.',
    steps: [
      { label: 'Big Picture', to: { view: 'overview' }, why: 'Your home base — the whole picture at a glance.' },
      { label: 'About & plans', to: { view: 'about' }, why: 'What this is, who it serves, and what each plan unlocks.' },
    ],
  },
  {
    key: 'money',
    title: 'Your money',
    blurb: 'See where you stand, keep an honest ledger, and look ahead. Each view reads from the one below it, so the numbers stay true top to bottom.',
    steps: [
      { label: 'Big Picture', to: { view: 'overview' }, why: 'The temperature of everything in one screen.' },
      { label: 'Money', to: { view: 'books' }, why: 'The ledger of record — accounts, transactions, debts, calendar.' },
      { label: 'Forecast', to: { view: 'forecast' }, why: 'Where the money is headed, with what-if scenarios.' },
      { label: 'Markets', to: { view: 'markets' }, why: 'A simple watchlist for symbols you follow.' },
    ],
  },
  {
    key: 'church',
    title: 'Church & worship',
    blurb: 'Everything the congregation does together — built first for an elderly, tech-novice church, so it stays simple. Plan the service, keep the music and the Word, and learn.',
    steps: [
      { label: 'Church home', to: { view: 'church', churchView: 'home' }, why: 'Prayer requests and the church\'s shared voice.' },
      { label: 'Order of Service', to: { view: 'church', churchView: 'program' }, why: 'One master plan, shared to every team.' },
      { label: 'Choir', to: { view: 'church', churchView: 'choir' }, why: 'Songbook, renditions, and how the choir has sung.' },
      { label: 'The Word', to: { view: 'church', churchView: 'pulpit' }, why: 'Sermons kept and searchable, by speaker.' },
      { label: 'Scripture', to: { view: 'church', churchView: 'scripture' }, why: 'A themed library, read through His love.' },
      { label: 'Learn', to: { view: 'church', churchView: 'learn' }, why: 'Self-paced courses that teach how to think.' },
    ],
  },
  {
    key: 'create',
    title: 'Capture & create',
    blurb: 'A simple flow from a fleeting thought to a finished piece: capture it, reflect on it, make something, and hear it read back.',
    steps: [
      { label: 'Notes', to: { view: 'notes' }, why: 'Capture a thought before it slips away.' },
      { label: 'Study', to: { view: 'study' }, why: 'Sit with the Word and distill your reflections.' },
      { label: 'Create', to: { view: 'create' }, why: 'Make a document or image and export it.' },
      { label: 'Voice', to: { view: 'voice' }, why: 'Listen to anything in a voice you choose.' },
      { label: 'Library', to: { view: 'library' }, why: 'Books built from the house\'s own writing.' },
      { label: "Chef's Corner", to: { view: 'recipes' }, why: 'Recipes that scale and convert themselves.' },
    ],
  },
  {
    key: 'records',
    title: 'Where your records live',
    blurb: 'Every kind of record has one home. Tap a stop to go straight there. Each one says what it holds and who else can see it.',
    steps: [
      { label: 'Legal papers and making PoeTech official', to: { view: 'books', booksView: 'legal' }, why: 'Your legal shelves, the steps with who does each one, and what PoeTech owns.' },
      { label: 'Tax years', to: { view: 'books', booksView: 'taxes' }, why: 'Every year’s tax documents, the originals still printable.' },
      { label: 'The family plan', to: { view: 'books', booksView: 'plan' }, why: 'The written financial plan and the records that keep it honest.' },
      { label: 'Your church record and shelf', to: { view: 'church', churchView: 'my-record' }, why: 'Your own record and documents, private until you share them.' },
      { label: 'Your own giving', to: { view: 'church', churchView: 'home' }, why: 'Tap Give in the bottom bar on the Church tab to see what you have given.' },
      { label: 'The church’s Giving Book', to: { view: 'church', churchView: 'giving-book' }, why: 'For the church office: gifts received and contribution statements.' },
      { label: 'Bring your things home', to: { view: 'databack' }, why: 'Get your photos, mail and files out of a company’s cloud, safely.' },
    ],
  },
  {
    key: 'business',
    title: 'Run the business',
    blurb: 'Turn inbound into action, manage the work, grow relationships honestly, and keep operations provable — with a steward\'s seat over it all.',
    steps: [
      { label: 'Inbound', to: { view: 'inbound' }, why: 'Calls and messages turned into next steps.' },
      { label: 'Projects', to: { view: 'projects' }, why: 'Active work managed from start to done.' },
      { label: 'Real Estate', to: { view: 'rentals' }, why: 'Properties run like the business they are.' },
      { label: 'CRM', to: { view: 'crm' }, why: 'One consent-respecting acquisition backbone.' },
      { label: 'Inventory', to: { view: 'inventory' }, why: 'A real system of record with a movement ledger.' },
    ],
  },
];

// Map of roadmap section key -> its title, for help sheets that show "part of".
export const SECTION_TITLE = Object.fromEntries(ROADMAP.map((s) => [s.key, s.title]));

// -----------------------------------------------------------------------------
// RESOLVERS — turn the app's current view state into the right help key/entry.
// -----------------------------------------------------------------------------

/**
 * The help key for the surface the user is currently on.
 * @param {{view?: string, churchView?: string, booksView?: string}} ctx
 * @returns {string|null} a key into HELP, or null if none is registered
 */
export function helpKeyFor(ctx = {}) {
  const { view, churchView, booksView } = ctx;
  if (view === 'church') {
    if (churchView) {
      const k = `church:${churchView}`;
      if (HELP[k]) return k;
    }
    return 'church';
  }
  if (view === 'books') {
    if (booksView) {
      const k = `books:${booksView}`;
      if (HELP[k]) return k;
    }
    return 'books';
  }
  return view && HELP[view] ? view : null;
}

/**
 * The help ENTRY for a key, or for the current view context.
 * @param {string | {view?: string, churchView?: string, booksView?: string}} arg
 * @returns {object|null}
 */
export function helpFor(arg) {
  if (!arg) return null;
  if (typeof arg === 'string') return HELP[arg] || null;
  const key = helpKeyFor(arg);
  return key ? HELP[key] : null;
}

// Every registered help key, for tests and for any "index of help" surface.
export const HELP_KEYS = Object.keys(HELP);
