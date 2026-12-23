// Genera in assets/img le versioni AVIF, WebP e JPEG delle immagini originali.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const IN = 'src/assets-originali';
const OUT = 'assets/img';
await mkdir(OUT, { recursive: true });

// trim: pixel di bordo nero da togliere ai fotogrammi di YouTube
const foto = [
  { nome: 'corto-copertina', file: 'corto-copertina.jpg', trim: 8, larghezze: [640, 960, 1264] },
  { nome: 'corto-corridoio', file: 'corto-corridoio.jpg', trim: 8, larghezze: [640, 960, 1264] },
  { nome: 'sede', file: 'sede.png', trim: 0, sinistra: 56, larghezze: [640, 1013] }, // via la freccia del carosello
];

for (const f of foto) {
  const meta = await sharp(`${IN}/${f.file}`).metadata();
  const area = { left: f.trim + (f.sinistra || 0), top: f.trim, width: meta.width - f.trim * 2 - (f.sinistra || 0), height: meta.height - f.trim * 2 };
  for (const w of f.larghezze) {
    const base = () => sharp(`${IN}/${f.file}`).extract(area).resize({ width: w, withoutEnlargement: true });
    await base().avif({ quality: 52 }).toFile(`${OUT}/${f.nome}-${w}.avif`);
    await base().webp({ quality: 76 }).toFile(`${OUT}/${f.nome}-${w}.webp`);
    await base().jpeg({ quality: 78, mozjpeg: true }).toFile(`${OUT}/${f.nome}-${w}.jpg`);
  }
}

await sharp(`${IN}/logo-asp.png`).trim().resize({ height: 112 }).png({ compressionLevel: 9 }).toFile(`${OUT}/logo-asp.png`);
await sharp(`${IN}/corto-copertina.jpg`).resize(1200, 630).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/condivisione.jpg`);
console.log('Immagini generate in', OUT);
