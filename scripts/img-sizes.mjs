// Legge larghezza e altezza delle immagini JPEG/PNG generate, per evitare spostamenti di layout.
import { readdir, readFile } from 'node:fs/promises';

function misura(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  let i = 2;
  while (i < buf.length) {
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error('Formato immagine non riconosciuto');
}

export default async function dimensioni() {
  const out = {};
  for (const f of await readdir('assets/img')) {
    if (/\.(jpg|png)$/.test(f)) out[f] = misura(await readFile(`assets/img/${f}`));
  }
  return out;
}
