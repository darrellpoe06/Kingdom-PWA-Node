// One plain-text message to one address through Gmail over TLS. No library, no third-party mail service.
export const MAIL_LIMIT_MS = 10000;
const ADDRESS = /^[^\s<>,;:"\\]+@[^\s<>,;:"\\]+\.[^\s<>,;:"\\]+$/;
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const header = (s) => {
  const one = String(s).replace(/[\r\n]+/g, ' ');
  return /^[\x20-\x7e]*$/.test(one) ? one : `=?UTF-8?B?${b64(one)}?=`;
};

/** The message as sent. The body is base64, so no line in it can end the message or add a header. */
export const compose = ({ from, to, subject, text, date = new Date() }) =>
  [
    `From: Poe Properties Academy <${from}>`,
    `To: <${to}>`,
    `Subject: ${header(subject)}`,
    `Date: ${date.toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@poetech.us>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    ...(b64(text).match(/.{1,76}/g) || []),
  ].join('\r\n');

const openGmail = async () => (await import('./gmail-socket.js')).default();

/** Sends, or throws an error that names the step and never the password. Bounded. */
export async function sendMail({ user, pass, to, subject, text }, { open = openGmail, ms = MAIL_LIMIT_MS } = {}) {
  if (!ADDRESS.test(user || '') || !ADDRESS.test(to || '')) throw new Error('mail-address');
  let socket;
  let timer;
  const talk = async () => {
    socket = await open();
    const reader = socket.readable.getReader();
    const writer = socket.writable.getWriter();
    const decoder = new TextDecoder();
    let heard = '';
    const expect = async (code, step) => {
      for (;;) {
        // A reply ends at the first line whose code is followed by a space.
        const last = heard.match(/^(\d{3}) [^\n]*\n/m);
        if (last) {
          heard = heard.slice(last.index + last[0].length);
          if (last[1] !== code) throw new Error(`mail-${step}-${last[1]}`);
          return;
        }
        const { value, done } = await reader.read();
        if (done) throw new Error(`mail-${step}-closed`);
        heard += decoder.decode(value, { stream: true });
      }
    };
    const say = async (line, code, step) => {
      await writer.write(new TextEncoder().encode(`${line}\r\n`));
      await expect(code, step);
    };
    await expect('220', 'greeting');
    await say('EHLO poetech.us', '250', 'hello');
    await say(`AUTH PLAIN ${b64(`\0${user}\0${pass}`)}`, '235', 'sign-in');
    await say(`MAIL FROM:<${user}>`, '250', 'from');
    await say(`RCPT TO:<${to}>`, '250', 'to');
    await say('DATA', '354', 'data');
    await say(`${compose({ from: user, to, subject, text })}\r\n.`, '250', 'send');
    await writer.write(new TextEncoder().encode('QUIT\r\n'));
  };
  try {
    await Promise.race([
      talk(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('mail-timeout')), ms);
      }),
    ]);
    return true;
  } finally {
    clearTimeout(timer);
    try {
      await socket?.close();
    } catch {
      // The message was already sent or already failed.
    }
  }
}
