// Devre Simülatörü: çevrimdışı yerel sunucu (bağımlılığı yok; yalnızca Node.js).
// Kullanım: node sunucu.mjs [kapı]   (varsayılan kapı 4173)
// "site" klasöründeki derlemeyi http://localhost:<kapı>/devre-simulatoru/ adresinde sunar; yalnızca bu
// bilgisayardan erişilir (127.0.0.1). İnternet gerekmez.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), process.env.SITE_DIR ?? 'site');
const BASE = '/devre-simulatoru/';
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.hex': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/' || pathname === BASE.slice(0, -1)) {
      res.writeHead(302, { Location: BASE });
      res.end();
      return;
    }
    if (!pathname.startsWith(BASE)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bulunamadı');
      return;
    }
    let file = path.normalize(path.join(ROOT, pathname.slice(BASE.length)));
    // Klasörün dışına çıkılmaz.
    if (!file.startsWith(ROOT)) {
      res.writeHead(403);
      res.end();
      return;
    }
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(302, { Location: pathname + '/' + url.search });
        res.end();
        return;
      }
      file = path.join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bulunamadı');
      return;
    }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': body.length, 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(String(error));
  }
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Kapı ${PORT} dolu: sunucu zaten çalışıyor olabilir. Tarayıcıda http://localhost:${PORT}${BASE} adresini açın.` : String(error));
  process.exit(error.code === 'EADDRINUSE' ? 0 : 1);
});
// Deneme: DEVRE_TEST_SURE saniye sonra kendiliğinden kapanır (yedeğin denenmesi için).
if (process.env.DEVRE_TEST_SURE) setTimeout(() => process.exit(0), Number(process.env.DEVRE_TEST_SURE) * 1000).unref();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Devre Simülatörü hazır: http://localhost:${PORT}${BASE}`);
  console.log('Kapatmak için bu pencereyi kapatın (ya da Ctrl+C).');
});
