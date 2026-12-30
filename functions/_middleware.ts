import { accessState, clearCookie } from '../server/access';
import type { Handler } from '../server/pages';

/** File yang boleh dibuka tanpa membeli (halaman jual, aktivasi, API, ikon). */
const PUBLIC = [
  /^\/promo(\/|$)/,
  /^\/aktivasi(\/|$)/,
  /^\/api\//,
  /^\/shared\//,
  /^\/(favicon\.svg|apple-touch-icon\.png|pwa-192\.png|pwa-512\.png|maskable-512\.png|robots\.txt)$/,
];

export const onRequest: Handler = async ({ request, env, next, waitUntil }) => {
  const url = new URL(request.url);
  const path = url.pathname;
  if (PUBLIC.some((re) => re.test(path))) return next();

  const state = await accessState(env, request, waitUntil);
  if (state.ok) {
    const res = await next();
    // Jangan biarkan file aplikasi tersimpan di cache bersama (CDN/proxy).
    const out = new Response(res.body, res);
    out.headers.set('cache-control', path === '/' || path.endsWith('.html') || path === '/sw.js' ? 'no-cache, private' : 'private, max-age=31536000, immutable');
    return out;
  }

  const isPage = path === '/' || path.endsWith('.html') || (request.headers.get('accept') ?? '').includes('text/html');
  const headers: Record<string, string> = { 'cache-control': 'no-store' };
  if (state.reason !== 'no-cookie') headers['set-cookie'] = clearCookie();
  if (isPage) {
    // Sudah pernah beli tapi aksesnya hilang → halaman aktivasi; belum pernah → halaman jual.
    const target = state.reason === 'no-cookie' ? '/promo/' : `/aktivasi/?alasan=${state.reason}`;
    return new Response(null, { status: 302, headers: { ...headers, location: target } });
  }
  return new Response('Akses Nur Planner belum aktif.', { status: 401, headers });
};
