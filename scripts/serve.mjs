// Anteprima locale: http://localhost:4173
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = fileURLToPath(new URL('..', import.meta.url));
const tipi = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4' };
const porta = Number(process.env.PORT) || 4173;

createServer(async (req, res) => {
  try {
    let via = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (via.endsWith(sep)) via += 'index.html';
    // non servire cartelle di lavoro o file nascosti
    if (via.split(sep).some((p) => p.startsWith('.') || p === 'node_modules')) throw new Error('vietato');
    const dati = await readFile(join(radice, via));
    res.writeHead(200, { 'content-type': tipi[extname(via)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(dati);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Pagina non trovata');
  }
}).listen(porta, '127.0.0.1', () => console.log(`Anteprima: http://localhost:${porta}`));
