// =============================================================================
// tlc-home-cards — the client home's care cards, each tied to a real place (pure)
// =============================================================================
// DR-2471. The approved client home names six cards: My Appointments, My
// Therapist & Care Team, Forms & Documents, Billing & Payments, Resources &
// Wellness Tools, Messages & Updates. The same brief says "only display
// features that are available and properly connected" and "do not introduce
// placeholder functionality". So a card is DRAWN only when it has somewhere
// real to go:
//
//   appointments  the practice's live scheduler (TLC_BRAND.bookingUrl)
//   care team     Match a Preferred Provider, on this door
//   resources     Mental skills, on this door
//   forms, billing, messages
//                 a client's own records. They are never kept in this app (the
//                 TLC bright line: no PHI here), so these three open the
//                 practice's secure client portal, and exist only once the
//                 practice has given its address (TLC_BRAND.portalUrl).
//
// Pure: the door passes the destinations it has; nothing is invented here.
// =============================================================================

/** The six cards, in the approved order, with what each one needs. */
export const TLC_CARE_CARDS = [
  { id: 'book', label: 'My Appointments', sub: 'Book a telehealth visit', icon: 'calendar', needs: 'booking' },
  { id: 'find-team', label: 'My Therapist & Care Team', sub: 'Connect with your clinical team', icon: 'users', needs: 'team' },
  { id: 'forms', label: 'Forms & Documents', sub: 'Complete and securely submit required forms', icon: 'folder', needs: 'portal' },
  { id: 'billing', label: 'Billing & Payments', sub: 'View statements and make payments', icon: 'coins', needs: 'portal' },
  { id: 'resources', label: 'Resources & Wellness Tools', sub: 'Tools, education, and self-care support', icon: 'bookOpen', needs: 'resources' },
  { id: 'messages', label: 'Messages & Updates', sub: 'Secure messages and important announcements', icon: 'mail', needs: 'portal' },
];

const isUrl = (v) => typeof v === 'string' && /^https:\/\//.test(v.trim());

/**
 * The cards this person can actually use, as home tiles.
 * @param {{ bookingUrl?: string, portalUrl?: string, onCareTeam?: Function, onResources?: Function }} have
 */
export function careCards({ bookingUrl = '', portalUrl = '', onCareTeam = null, onResources = null } = {}) {
  const out = [];
  for (const c of TLC_CARE_CARDS) {
    const base = { id: c.id, label: c.label, sub: c.sub, icon: c.icon };
    if (c.needs === 'booking' && isUrl(bookingUrl)) out.push({ ...base, href: bookingUrl.trim() });
    else if (c.needs === 'portal' && isUrl(portalUrl)) out.push({ ...base, href: portalUrl.trim() });
    else if (c.needs === 'team' && typeof onCareTeam === 'function') out.push({ ...base, onOpen: onCareTeam });
    else if (c.needs === 'resources' && typeof onResources === 'function') out.push({ ...base, onOpen: onResources });
  }
  return out;
}

/** The cards that are NOT drawn right now, and the one thing each waits on. */
export function careCardsWaiting(have = {}) {
  const drawn = new Set(careCards(have).map((c) => c.id));
  return TLC_CARE_CARDS.filter((c) => !drawn.has(c.id)).map((c) => ({ id: c.id, label: c.label, needs: c.needs }));
}
