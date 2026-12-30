// bus-invite: a link that seats one person on the bus ministry's list when they open it and sign in (0412, DR-2451).
// Darrell 2026-12-27: add him and send the invite, in one go; and at 12:17: a cell number should not matter, Wi-Fi
// is enough. So the link is the invite: scanned off a screen, or carried by any app the office already uses.
import { smsHrefTo } from './messages-invite.js';

export const BUS_JOINED = 'poetech:bus-joined';
const KEY = 'poetech.bus-invite';
const SHAPE = /^bus-([0-9a-f]{64})$/;

export const busInviteLink = (token, origin = window.location.origin) => `${origin}/lovecorner/app/?view=church&sub=bus&join=bus-${token}`;
export const busInviteText = (d, link) =>
  `Hi ${d.displayName}. ${d.role === 'coordinator' ? 'You are set to run the bus ministry in The Love Corner app.' : 'You are on the bus ministry in The Love Corner app.'} Open this link and sign in with your phone number and a PIN you choose, and it opens for you: ${link}`;
export const inviteHref = (d, text) =>
  d.phone || !d.email
    ? smsHrefTo(d.phone, text)
    : `mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent('The bus ministry')}&body=${encodeURIComponent(text)}`;

/** The invite this phone is holding: from the link, or kept from it, because signing in can reload the page. */
export function waitingBusInvite(href = typeof window === 'undefined' ? '' : window.location.href) {
  try {
    const here = SHAPE.exec(new URL(href, 'https://x').searchParams.get('join') || '');
    if (here) {
      window.localStorage.setItem(KEY, here[1]);
      return here[1];
    }
    return SHAPE.test(`bus-${window.localStorage.getItem(KEY)}`) ? window.localStorage.getItem(KEY) : '';
  } catch {
    return '';
  }
}
export function letGoOfInvite() {
  try {
    window.localStorage.removeItem(KEY);
    const u = new URL(window.location.href);
    if (SHAPE.test(u.searchParams.get('join') || '')) {
      u.searchParams.delete('join');
      window.history.replaceState({}, '', u.toString());
    }
  } catch {
    /* nothing to let go of */
  }
}
