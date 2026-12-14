// Serves the built site. No dependencies.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(process.env.PUBLIC_DIR ?? './public');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2',
};

// Old addresses forward here. Unset when running locally.
const host = process.env.SITE_HOST;
const oldHosts = (process.env.OLD_HOSTS ?? '').split(',').filter(Boolean);

const info = (path) => stat(path).catch(() => null);

createServer(async (req, res) => {
  const send = (status, headers, path) => {
    res.writeHead(status, { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', ...headers });
    if (!path || req.method === 'HEAD') return res.end();
    createReadStream(path).on('error', () => res.destroy()).pipe(res);
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { Allow: 'GET, HEAD' });

  let path;
  try {
    const url = new URL(req.url, 'http://x');
    if (host && (oldHosts.includes(req.headers.host) || req.headers['x-forwarded-proto'] === 'http')) {
      return send(301, { Location: `https://${host}${url.pathname}${url.search}` });
    }
    path = decodeURIComponent(url.pathname);
  } catch {
    return send(400, {});
  }
  let file = resolve(join(root, path));
  let found = !path.includes('\0') && (file === root || file.startsWith(root + sep)) ? await info(file) : null;

  if (found?.isDirectory()) {
    const index = join(file, 'index.html');
    found = await info(index);
    if (found && !path.endsWith('/')) return send(301, { Location: `/${file.slice(root.length + 1)}/` });
    file = index;
  }
  if (!found?.isFile()) {
    const page = join(root, '404.html');
    return send(404, { 'Content-Type': types['.html'] }, (await info(page)) ? page : undefined);
  }
  send(200, {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'Content-Length': found.size,
    // Files in _astro have a new name whenever they change, so browsers can keep them.
    'Cache-Control': path.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
  }, file);
}).listen(Number(process.env.PORT ?? 4032), process.env.HOST ?? '127.0.0.1');
