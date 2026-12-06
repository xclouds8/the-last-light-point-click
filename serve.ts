// serve.ts — a tiny static server for local playtesting: `node serve.ts`
// serves game/ on http://localhost:8080 (or --port N). Node 22, standard
// library only. It refuses any path outside game/ and serves the MIME
// types a browser game needs. A development convenience, not a server.

import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const wanted = portIndex === -1 ? 8080 : Number(args[portIndex + 1]);
const port = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

createServer((req, res) => {
  const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
  const cleaned = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  let target = resolve(join(root, cleaned));
  if (target !== root && !target.startsWith(root + sep)) {
    res.writeHead(403);
    res.end('forbidden');
    return;
  }
  if (target === root || pathname.endsWith('/')) target = join(root, 'index.html');
  const stream = createReadStream(target);
  stream.on('error', () => {
    res.writeHead(404);
    res.end('not found');
  });
  res.writeHead(200, { 'content-type': MIME[extname(target)] ?? 'application/octet-stream' });
  stream.pipe(res);
}).listen(port, () => {
  console.log(`serving game/ on http://localhost:${port}`);
});
