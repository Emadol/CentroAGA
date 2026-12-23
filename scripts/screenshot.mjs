// Cattura le schermate di revisione in anteprima/ (richiede l'anteprima avviata e Microsoft Edge o Chrome).
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const URL_SITO = process.env.URL || 'http://localhost:4173/';
const dir = process.env.DIR || 'anteprima';
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });

const schermi = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 } };
for (const [nome, viewport] of Object.entries(schermi)) {
  const ctx = await browser.newContext({ viewport, hasTouch: nome !== 'desktop', isMobile: nome === 'mobile' });
  const page = await ctx.newPage();
  await page.goto(URL_SITO, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const scatta = async (file) => { await page.waitForTimeout(350); await page.screenshot({ path: `${dir}/${nome}-${file}.png` }); };
  const vai = (y) => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
  await scatta('01-apertura');
  const corsa = await page.evaluate(() => document.querySelector('.scena').offsetHeight - document.querySelector('.scena-palco').offsetHeight);
  await vai(corsa * 0.2); await scatta('02-transizione');
  await vai(corsa * 0.85); await scatta('03-cortometraggio');
  let i = 4;
  for (const sel of ['.breve', '#chi-siamo', '.locandina', '.aree', '#accesso', '.percorso', '.garanzie', '#contatti', '.sede', 'footer']) {
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' });
    }, sel);
    await page.waitForLoadState('networkidle');
    await scatta(`${String(i++).padStart(2, '0')}-${sel.replace(/[.#]/g, '')}`);
  }
  await ctx.close();
}
await browser.close();
console.log('Schermate in', dir);
