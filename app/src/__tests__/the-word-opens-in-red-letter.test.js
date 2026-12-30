// @vitest-environment jsdom
// DR-2282. Darrell, 2026-12-23, on Matthew 24: "Default the red voices... version..."
import { describe, it, expect, beforeEach } from 'vitest';
import { openingView } from '../components/BibleReader.jsx';

describe('the view Scripture opens in', () => {
  beforeEach(() => window.localStorage.clear());
  it('is the voices in red', () => expect(openingView()).toBe('voices'));
  it('is the reader’s own pick once they have made one, and a broken value is not a pick', () => {
    window.localStorage.setItem('poetech:bible-view', 'off');
    expect(openingView()).toBe('off');
    window.localStorage.setItem('poetech:bible-view', 'nonsense');
    expect(openingView()).toBe('voices');
  });
});
