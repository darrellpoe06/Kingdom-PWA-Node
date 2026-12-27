// The PoeTech welcome card shows in the PoeTech app and never over another app's screen.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SelfServeWelcome from '../components/SelfServeWelcome.jsx';

const at = (path) => {
  window.history.replaceState(null, '', path);
  return renderToStaticMarkup(createElement(SelfServeWelcome, { name: 'sam', onDismiss() {} }));
};
afterEach(() => window.history.replaceState(null, '', '/'));

describe('the PoeTech welcome card', () => {
  it('greets a new person in the PoeTech app', () => {
    expect(at('/poetech-app/')).toContain('this space is yours');
  });
  it.each([
    '/lovecorner/app/',
    '/lovecorner/app/?view=church&sub=bus&join=bus-x',
    '/poetech-app/?lovecorner=1',
    '/properties/app/',
    '/moore/app/',
    '/tlc/app/',
  ])('stays out of the way at %s', (path) => {
    expect(at(path)).toBe('');
  });
});
