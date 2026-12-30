// LessonInbox searches every lesson, so the books come with it and not with every screen that can show it (DR-2459).
import whenOpened from './WhenOpened.jsx';

export default whenOpened(() => import('./LessonInbox.jsx'), 'Opening your lessons…');
