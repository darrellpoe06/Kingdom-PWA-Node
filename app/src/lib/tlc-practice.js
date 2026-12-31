// =============================================================================
// tlc-practice — TLC Therapy Solutions' PUBLIC practice facts, one source
// =============================================================================
// The clinical-team roster + insurance line shown on the main app's Practice
// tab AND on business doors' Practice tab (Darrell 2026-07-07: "I want the
// practice tab to show the therapists on MooreDivahs instance"). Extracted from
// components/Practice.jsx so the door renders the SAME record, never a copy
// that drifts.
//
// PRIVACY (the TLC bright line): everything here is Christyn's PUBLIC marketing
// content — names, roles, specialties, portal links, and headshots already
// published on tlctherapysolutions.me. No clients, no PHI, nothing clinical.
// =============================================================================

// Each name carries the letters the practice itself prints on its Find Your Therapist page, read 2026-12-31 (DR-2616). A license is
// never guessed: change one here only when the practice's page or its owner says so.
export const TLC_TEAM = [
  { name: 'Christina Poe, LCSW', role: 'Founder · Lead Clinician', specialty: 'Adult · couples · faith integration · clinical consult', url: 'https://tlctherapysolutions.me/christina-poe', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---christina-poe-AR01LXjXPBFJOGxN.jpg' },
  { name: 'Sheronda Smith-Williams, LCSW', role: 'Specialist', specialty: 'Multicultural therapy · individual & family', url: 'https://tlctherapysolutions.me/sheronda-smith-williams', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---sheronda-smith-williams-ALp2egQZ9wS64pPW.jpg' },
  { name: 'Carolyn Nicole Johnson, LSW', role: 'Specialist', specialty: 'Child & adolescent · trauma-informed', url: 'https://tlctherapysolutions.me/carolyn-nicole-johnson', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---nicole-johnson-AR01N41P9Es3Xrb8.png' },
  { name: 'Candace Godbolt, LCSW', role: 'Specialist', specialty: 'Multicultural therapy', url: 'https://tlctherapysolutions.me/candace-godbolt', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---candace-godbolt-m7VDvBz2n5te0wrl.jpeg' },
  { name: 'Dr. Wamaitha Sullivan, DNP, FNP-BC, PMHNP-BC', role: 'Specialist', specialty: 'Multicultural therapy', url: 'https://tlctherapysolutions.me/find-your-therapist-flexible-career-opportunities-african-american-women-men-multicultural-illinois-communities', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/headshot---wamaitha-sullivan-dJoPzQZMVaIJMPKW.jpg' },
  { name: 'Dr. Candace Gwin, Ph.D.', role: 'Specialist', specialty: 'Clinical specialty services', url: 'https://tlctherapysolutions.me/find-your-therapist-flexible-career-opportunities-african-american-women-men-multicultural-illinois-communities', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---dr-candace-gwin-YD0ElbPRqnHxZqlv.jpg' },
  { name: 'Dr. Carileigh Jones, Ph.D.', role: 'Specialist', specialty: 'Multicultural therapy', url: 'https://tlctherapysolutions.me/find-your-therapist-flexible-career-opportunities-african-american-women-men-multicultural-illinois-communities', photo: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=200,h=200,fit=crop/YBgjBp7R8bTV8wvZ/website---headshot---carileigh-jones-m7VD3Xex4RUPGEwn.jpg' },
  { name: 'Jeffrey Boyd, LCSW', role: 'Specialist', specialty: 'Adult therapy · trauma-informed', url: 'https://tlctherapysolutions.me/find-your-therapist-flexible-career-opportunities-african-american-women-men-multicultural-illinois-communities', photo: new URL('../assets/tlc/jeffrey-boyd.jpg', import.meta.url).href },
];

export const TLC_INSURANCE =
  'Blue Cross Blue Shield · Aetna · United Health Care · Veterans Affairs · Cigna · Self-pay rates available';

// The public brand line + the two real client actions (book, learn more). The
// booking link is TLC's live Acuity scheduler; the website is their live site.
// One source so the operator Practice tab AND the client door never drift.
export const TLC_BRAND = {
  name: 'TLC Therapy Solutions',
  tagline: 'Real Solutions for Real Life.',
  blurb: 'Connect with our team of licensed mental health professionals.',
  // What a guest reads under the greeting on the home.
  guestLine: 'Sign in to manage your appointments, connect with your care team, and access your wellness resources.',
  // The practice's brand lines (DR-2471), in the order the door shows them.
  // Christ-centered care is offered, never required: every client is welcome.
  motto: 'Therapy \u2022 Support \u2022 Growth',
  care: 'Compassionate, Culturally Responsive Mental Health Care',
  faithNote: 'Christ-Centered if Desired',
  // Offered, never required (the practice, 2026-12-28).
  faithLine: 'Christ-centered therapy and faith integration are available if you want them. They are never required. Everyone is welcome.',
  website: 'https://tlctherapysolutions.me',
  bookingUrl: 'https://tlctherapysolutions-scheduleappointment.as.me/',
  // The practice's secure client portal: TherapyNotes' TherapyPortal, where a
  // client's own forms, billing and messages live (never in this app: the TLC
  // bright line, no PHI here). Scheduling is Acuity (bookingUrl above).
  // The address is the one the practice's own website links to (read from
  // tlctherapysolutions.me by a runner, 2026-12-28). While it is empty the
  // home draws no card that would need it (tlc-home-cards.js).
  portalUrl: 'https://www.therapyportal.com/p/tlctherapy61820/',
};

// Every appointment is by telehealth, and each card says so.
// The services a client can book — the SAME list the Practice tab shows, lifted
// here so the client door renders one record, not a copy that drifts.
export const TLC_SERVICES = [
  { name: 'Individual Therapy', desc: 'Telehealth · One-on-one · adult', for: 'Anxiety · depression · grief · life transitions · faith integration if desired' },
  { name: 'Couples Therapy', desc: 'Telehealth · Marriage & relationships', for: 'Communication · conflict · pre-marital · rebuilding trust' },
  { name: 'Family Therapy', desc: 'Telehealth · Multi-generation work', for: 'Parent-child · sibling dynamics · blended families' },
  { name: 'Child & Adolescent', desc: 'Telehealth · Ages 6-17', for: 'Anxiety · school refusal · behavioral · trauma · identity' },
  { name: 'Group Therapy', desc: 'Telehealth · Themed cohort groups', for: 'Connection-based healing · processing in community' },
  { name: 'Clinical Consultation', desc: 'Telehealth · For pastors & professionals', for: 'Referral guidance · faith-clinical integration if desired · supervision' },
];
