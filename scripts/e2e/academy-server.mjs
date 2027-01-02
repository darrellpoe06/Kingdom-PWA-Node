// Test-only web server for the Academy journey: the built app, the two real payment functions, and nothing else.
//
// Square is one of two stand-ins, never live money:
//   fake     an in-memory Square (no network), for a machine that cannot reach Square
//   sandbox  Square's real sandbox. A call addressed to connect.squareup.com is rewritten to the sandbox, so the
//            checkout can run exactly as it will at launch ('on') while only test money exists.
// Mail goes to the local mail catcher instead of Gmail; the sending code itself is the real one.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { register } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { randomUUID } from 'node:crypto';

const MAIL_HOOK = `
export async function resolve(specifier, context, next) {
  if (specifier !== './gmail-socket.js') return next(specifier, context);
  const code = "import net from 'node:net'; import { Duplex } from 'node:stream';" +
    "export default () => Duplex.toWeb(net.connect(1025, '127.0.0.1'));";
  return { url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true };
}`;
register(`data:text/javascript,${encodeURIComponent(MAIL_HOOK)}`);

const SANDBOX = 'https://connect.squareupsandbox.com';
const LIVE = 'https://connect.squareup.com';

/** An in-memory Square that answers only the calls the Academy makes. */
export function fakeSquare() {
  const orders = new Map();
  const payments = new Map();
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const call = async (url, init = {}) => {
    const { pathname } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    const method = init.method || 'GET';
    if (method === 'POST' && pathname === '/v2/online-checkout/payment-links') {
      const id = `ORDER${randomUUID().replace(/-/g, '')}`;
      const cents = body.order.line_items.reduce((n, l) => n + l.base_price_money.amount * Number(l.quantity), 0);
      orders.set(id, { id, total_money: { amount: cents, currency: 'USD' }, request: body });
      return reply({ payment_link: { id: `LINK${id.slice(5, 20)}`, version: 1, url: `https://sandbox.square.link/u/${id.slice(5, 17)}`, order_id: id } });
    }
    if (method === 'PUT' && pathname.startsWith('/v2/online-checkout/payment-links/')) return reply({ payment_link: {} });
    if (method === 'GET' && pathname.startsWith('/v2/payments/')) {
      const p = payments.get(pathname.split('/').pop());
      return p ? reply({ payment: p }) : reply({ errors: [] }, 404);
    }
    return reply({ errors: [{ code: 'NOT_IMPLEMENTED', detail: `${method} ${pathname}` }] }, 404);
  };
  call.orders = orders;
  call.payments = payments;
  return call;
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

export async function startServer({ dist, env, square, port = 4180 }) {
  const real = globalThis.fetch;
  const fake = square === 'fake' ? fakeSquare() : null;
  globalThis.fetch = async (input, init) => {
    const url = String(input?.url || input);
    if (url.startsWith(LIVE) || url.startsWith(SANDBOX)) {
      const target = url.replace(LIVE, SANDBOX);
      if (fake) return fake(target, init);
      const answer = await real(target, init);
      // Square's own reason for a refusal: codes and field names, never a token.
      if (!answer.ok) {
        const why = await answer
          .clone()
          .json()
          .catch(() => null);
        console.log(
          `      Square refused ${init?.method || 'GET'} ${new URL(target).pathname.replace(/[A-Za-z0-9_-]{16,}/g, ':id')}: ${answer.status} ${(why?.errors || []).map((e) => `${e.code} ${e.field || ''} ${e.detail || ''}`).join('; ')}`
        );
      }
      return answer;
    }
    return real(input, init);
  };
  const checkout = await import('../../app/functions/api/academy-checkout.js');
  const webhook = await import('../../app/functions/api/academy-square-webhook.js');
  const verify = await import('../../app/functions/api/academy-verify-email.js');
  const reset = await import('../../app/functions/api/academy-reset-password.js');
  const settings = { ...env };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks);
    const send = async (response) => {
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    };
    // The site publishes the build at its root and answers /poetech-app/ with the same files (_redirects).
    url.pathname = url.pathname.replace(/^\/poetech-app\//, '/');
    try {
      if (url.pathname === '/__test/env' && req.method === 'POST') {
        Object.assign(settings, JSON.parse(body.toString()));
        res.writeHead(204);
        return res.end();
      }
      const fn = { '/api/academy-checkout': checkout, '/api/academy-square-webhook': webhook, '/api/academy-verify-email': verify, '/api/academy-reset-password': reset }[url.pathname];
      if (fn) {
        const request = new Request(url, {
          method: req.method,
          headers: req.headers,
          body: ['GET', 'HEAD'].includes(req.method) ? undefined : body,
        });
        const handler = req.method === 'GET' ? fn.onRequestGet : fn.onRequestPost;
        return handler ? send(await handler({ request, env: settings })) : send(new Response('', { status: 405 }));
      }
      let file = join(dist, normalize(url.pathname).replace(/^(\.\.[/\\])+/, ''));
      if (!existsSync(file) || statSync(file).isDirectory()) file = join(dist, 'academy', 'index.html');
      if (extname(url.pathname) && !existsSync(join(dist, url.pathname))) {
        res.writeHead(404);
        return res.end();
      }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
      return createReadStream(file).pipe(res);
    } catch (e) {
      res.writeHead(500);
      return res.end(String(e?.message || e));
    }
  });
  await new Promise((ready) => server.listen(port, '127.0.0.1', ready));
  return {
    fake,
    realFetch: real,
    close: () => {
      globalThis.fetch = real;
      return new Promise((done) => server.close(done));
    },
  };
}
