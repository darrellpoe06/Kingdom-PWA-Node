// DR-2267. Darrell 2026-12-23, over a December 13 flyer under "Current events":
// "we have an older flyer... why..." The names are the office's own, as read from
// its page that day.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { slideshowPictures, uploadPictures } from '../../functions/api/church-site.js';
import { digestChurchSite, parseChurchPage } from '../lib/church-site.js';
import { currentFlyers } from '../lib/church-flyers.js';
import { makeEvent } from '../lib/church-calendar.js';
import ChurchOfficeBoard from '../components/lovecorner/ChurchOfficeBoard.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NAMES = ['youth-christmas-service-flyer.jpg', 'church-sweater-sunday-1.jpg', 'evangelist-jadawn-bryant-1.jpg', 'men-s-fellowship-06272026.jpg'];
const PAGE = `<meta property="og:image" content="https://x/uploads/6/0/6/7/6067835/${NAMES[0]}"/><div id="wsite-content"><p>x</p></div>
<script>window.wSlideshow && window.wSlideshow.render({elementID:"1",nav:"numbers",images:[${NAMES.map((n) => `{"url":"6/0/6/7/6067835/${n}","width":"800","height":"619"}`).join(',')}]})</script><div id="footer"></div>`;
const digest = digestChurchSite({
  events: parseChurchPage({ html: '', images: uploadPictures(PAGE), slides: slideshowPictures(PAGE), fetchedAt: '2026-12-23T21:00:00Z' }),
});
const EVENTS = [
  makeEvent({ name: 'Youth Christmas Service', date: '2026-12-13', time: '11:00 AM' }),
  makeEvent({ name: 'Church Sweater Day', date: '2026-12-20' }),
  makeEvent({ name: 'New Year’s Eve Worship Celebration', date: '2026-12-31', time: '10:30 PM' }),
];
const names = (l) => l.map((f) => f.name);

let root, host;
const show = async (props) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(<ChurchOfficeBoard digest={digest} {...props} />));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});

describe('the office’s flyers', () => {
  it('PROVEN TO CATCH: every slide is read, not only the first', () => {
    expect(uploadPictures(PAGE)).toHaveLength(1);
    expect(names(digest.events.flyers)).toEqual(['Youth Christmas Service', 'Church Sweater Sunday', 'Evangelist Jadawn Bryant', 'Men S Fellowship 06272026']);
  });

  it('PROVEN TO CATCH: a flyer whose day has passed is not coming up', () => {
    const now = currentFlyers(digest.events.flyers, EVENTS, '2026-12-23');
    expect([now.current, now.latest]).toEqual([[], null]);
    expect(now.earlier).toHaveLength(4);
    const before = currentFlyers(digest.events.flyers, EVENTS, '2026-12-13');
    expect(names(before.current)).toEqual(['Youth Christmas Service', 'Church Sweater Sunday']);
  });

  it('with no calendar to ask, the newest is only the latest, never current', () => {
    const r = currentFlyers(digest.events.flyers, [], '2026-12-23');
    expect(r.current).toEqual([]);
    expect(r.latest.name).toBe('Youth Christmas Service');
  });

  it('the board leads with what is next, and folds the rest', async () => {
    await show({ events: EVENTS, todayKey: '2026-12-23' });
    const board = host.querySelector('[data-testid="church-office-events"]');
    expect(board.textContent).toMatch(/^Coming up/);
    expect(host.querySelector('[data-testid="church-office-next"]').textContent).toBe(
      'New Year’s Eve Worship Celebration: Thursday, December 31, 2026, 10:30 PM'
    );
    expect(host.querySelector('[data-testid="church-office-earlier"]').open).toBe(false);
    expect(host.querySelectorAll('[data-testid="church-office-flyer"]')).toHaveLength(4);
  });
});
