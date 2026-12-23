// Costruisce il sito statico: index.html, assets/css, assets/js, font, sitemap e robots.
// Nessuna dipendenza esterna: funziona con il solo Node.
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharpInfo from './img-sizes.mjs';
import * as c from '../src/data/site-content.mjs';
import { pagina } from '../src/pagina.mjs';

await mkdir('assets/css', { recursive: true });
await mkdir('assets/js', { recursive: true });
await mkdir('assets/fonts', { recursive: true });

const font = {
  'bricolage.woff2': '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2',
  'atkinson.woff2': '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
};
for (const [nome, origine] of Object.entries(font)) {
  // i font restano in assets/fonts: la build funziona anche senza node_modules
  await copyFile(`node_modules/${origine}`, `assets/fonts/${nome}`).catch(async () => {
    await readFile(`assets/fonts/${nome}`);
  });
}

const unisci = async (cartella) => {
  const file = (await readdir(cartella)).sort();
  return (await Promise.all(file.map((f) => readFile(`${cartella}/${f}`, 'utf8')))).join('\n');
};
const css = await unisci('src/styles');
const js = await unisci('src/scripts');
await writeFile('assets/css/site.css', css);
await writeFile('assets/js/site.js', js);

const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);
const footer = await readFile('src/data/footer-originale.html', 'utf8');
const html = pagina(c, { footer, dimensioni: await sharpInfo(), v: { css: hash(css), js: hash(js) } });
await writeFile('index.html', html);

const oggi = new Date().toISOString().slice(0, 10);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${c.site.url}</loc>
    <lastmod>${oggi}</lastmod>
  </url>
</urlset>
`);
await writeFile('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${c.site.url}sitemap.xml\n`);
console.log(`Build completata: index.html ${(html.length / 1024).toFixed(1)} kB, CSS ${(css.length / 1024).toFixed(1)} kB, JS ${(js.length / 1024).toFixed(1)} kB`);
