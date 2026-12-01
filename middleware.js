// Token gate for the Five Bays channel setup page (Vercel Routing Middleware).
// Open with ?key=<token>. Only the token's SHA-256 lives here, never the token.
// Anything without a valid key or cookie gets a 404, so the page can't be found by guessing.

export const config = { matcher: '/:path*' };

const TOKEN_SHA256 = '40e699ddd0920ada1461444e531df7b1c43d610d30f44b408f16227c72fff3e3';
const COOKIE = 'fbcs_key';
const MAX_AGE = 60 * 60 * 24 * 60; // 60 days

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(req, name) {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return '';
}

function notFound() {
  return new Response('Not found', {
    status: 404,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export default async function middleware(req) {
  const url = new URL(req.url);
  const key = url.searchParams.get('key');

  if (key) {
    const hash = await sha256Hex(key);
    if (hash !== TOKEN_SHA256) return notFound();
    // Drop the key from the address bar, then remember it in a cookie.
    url.searchParams.delete('key');
    return new Response(null, {
      status: 303,
      headers: {
        location: url.pathname + (url.search || ''),
        'set-cookie': `${COOKIE}=${hash}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store',
      },
    });
  }

  if (readCookie(req, COOKIE) === TOKEN_SHA256) {
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  return notFound();
}
