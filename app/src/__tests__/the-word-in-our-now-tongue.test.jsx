// @vitest-environment jsdom
// DR-2360: under a verse whose word has moved, one press says what it means now and opens the same
// verse in today's English. The King James verse itself is never touched.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import NowTongue, { movedIn, refOf } from '../components/learn-studio/NowTongue.jsx';
import { renderWithVerses } from '../components/learn-studio/lesson-verses.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const V = '"she was found with child of the Holy Ghost." (Matthew 1:18)';
let root, box;
const show = async (el) => {
  box = document.createElement('div');
  root = createRoot(box);
  await act(async () => root.render(el));
};
const press = () => act(async () => box.querySelector('button').click());
afterEach(async () => root && act(async () => root.unmount()));

describe('the Word in our now tongue', () => {
  it('stands under a verse that holds a moved word, and leaves the verse as it is', async () => {
    await show(<p>{renderWithVerses(`Before. ${V} After "Jesus wept." (John 11:35)`, 'k')}</p>);
    expect(box.querySelectorAll('button')).toHaveLength(1);
    expect(box.querySelector('.le-verse').textContent.trim()).toBe(V);
  });
  it('opens the meaning and the same verse in today’s English, and closes again', async () => {
    const load = vi.fn(async () => 'she was found pregnant by the Holy Spirit.');
    await show(<NowTongue verse={V} load={load} />);
    expect(box.textContent).not.toContain('one Person');
    await press();
    expect(load).toHaveBeenCalledWith('Matthew 1:18', 'web');
    expect(box.textContent).toContain('one Person');
    expect(box.textContent).toContain('pregnant by the Holy Spirit.” (Matthew 1:18, World English Bible)');
    await press();
    expect(box.querySelector('button').getAttribute('aria-expanded')).toBe('false');
  });
  it('says so when that Bible cannot be opened, and never fills it in', async () => {
    await show(<NowTongue verse={V} load={async () => ''} />);
    await press();
    expect(box.textContent).toContain('could not be opened just now');
  });
  it('reads each word for what it is, and leaves other verses alone', () => {
    expect(movedIn('"he gave up the ghost." (Luke 23:46)')[1]).toBe('ghost');
    expect(movedIn(V)[1]).toBe('Holy Ghost');
    expect(movedIn('"Jesus wept." (John 11:35)')).toBe(null);
    expect(refOf('"x" (1 Thessalonians 4:8);')).toBe('1 Thessalonians 4:8');
  });
  it('is not read aloud in the middle of the lesson', async () => {
    await show(<NowTongue verse={V} />);
    expect(box.querySelector('[data-read-skip="true"]')).toBeTruthy();
  });
});
