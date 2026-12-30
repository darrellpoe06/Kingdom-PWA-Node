// The Share sheet's road when the app's own worker is not awake on this phone yet (DR-2543). The worker (public/sw.js) answers this
// address first and nothing leaves the phone. Here the link or words go back in the part of the address after #, which a browser
// never sends to anybody; pictures cannot come this way, and the app says so.
export async function onRequestPost({ request }) {
  const to = new URL('/poetech-app/?view=research', request.url);
  try {
    const form = await request.formData();
    const words = ['title', 'text', 'url'].map((k) => [k, String(form.get(k) || '').slice(0, 4000)]).filter(([, v]) => v);
    const pictures = form.getAll('pictures').filter((f) => f && f.size).length;
    to.searchParams.set('shared', pictures ? '0' : '1');
    to.hash = `shared=${encodeURIComponent(JSON.stringify(Object.fromEntries(words)))}`;
  } catch {
    to.searchParams.set('shared', '0');
  }
  return new Response(null, { status: 303, headers: { location: to.href, 'cache-control': 'no-store' } });
}
export const onRequestGet = ({ request }) => Response.redirect(new URL('/poetech-app/?view=research', request.url).href, 302);
