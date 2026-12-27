// The two lesson queues search the lesson books, so the books come with them and not with every screen (DR-2459).
import whenOpened from './WhenOpened.jsx';

export const MemberLessonQueue = whenOpened(() => import('./MemberLessonQueue.jsx'));
export const LessonReviewQueue = whenOpened(() => import('./LessonReviewQueue.jsx'));
