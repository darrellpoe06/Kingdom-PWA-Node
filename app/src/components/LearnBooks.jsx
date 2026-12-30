// The Learn tab opens the lesson books; nothing else does (DR-2459). They used to load before the first screen, for everyone,
// on every opening. On Wi-Fi the phone keeps them soon after the app settles, so Learn still opens with no signal.
import React, { useCallback, useState } from 'react';
import { withSurfaceBoundary } from '../lib/surface-boundary.jsx';
import { firstLessonUrl } from '../lib/lesson-first.js';
import whenOpened from './WhenOpened.jsx';
import LessonFirst from './LessonFirst.jsx';

const load = () => import('./LearnBooksOpen.jsx');
const Books = whenOpened(load, 'Opening the lessons…');

function LearnBooks({ ageBand, children }) {
  // A link to one lesson shows that lesson first (DR-2460). The address is only read here: Learn takes the link when it opens.
  const [first, setFirst] = useState(() => firstLessonUrl(window.location.search, import.meta.env.BASE_URL));
  const open = useCallback(() => setFirst(null), []);
  if (first) return <LessonFirst url={first} ageBand={ageBand} load={load} onOpen={open} />;
  return <Books>{children}</Books>;
}

export default withSurfaceBoundary(LearnBooks, 'Learn');
