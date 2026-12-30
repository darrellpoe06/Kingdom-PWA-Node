// LessonsForSituation searches every lesson, so the books come when there are words to search for (DR-2459).
import whenOpened from './WhenOpened.jsx';

export default whenOpened(() => import('./LessonsForSituation.jsx'), 'Looking in the lessons…');
