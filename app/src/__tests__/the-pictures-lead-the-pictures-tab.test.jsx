// @vitest-environment jsdom
// =============================================================================
// THE PICTURES LEAD THEIR OWN TAB (DR-2117)
// =============================================================================
// Darrell, 2026-12-20, on the Pictures tab of 709 Commercial St, where a full
// screen of "Add a picture" stood above 56 pictures: the pictures were "below
// the images in the database... hiding it from workers". Then: "Fix it so its
// at the top".
//
// The proof is the order on the page as it is drawn, for the manager and for
// the worker who may only add: the pictures come first, the form follows, and
// one button at the top goes to the form.
// =============================================================================
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { GalleryTab } from '../modules/properties/DoorTabs.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const door = { id: 'u1', instance_id: 'i1' };
const photos = [1, 2, 3].map((n) => ({
  id: `p${n}`,
  rental_ref: 'u1',
  kind: 'listing',
  caption: `Room ${n}`,
  storage_path: 'data:image/jpeg;base64,AAAA',
  sort_order: n,
}));

let host;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = host = null;
});
function draw(props) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(createElement(GalleryTab, { door, rooms: [], photos, ...props })));
}
const heading = (re) => [...host.querySelectorAll('h3')].find((h) => re.test(h.textContent));
const before = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('the Pictures tab opens on the pictures', () => {
  it('for a manager, the pictures come before the form that adds one', () => {
    draw({ canManage: true });
    const pictures = heading(/^Pictures \(3\)$/);
    const add = heading(/^Add a picture$/);
    expect(pictures).toBeTruthy();
    expect(add).toBeTruthy();
    expect(before(pictures, add)).toBe(true);
  });

  it('for a worker who may add but not manage, the same', () => {
    draw({ canManage: false, canAdd: true });
    expect(before(heading(/^Pictures \(3\)$/), heading(/^Add a picture$/))).toBe(true);
    expect(before(host.querySelector('li img, li button'), heading(/^Add a picture$/))).toBe(true);
  });

  it('one button at the top goes to the form', () => {
    draw({ canManage: true });
    const jump = host.querySelector('[data-testid="gallery-jump-to-add"]');
    const anchor = host.querySelector('[data-testid="gallery-add-anchor"]');
    expect(before(jump, heading(/^Pictures \(3\)$/))).toBe(true);
    expect(before(heading(/^Pictures \(3\)$/), anchor)).toBe(true);
    let went = 0;
    anchor.scrollIntoView = () => {
      went += 1;
    };
    act(() => {
      jump.click();
    });
    expect(went).toBe(1);
  });

  it('a reader who cannot add is offered neither the button nor the form', () => {
    draw({ canManage: false, canAdd: false });
    expect(host.querySelector('[data-testid="gallery-jump-to-add"]')).toBeNull();
    expect(heading(/^Add a picture$/)).toBeUndefined();
    expect(heading(/^Pictures \(3\)$/)).toBeTruthy();
  });
});
