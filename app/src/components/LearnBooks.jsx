// The Learn tab opens the lesson books; nothing else does (DR-2459). They used to load before the first screen, for everyone,
// on every opening. On Wi-Fi the phone keeps them soon after the app settles, so Learn still opens with no signal.
import { withSurfaceBoundary } from '../lib/surface-boundary.jsx';
import whenOpened from './WhenOpened.jsx';

export default withSurfaceBoundary(
  whenOpened(() => import('./LearnBooksOpen.jsx'), 'Opening the lessons…'),
  'Learn'
);
