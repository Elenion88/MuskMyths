// Serves muskmyths.org from Cloudflare. Same behavior as server.mjs.
const headers = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
const with_ = (res, status, extra = {}) => {
  const out = new Response(res.body, { status, headers: res.headers });
  for (const [k, v] of Object.entries({ ...headers, ...extra })) out.headers.set(k, v);
  const type = out.headers.get('Content-Type');
  if (type?.startsWith('text/') && !type.includes('charset')) out.headers.set('Content-Type', `${type}; charset=utf-8`);
  return out;
};

// Safari only plays video from a server that answers range requests. Cloudflare's
// static files don't, but its cache does, so videos are served through the cache.
async function video(request, env, ctx, asset) {
  const url = new URL(request.url);
  url.search = `?v=${env.VERSION.id}`; // a new deploy never serves an old cut
  const range = request.headers.get('Range');
  const wanted = new Request(url, range ? { headers: { Range: range } } : {});
  let found = await caches.default.match(wanted);
  if (!found) {
    const full = await asset(new URL(request.url).pathname);
    if (!full.ok) return null;
    const stored = with_(full, 200, { 'Cache-Control': 'public, max-age=86400', 'Accept-Ranges': 'bytes' });
    if (!range) {
      const [now, later] = stored.body.tee();
      ctx.waitUntil(caches.default.put(url, new Response(later, stored)));
      return with_(new Response(now, stored), 200, { 'Cache-Control': 'public, max-age=300' });
    }
    await caches.default.put(url, stored);
    found = await caches.default.match(wanted);
    if (!found) return fetch(request); // the server answers ranges
  }
  return with_(found, found.status, { 'Cache-Control': 'public, max-age=300', 'Accept-Ranges': 'bytes' });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
    const host = url.hostname.replace(/^www\./, '');
    if (host !== url.hostname || (url.protocol === 'http:' && host !== 'localhost')) {
      return new Response(null, { status: 301, headers: { ...headers, Location: `https://${host}${url.pathname}${url.search}` } });
    }
    const asset = (path) => env.ASSETS.fetch(new URL(path, url.origin), { method: request.method, headers: request.headers });
    const path = url.pathname;
    if (path.endsWith('.mp4') && request.method === 'GET') {
      const res = await video(request, env, ctx, asset);
      if (res) return res;
    }
    if (!path.startsWith('//')) {
      const found = await asset(path.endsWith('/') ? `${path}index.html` : path);
      if (found.status !== 404) return with_(found, found.status, { 'Cache-Control': 'public, max-age=300' });
      if (!path.endsWith('/') && (await env.ASSETS.fetch(new URL(`${path}/index.html`, url.origin))).ok) {
        return new Response(null, { status: 301, headers: { ...headers, Location: `${path}/` } });
      }
    }
    // Files from earlier builds stay on the server, so old links to them keep working.
    if (/^\/(_astro|share)\//.test(path)) return fetch(request);
    const page = await env.ASSETS.fetch(new URL('/404.html', url.origin));
    return with_(new Response(request.method === 'HEAD' ? null : page.body, page), 404);
  },
};
