// /lovecorner/flyer/<code> -- a flyer's own link (DR-2638). The work is in _lib/flyer-page.js.
import { flyerPage } from '../../_lib/flyer-page.js';

export const onRequest = (context) => flyerPage(context);
