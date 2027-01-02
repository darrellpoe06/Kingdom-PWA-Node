// Back from Square: wait for its confirmation to reach the order, show the purchase, and count the sale once.
import { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { loadOrder } from './lms.js';
import { clearIntent } from './intent.js';
import { track } from './pixel.js';

export const EVERY_MS = 3000;
export const TRIES = 20;

const returned = () => new URLSearchParams(window.location.search).get('square_order') || '';

/** Counts a paid order once in this browser. The order's id ties it to the server's own report of the sale. */
export function countSale(order, send = track) {
  if (order.test) return false;
  const key = `academy.sold.${order.id}`;
  try {
    if (window.localStorage.getItem(key)) return false;
    window.localStorage.setItem(key, '1');
  } catch {
    /* Meta drops a repeat of the same event id */
  }
  return send('Purchase', { value: order.price_cents / 100, eventId: order.id });
}

/** null (not a return from Square), 'waiting', 'paid' or 'late'. */
export function usePaidReturn(uid, { every = EVERY_MS, tries = TRIES } = {}) {
  const [said, setSaid] = useState(null);
  useEffect(() => {
    const squareOrder = returned();
    if (!uid || !squareOrder) return undefined;
    let on = true;
    let timer;
    let left = tries;
    const look = async () => {
      const r = await loadOrder(supabase, squareOrder);
      if (!on) return;
      if (r.ok && r.order?.status === 'paid') {
        clearIntent();
        countSale(r.order);
        setSaid('paid');
        return;
      }
      left -= 1;
      if (left > 0) timer = setTimeout(look, every);
      else setSaid('late');
    };
    setSaid('waiting');
    look();
    return () => {
      on = false;
      clearTimeout(timer);
    };
  }, [uid, every, tries]);
  return said;
}
