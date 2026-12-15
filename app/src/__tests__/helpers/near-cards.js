// The lesson list as a real browser draws it (DR-0652, DR-1872).
//
// Every browser the app runs in has IntersectionObserver, so the Learn list
// draws the first few lessons in full and the rest as light cards that fill in
// as the reader scrolls near them. The test DOM has no observer, so without
// this helper it draws every lesson in full: 381 Living Lessons, 70,303
// elements, about 7 s per mount (measured 2026-12-15).
//
// installNearCards(['Bodybuilding Christ']) installs an observer that reports a
// light card "near" only when its title row contains one of the given texts --
// the lesson the test scrolls to. Returns restore().
export function installNearCards(near = []) {
  const had = Object.prototype.hasOwnProperty.call(window, 'IntersectionObserver');
  const prior = window.IntersectionObserver;
  class NearCards {
    constructor(cb) {
      this.cb = cb;
    }
    observe(el) {
      const text = el.textContent || '';
      if (near.some((t) => text.includes(t))) this.cb([{ target: el, isIntersecting: true }], this);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = NearCards;
  return () => {
    if (had) window.IntersectionObserver = prior;
    else delete window.IntersectionObserver;
  };
}
