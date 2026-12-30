// The refund conditions on the Terms page, worked for one order. Pure, so the administrator sees what the
// terms give before refunding in Square. It moves no money and takes no access.
export const REFUND_DAYS = 14;
const DOWNLOADS = ['digital', 'workbook', 'audio'];
const BUNDLES = ['complete-academy', 'collection'];

/** size: lessons in each course. prices: cents for each product sold on its own. */
export function refundCheck({ order, prices, size, downloads = [], progress = [], certificates = [] }, now = new Date()) {
  const bundle = BUNDLES.includes(order.product_id);
  const courses = order.product_id === 'complete-academy' ? Object.keys(size) : size[order.product_id] ? [order.product_id] : [];
  const files = bundle ? DOWNLOADS : DOWNLOADS.filter((d) => d === order.product_id);
  const days = Math.floor((now - new Date(order.paid_at)) / 86400000);
  const inWindow = days <= REFUND_DAYS;
  const completed = (id) => progress.filter((p) => p.completed_at && p.lesson_id.startsWith(`${id}-c`)).length;
  const substantial = courses.filter((id) => completed(id) * 2 > size[id] || certificates.some((c) => c.course_id === id));
  const downloaded = files.filter((f) => downloads.some((d) => d.product_id === f));
  const used = [...substantial, ...downloaded];
  const kept = bundle ? used.reduce((sum, id) => sum + (prices[id] || 0), 0) : used.length ? order.price_cents : 0;
  const refundCents = inWindow ? Math.max(0, order.price_cents - kept) : 0;
  return { days, inWindow, substantial, downloaded, refundCents };
}
