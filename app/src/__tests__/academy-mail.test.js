import { describe, expect, it, vi } from 'vitest';
import { compose, sendMail } from '../../functions/_lib/smtp.js';
import { confirmOrder } from '../../functions/_lib/academy-mail.js';
import { mailSettings } from '../../../scripts/academy-square-connect.mjs';

// A stand-in mail server: each thing the client writes gets the next reply.
function server(replies) {
  const sent = [];
  let push;
  const say = (text) => push.enqueue(new TextEncoder().encode(text));
  const readable = new ReadableStream({
    start(c) {
      push = c;
      say(replies.shift());
    },
  });
  const writable = new WritableStream({
    write(bytes) {
      sent.push(new TextDecoder().decode(bytes));
      if (replies.length) say(replies.shift());
    },
  });
  return { sent, socket: { readable, writable, close: vi.fn() } };
}
const OK = ['220 hi\r\n', '250-smtp\r\n250 ok\r\n', '235 ok\r\n', '250 ok\r\n', '250 ok\r\n', '354 go\r\n', '250 queued\r\n'];
const letter = { user: 'shop@example.com', pass: 'apppassword', to: 'buyer@example.com', subject: 'Order', text: 'Hello\n.\nBye' };

describe('the mail sender', () => {
  it('signs in, sends one message and closes', async () => {
    const s = server([...OK]);
    await expect(sendMail(letter, { open: async () => s.socket })).resolves.toBe(true);
    expect(s.sent.map((l) => l.split(/[ \r]/)[0])).toEqual(['EHLO', 'AUTH', 'MAIL', 'RCPT', 'DATA', 'From:', 'QUIT']);
    expect(s.socket.close).toHaveBeenCalled();
  });
  it('keeps the password out of a refusal', async () => {
    const s = server(['220 hi\r\n', '250 ok\r\n', '535 bad apppassword\r\n']);
    await expect(sendMail(letter, { open: async () => s.socket })).rejects.toThrow(/^mail-sign-in-535$/);
  });
  it('gives up on a silent server and refuses a crafted address', async () => {
    const s = server(['220 hi\r\n']);
    await expect(sendMail(letter, { open: async () => s.socket, ms: 20 })).rejects.toThrow('mail-timeout');
    await expect(sendMail({ ...letter, to: 'a@b.co>\r\nRCPT TO:<x@y.co' }, { open: vi.fn() })).rejects.toThrow('mail-address');
  });
  it('lets nothing in the subject or body add a header or end the message', () => {
    const m = compose({ from: 'a@b.co', to: 'c@d.co', subject: 'Hi\r\nBcc: z@z.co', text: 'x\r\n.\r\nMAIL FROM:<z@z.co>' });
    expect(m).not.toMatch(/^Bcc:/m);
    expect(m).not.toMatch(/^\.\r?$/m);
  });
});

const env = { ACADEMY_MAIL_ADDRESS: 'shop@example.com', ACADEMY_MAIL_APP_PASSWORD: 'abcd efgh' };
const db = async (path) =>
  path.includes('academy_orders') ? [{ buyer_email: 'buyer@example.com', product_id: 'printed', price_cents: 5900, test: true }] : [{ title: 'Printed Book' }];

describe('order email', () => {
  it('writes the buyer and tells the steward to ship', async () => {
    const send = vi.fn(async () => true);
    await expect(confirmOrder(db, env, 'sq-1', send)).resolves.toBe(true);
    const [buyer, steward] = send.mock.calls.map((c) => c[0]);
    expect(buyer).toMatchObject({ to: 'buyer@example.com', subject: '[Test] Your Poe Properties Academy order', pass: 'abcdefgh' });
    expect(buyer.text).toContain('Printed Book: $59.00');
    expect(steward).toMatchObject({ to: 'shop@example.com', subject: '[Test] New Academy order to ship' });
  });
  it('is off until both mail settings exist', async () => {
    const send = vi.fn();
    await expect(confirmOrder(db, {}, 'sq-1', send)).resolves.toBe(false);
    expect(send).not.toHaveBeenCalled();
    expect(mailSettings({ ACADEMY_MAIL_ADDRESS: 'a@b.co' })).toEqual({});
    expect(Object.keys(mailSettings(env))).toEqual(['ACADEMY_MAIL_ADDRESS', 'ACADEMY_MAIL_APP_PASSWORD']);
  });
});
