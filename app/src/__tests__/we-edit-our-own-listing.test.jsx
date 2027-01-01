// @vitest-environment jsdom
// Darrell, 2026-12-24: "We should also be able to edit that listing ourselves...
// our managers... edit what it's saying, where it's saying it at, almost like a
// website back end... with or without AI." (DR-2307)
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../modules/properties/cloud.js', () => ({
  loadVacancyPhotos: async () => ({ ok: true, photos: [] }),
  loadVacancyPicture: async () => ({ ok: false }),
  loadPublicVacancies: async () => ({ ok: true, vacancies: [] }),
}));
import ListingEditor from '../modules/properties/ListingEditor.jsx';
import { VacancyCard } from '../modules/properties/Storefront.jsx';
import { arrangeLines, cardLines, linesToSave, usualLines, watchWords } from '../modules/properties/listing-lines.js';
import { withListingLines } from '../modules/properties/listing-cloud.js';
import { vacancyUnit } from '../modules/properties/vacancy-unit.js';

const UNIT = vacancyUnit({
  id: 'r1',
  label: '709 Commercial St',
  city: 'Danville',
  state: 'IL',
  rent: 1000,
  bedrooms: 3,
  bathrooms: 1.5,
  utilities_included: false,
  building_note: 'Laundry hookup',
  note: 'Big yard.',
});
const ids = (l) => l.map((x) => x.id).join(' ');

describe('the lines of a card', () => {
  it('a home nobody edited reads as it always did, and keeps nothing', () => {
    expect(ids(cardLines(UNIT))).toBe('rent utilities building note map');
    expect(linesToSave(usualLines(UNIT), UNIT)).toBeNull();
  });
  it('moved, reworded, left off, and a line of our own', () => {
    const saved = [
      { id: 'note' },
      { id: 'rent' },
      { id: 'utilities', text: 'You pay Ameren and water.' },
      { id: 'own-1', text: 'Walk to Lincoln Park.' },
      { id: 'building', hide: true },
      { id: 'map' },
    ];
    const card = cardLines({ ...UNIT, lines: saved });
    expect(ids(card)).toBe('note rent utilities own-1 map');
    expect(card[2].text).toBe('You pay Ameren and water.');
    expect(linesToSave(arrangeLines(UNIT, saved), UNIT)).toEqual(saved);
  });
  it('PROVEN TO CATCH: an edited card still tells the truth when a fact changes', () => {
    const saved = [{ id: 'note' }, { id: 'rent', text: '$1/mo' }];
    const card = cardLines({ ...UNIT, rent: 1100, weekly: 300, lines: saved });
    expect(card.find((l) => l.id === 'rent').text, 'a price is never frozen in words').toBe('$1100/mo · 3 bed · 1.5 bath');
    expect(ids(card), 'a fact added later takes its usual place').toContain('utilities cadence');
  });
  it('a shared home is always said, in whatever words', () => {
    const u = { ...UNIT, sharedHome: true, lines: [{ id: 'shared', hide: true, text: 'You share the kitchen.' }] };
    expect(cardLines(u).find((l) => l.id === 'shared').text).toBe('You share the kitchen.');
  });
  it('words that can cost us are named; ordinary ones are not', () => {
    expect(watchWords('No kids. No section 8.')).toHaveLength(2);
    expect(watchWords('Pets welcome')[0]).toMatch(/do not advertise pets/);
    expect(watchWords('Three bedrooms near the elementary school, fenced yard')).toEqual([]);
  });
});

describe('the public rows', () => {
  it("carry the family's words, and stand without them when that read fails", async () => {
    const rows = [{ id: 'r1' }, { id: 'r2' }];
    expect(await withListingLines(rows, { rpc: async (fn) => ({ data: fn === 'public_listing_lines' ? [{ id: 'r1', lines: [{ id: 'note' }] }] : [] }) })).toEqual([
      { id: 'r1', listing_lines: [{ id: 'note' }] },
      { id: 'r2' },
    ]);
    expect(
      await withListingLines(rows, {
        rpc: async () => {
          throw new Error('down');
        },
      })
    ).toBe(rows);
  });
});

describe('the editor', () => {
  let box;
  let root;
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  const at = (id) => box.querySelector(`[data-testid="${id}"]`);
  const type = async (el, value) => {
    await act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
  };
  const press = async (el) => {
    await act(async () => {
      el.click();
    });
  };
  const listing = {
    display_name: '709 Commercial St',
    monthly_rent: 1000,
    listed_note: 'Big yard.',
    building_note: '',
    utilities_included: false,
    listing_lines: null,
  };
  const open = async (ops = {}) => {
    const saves = [];
    box = document.createElement('div');
    document.body.append(box);
    root = createRoot(box);
    await act(async () => {
      root.render(
        createElement(ListingEditor, {
          rental: { id: 'r1', city: 'Danville', state: 'IL', address: '709 Commercial St' },
          onClose: () => {},
          ops: {
            load: async () => ({ ok: true, listing }),
            rows: async () => ({ vacancies: [{ id: 'r1', bedrooms: 3 }] }),
            save: async (_id, p) => {
              saves.push(p);
              return { ok: true };
            },
            ...ops,
          },
        })
      );
    });
    return saves;
  };

  it('the card changes as you type, only what changed is saved, and it says so', async () => {
    const saves = await open();
    expect(at('listing-save').disabled, 'nothing changed, nothing to save').toBe(true);
    await type(at('listing-rent'), '1050');
    await type(at('listing-words-note'), 'Fenced yard and a new roof.');
    await press(at('listing-line-note').querySelector('[aria-label="Move About this home up"]'));
    expect(at('listing-preview').textContent).toContain('$1050/mo');
    expect(at('listing-preview').textContent).toContain('Fenced yard and a new roof.');
    await press(at('listing-save'));
    expect(saves[0]).toMatchObject({ monthly_rent: 1050, listed_note: 'Fenced yard and a new roof.' });
    expect(saves[0].listing_lines.map((l) => l.id)).toEqual(['rent', 'utilities', 'note', 'building', 'map']);
    expect(Object.keys(saves[0]).sort()).toEqual(['listed_note', 'listing_lines', 'monthly_rent']);
    expect(at('listing-said').textContent).toBe('Saved. Visitors see it now.');
    expect(at('listing-save').disabled).toBe(true);
  });

  it('leave one off, add our own, and go back to the usual', async () => {
    const saves = await open();
    await press([...at('listing-line-utilities').querySelectorAll('button')].find((b) => b.textContent === 'Leave it off'));
    await press(at('listing-add-line'));
    await type(at('listing-words-own-1'), 'Off-street parking.');
    expect(at('listing-preview').textContent).not.toContain('utilities');
    expect(at('listing-preview').textContent).toContain('Off-street parking.');
    await press(at('listing-usual'));
    expect(at('listing-preview').textContent).toContain('utilities');
    expect(at('listing-save').disabled).toBe(true);
    expect(saves).toEqual([]);
  });

  it('changing who pays utilities changes the sentence', async () => {
    await open();
    await type(at('listing-utilities'), 'yes');
    expect(at('listing-preview').textContent).toContain('All utilities paid.');
  });

  it('a refusal is said, and nothing typed is lost', async () => {
    await open({ save: async () => ({ ok: false, reason: 'no signal' }) });
    await type(at('listing-words-note'), 'Kept.');
    await press(at('listing-save'));
    expect(at('listing-said').textContent).toBe('Not saved: no signal.');
    expect(at('listing-words-note').value).toBe('Kept.');
  });

  it('a listing that is not theirs does not open', async () => {
    await open({ load: async () => ({ ok: false, reason: 'this listing is not yours to change' }) });
    expect(box.textContent).toContain('not yours to change');
    expect(at('listing-editor')).toBeNull();
  });
});

it('the card a visitor gets draws those lines', async () => {
  const box = document.createElement('div');
  const root = createRoot(box);
  await act(async () => {
    root.render(
      createElement(VacancyCard, { unit: { ...UNIT, lines: [{ id: 'own-1', text: 'New windows.' }, { id: 'rent' }, { id: 'utilities', hide: true }] } })
    );
  });
  expect(box.querySelector('[data-testid="vacancy-own-line"]').textContent).toBe('New windows.');
  expect(box.querySelector('[data-testid="vacancy-utilities"]')).toBeNull();
  await act(async () => root.unmount());
});
