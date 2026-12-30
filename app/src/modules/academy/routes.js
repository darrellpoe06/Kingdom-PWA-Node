// The Academy's addresses, all under /academy. Pure, so it is testable.
export const ROOT = '/academy';
export const PAGES = [
  'courses',
  'course',
  'bookstore',
  'tools',
  'tool',
  'free',
  'enroll',
  'login',
  'register',
  'reset',
  'account',
  'dashboard',
  'lesson',
  'verify',
  'admin',
  'privacy',
  'terms',
  'disclaimer',
  'banner',
];

export function parsePath(pathname) {
  const m = /^\/academy(?:\/([^/?#]*))?(?:\/([^/?#]*))?/.exec(pathname || '');
  const page = (m && m[1]) || 'home';
  if (page === 'home' || page === 'index.html') return { page: 'home', id: '' };
  if (!PAGES.includes(page)) return { page: 'home', id: '' };
  return { page, id: (m && m[2]) || '' };
}

export const pathFor = (page, id = '') => (page === 'home' ? `${ROOT}/` : `${ROOT}/${page}${id ? `/${id}` : ''}`);
// Open without the preview: somebody with an account must be able to reach it, and recover it.
export const OPEN_PAGES = ['login', 'reset', 'account', 'dashboard', 'lesson', 'verify'];

export const onAcademyPath = (pathname) => /^\/academy(\/|$)/.test(pathname || '');
