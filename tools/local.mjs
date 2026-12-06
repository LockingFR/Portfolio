import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, relative, resolve, isAbsolute } from 'node:path';
import { Readable } from 'node:stream';
import handler from '../api/message.ts';
import config from '../vercel.json' with { type: 'json' };

const host = '127.0.0.1';
const port = Number(process.env.PORT || 4327);
const origin = `http://${host}:${port}`;
const root = resolve('dist-local');
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const redirects = new Map(config.redirects.map((rule) => [rule.source.replace(/\/$/, ''), rule]));
const headers = Object.fromEntries(config.headers[0].headers.map(({key,value}) => [key,value]));
const hasBuild = statSync(resolve(root, 'index.html'), { throwIfNoEntry: false });
if (!hasBuild?.isFile()) {
  console.error('Exécutez npm run build:local pour générer l’aperçu.');
  process.exit(1);
}
process.env.PORTFOLIO_LOCAL = '1';

createServer(async (req, res) => {
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    const url = new URL(req.url, origin);
    const path = url.pathname;
    if (path === '/api/message/' || path === '/api/message') {
      const request = new Request(origin + '/api/message/' + url.search, {
        method: req.method,
        headers: req.headers,
        ...(req.method !== 'GET' && req.method !== 'HEAD' && { body: Readable.toWeb(req), duplex: 'half' }),
      });
      const result = await handler.fetch(request);
      res.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body) Readable.fromWeb(result.body).pipe(res);
      else res.end();
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const rule = redirects.get(path.replace(/\/$/, ''));
    if (rule) {
      const destination = new URL(rule.destination, origin);
      for (const [key, value] of url.searchParams) {
        if (!destination.searchParams.has(key)) destination.searchParams.set(key, value);
      }
      res.writeHead(rule.statusCode, { Location: destination.origin === origin ? destination.pathname + destination.search + destination.hash : destination.href }).end();
      return;
    }
    const file = resolve(root, '.' + decodeURIComponent(path), path.endsWith('/') ? 'index.html' : '');
    const entry = relative(root, file);
    const withinRoot = entry && !entry.startsWith('..') && !isAbsolute(entry);
    const stat = withinRoot ? statSync(file, { throwIfNoEntry: false }) : null;
    if (stat?.isDirectory() && !path.endsWith('/')) {
      res.writeHead(308, { Location: path + '/' + url.search }).end();
      return;
    }
    const valid = stat?.isFile() && Object.hasOwn(mime, extname(file));
    const source = valid ? file : resolve(root, '404.html');
    res.writeHead(valid ? 200 : 404, { 'Content-Type': mime[extname(source)] });
    if (req.method === 'HEAD') res.end();
    else createReadStream(source).on('error', () => res.end()).pipe(res);
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, host, () => console.log(`Aperçu local disponible sur ${origin}/`));
