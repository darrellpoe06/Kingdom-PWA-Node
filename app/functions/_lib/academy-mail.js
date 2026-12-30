// The buyer's order confirmation and the steward's note of a new order. Off until ACADEMY_MAIL_* is set.
import { sendMail } from './smtp.js';
import { CONTACT_EMAIL } from '../../src/modules/academy/catalog.js';

const POSTED = ['printed', 'collection'];
const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export async function confirmOrder(db, env, squareOrder, send = sendMail) {
  const user = String(env.ACADEMY_MAIL_ADDRESS || '').trim();
  const pass = String(env.ACADEMY_MAIL_APP_PASSWORD || '').replace(/\s/g, '');
  if (!user || !pass) return false;
  const [order] =
    (await db(`/rest/v1/academy_orders?square_order_id=eq.${encodeURIComponent(squareOrder)}&select=buyer_email,product_id,price_cents,test`)) || [];
  if (!order?.buyer_email) return false;
  const [product] = (await db(`/rest/v1/academy_products?id=eq.${encodeURIComponent(order.product_id)}&select=title`)) || [];
  const item = `${product?.title || order.product_id}: ${dollars(order.price_cents)}`;
  const mark = order.test ? '[Test] ' : '';
  const posted = POSTED.includes(order.product_id);
  const text = [
    'Thank you for your order.',
    '',
    item,
    '',
    'Your courses and downloads are at https://poetech.us/academy/dashboard',
    'Sign in there with this email address.',
    ...(posted ? ['', 'The printed book is sent to the address you gave on the Square payment page.'] : []),
    '',
    `Questions: ${CONTACT_EMAIL}`,
    '',
    'Poe Properties Academy',
  ].join('\n');
  await send({ user, pass, to: order.buyer_email, subject: `${mark}Your Poe Properties Academy order`, text });
  const note = [item, `Buyer: ${order.buyer_email}`, ...(posted ? ['A printed book needs to be shipped. The address is in Square.'] : [])].join('\n');
  await send({ user, pass, to: user, subject: `${mark}New Academy order${posted ? ' to ship' : ''}`, text: note });
  return true;
}
