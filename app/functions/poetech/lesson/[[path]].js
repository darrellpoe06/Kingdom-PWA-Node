// /<door>/lesson/<code> -- a short lesson link (DR-1751). The work is in _lib/short-lesson.js.
import { shortLesson } from '../../_lib/short-lesson.js';

export const onRequest = (context) => shortLesson(context);
