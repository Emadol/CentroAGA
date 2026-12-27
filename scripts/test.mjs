// Controlli automatici sul sito costruito. Richiede: anteprima avviata, Microsoft Edge, git.
//   npm run preview   (in un terminale)
//   npm test          (in un altro)
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const BASE = process.env.URL || 'http://localhost:4173/';
const esiti = [];
const prova = (nome, ok, nota = '') => {
  esiti.push({ nome, ok: Boolean(ok), nota });
  console.log(`${ok ? 'OK     ' : 'FALLITO'} ${nome}${nota ? ` — ${nota}` : ''}`);
};

let originale = execFileSync('git', ['show', `${process.env.RIFERIMENTO || '78053a1'}:index.html`], { encoding: 'utf8' });
// Correzioni approvate il 27/12/2026: per il resto il footer deve restare quello di partenza.
const CORREZIONI = [
  ["non rappresenta la testata ufficiale", "non rappresenta il sito ufficiale"],
  ["Privacy Policy conforme al Codice Privacy vigente.", "Il sito non contiene moduli e il webmaster non raccoglie dati personali dei visitatori."],
  ["<br> sito creato interamente da", "<br> Sito creato interamente da"],
  ["di propia volontà", "di propria volontà"],
  ["<br> per maggiori informazioni", "<br> Per maggiori informazioni"],
  // orari ufficiali ASP (footer, poi Contatti)
  ["<p>Lunedì - Venerdì</p>", "<p>Lunedì - Giovedì</p>"],
  ["<p>9:00 - 17:00</p>", "<p>9:00 - 13:30</p>\n                <p>14:00 - 17:30</p>\n                <p>Venerdì</p>\n                <p>9:00 - 13:30</p>"],
  ["<p>Lunedì - Venerdì<br>9:00 - 17:00</p>", "<p>Lunedì - Giovedì<br>9:00 - 13:30<br>14:00 - 17:30</p><p>Venerdì<br>9:00 - 13:30</p>"],
  // équipe completa (Chi Siamo e In breve)
  ["L'équipe del Centro AGA opera con psichiatri, neuropsichiatri infantili, psicologi, tecnici della riabilitazione, educatori e assistenti sociali. Grazie a questa sinergia è possibile garantire un'assistenza multidisciplinare che tiene conto di tutte le dimensioni di vita dell'utente, dalla dimensione clinica a quella evolutiva e sociale.", "L'équipe multiprofessionale del Centro AGA è composta da medici, psichiatri, neuropsichiatri infantili, psicologi, infermieri, operatori sanitari, pedagogisti, educatori, tecnici della riabilitazione e assistenti sociali. Le diverse figure collaborano per offrire un percorso di accoglienza, valutazione, cura e riabilitazione costruito sulle esigenze della persona, tenendo conto di tutte le dimensioni della sua vita: clinica, evolutiva e sociale."],
  ["Psichiatri, psicologi, neuropsichiatri, educatori, assistenti sociali e tecnici della riabilitazione lavorano insieme per te.", "Medici, psicologi, infermieri, educatori e altri professionisti lavorano insieme per te."],
  ["<li>Interventi psicoeducativi individuali</li>", "<li>Interventi psicoeducativi individuali e familiari</li><li>Interventi pedagogici</li>"],
];
for (const [prima, dopo] of CORREZIONI) {
  if (!originale.includes(prima)) throw new Error(`Testo di partenza non trovato: ${prima}`);
  originale = originale.replace(prima, dopo);
}
const nuovo = (await readFile('index.html', 'utf8')).replaceAll('\r\n', '\n');
const browser = await chromium.launch({ channel: 'msedge' });

async function apri(opzioni = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opzioni });
  const page = await ctx.newPage();
  const errori = [];
  const esterne = [];
  const rotte = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errori.push(m.text()); });
  page.on('pageerror', (e) => errori.push(e.message));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) esterne.push(u); });
  page.on('response', (r) => { if (r.status() >= 400) rotte.push(`${r.status()} ${r.url()}`); });
  return { ctx, page, errori, esterne, rotte };
}
const scorriTutto = async (page) => {
  const altezza = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= altezza; y += 500) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
    await page.waitForTimeout(25);
  }
  await page.waitForLoadState('networkidle');
};

/* ---- Footer e contenuti rispetto all'originale ---- */
{
  const { ctx, page } = await apri({ javaScriptEnabled: true });
  await page.goto(BASE);
  const r = await page.evaluate(([vecchio, nuovoHtml]) => {
    const leggi = (h) => new DOMParser().parseFromString(h, 'text/html');
    const a = leggi(vecchio);
    const b = leggi(nuovoHtml);
    const piede = (d) => ({
      testo: d.querySelector('footer').textContent,
      link: [...d.querySelectorAll('footer a')].map((x) => `${x.getAttribute('href')} | ${x.textContent}`),
      html: d.querySelector('footer').innerHTML,
    });
    const norma = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    b.querySelectorAll('script, style').forEach((x) => x.remove());
    const testoNuovo = norma(b.body.textContent + ' ' + [...b.querySelectorAll('img')].map((i) => i.alt).join(' '));
    const mancanti = [];
    const cammina = a.createTreeWalker(a.querySelector('body'), NodeFilter.SHOW_TEXT);
    while (cammina.nextNode()) {
      const nodo = cammina.currentNode;
      if (nodo.parentElement.closest('script, style')) continue;
      // le icone emoji e i segni grafici del vecchio layout non sono contenuto
      const t = norma(nodo.textContent.replace(/[\p{Extended_Pictographic}\uFE0F☰✓]/gu, ''));
      // Differenze volute: il link "(clicca qui per vedere)" è diventato un pulsante esplicito,
      // e "PRIMA FASE: ..." è ora impaginato su due righe senza i due punti.
      if (['(clicca', 'per vedere)'].includes(t)) continue;
      const parti = t.split(/(?<=^(?:prima|seconda|terza) fase): /);
      if (t.length > 1 && !parti.every((x) => testoNuovo.includes(x))) mancanti.push(t);
    }
    const link = (d) => new Set([...d.querySelectorAll('a[href]')].map((x) => x.getAttribute('href')));
    const nuovi = link(b);
    return {
      a: piede(a), b: piede(b), mancanti,
      linkPersi: [...link(a)].filter((h) => !nuovi.has(h)),
      ancorePerse: [...a.querySelectorAll('[id]')].map((x) => x.id).filter((id) => id !== 'mainNav' && !b.getElementById(id)),
    };
  }, [originale, nuovo]);
  prova('Footer: HTML identico, salvo le correzioni approvate', r.a.html.replaceAll('\r\n', '\n') === r.b.html.replaceAll('\r\n', '\n'));
  prova('Footer: testo identico, salvo le correzioni approvate', r.a.testo.replaceAll('\r\n', '\n') === r.b.testo.replaceAll('\r\n', '\n'), `${r.a.testo.length} caratteri`);
  prova('Footer: collegamenti identici', JSON.stringify(r.a.link) === JSON.stringify(r.b.link), `${r.b.link.length} collegamenti`);
  prova('Contenuti originali presenti', r.mancanti.length === 0, r.mancanti.join(' / '));
  prova('Collegamenti originali conservati', r.linkPersi.length === 0, r.linkPersi.join(' '));
  prova('Ancoraggi (URL #...) conservati', r.ancorePerse.length === 0, r.ancorePerse.join(' '));
  await ctx.close();
}

/* ---- Caricamento, errori, risorse ---- */
{
  const { ctx, page, errori, esterne, rotte } = await apri();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await scorriTutto(page);
  // in rete le immagini "pigre" possono arrivare un attimo dopo lo scorrimento
  for (const i of await page.locator('img').all()) await i.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
  prova('Nessun errore o avviso in console', errori.length === 0, errori.join(' | '));
  prova('Nessuna risorsa mancante', rotte.length === 0, rotte.join(' '));
  prova('Nessuna richiesta a server esterni senza un clic', esterne.length === 0, esterne.join(' '));
  prova('Nessun cookie né archiviazione locale', (await ctx.cookies()).length === 0 && (await page.evaluate(() => localStorage.length + sessionStorage.length)) === 0);
  const img = await page.evaluate(() => [...document.images].map((i) => ({ src: i.currentSrc, ok: i.complete && i.naturalWidth > 0, alt: i.hasAttribute('alt'), misure: i.hasAttribute('width') && i.hasAttribute('height') })));
  prova('Immagini caricate, con alt e dimensioni', img.every((i) => i.ok && i.alt && i.misure), `${img.length} immagini`);

  /* SEO */
  const seo = await page.evaluate(() => ({
    title: document.title,
    desc: document.querySelector('meta[name=description]')?.content,
    canonical: document.querySelector('link[rel=canonical]')?.href,
    og: document.querySelectorAll('meta[property^="og:"]').length,
    h1: document.querySelectorAll('h1').length,
    salti: (() => { let prima = 0; const s = []; document.querySelectorAll('h1,h2,h3,h4').forEach((h) => { const l = Number(h.tagName[1]); if (l > prima + 1 && !h.closest('dialog')) s.push(h.textContent); prima = l; }); return s; })(),
    jsonld: (() => { try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type']; } catch { return null; } })(),
    interni: [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.getAttribute('href'))).length,
  }));
  prova('SEO: title, descrizione, canonical, Open Graph', seo.title && seo.desc && seo.canonical === 'https://centroagapalermo.it/' && seo.og >= 6);
  prova('SEO: un solo H1 e gerarchia dei titoli senza salti', seo.h1 === 1 && seo.salti.length === 0, seo.salti.join(' / '));
  prova('SEO: dati strutturati leggibili', seo.jsonld === 'WebPage');
  prova('Collegamenti interni tutti validi', seo.interni === 0);
  for (const f of ['robots.txt', 'sitemap.xml', 'assets/img/condivisione.jpg']) {
    prova(`File presente: ${f}`, (await page.request.get(BASE + f)).ok());
  }
  await ctx.close();
}

/* ---- Navigazione e pulsanti (desktop) ---- */
{
  const { ctx, page, errori } = await apri();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  for (const [id, voce] of [['chi-siamo', 'Chi Siamo'], ['cosa-facciamo', 'Cosa Facciamo'], ['accesso', 'Come Accedere'], ['contatti', 'Contatti'], ['legal-notice', 'Note Legali']]) {
    await page.getByRole('navigation', { name: 'Principale' }).getByRole('link', { name: voce }).click();
    await page.waitForTimeout(1400);
    const top = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, id);
    prova(`Menu desktop: "${voce}" porta alla sezione`, top < 900 && top > -5, `top=${Math.round(top)}`);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.locator('.apertura .pulsante').click();
  await page.waitForTimeout(3000);
  prova('Pulsante "Contattaci"', await page.evaluate(() => Math.abs(document.getElementById('contatti').getBoundingClientRect().top - 68) < 8));

  /* transizioni */
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  const stato = () => page.evaluate(() => {
    const q = document.querySelector('.film-quadro').getBoundingClientRect();
    return { w: q.width, h: q.height, testo: Number(getComputedStyle(document.querySelector('.film-testo')).opacity), cinema: document.documentElement.classList.contains('cinema') };
  });
  const inizio = await stato();
  const corsa = await page.evaluate(() => document.querySelector('.scena').offsetHeight - document.querySelector('.scena-palco').offsetHeight);
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), corsa * 0.85);
  await page.waitForTimeout(300);
  const fine = await stato();
  prova('Transizione: il fotogramma si apre a tutto schermo', inizio.cinema && inizio.w < 1340 && fine.w >= 1420 && fine.h > 800 && fine.testo === 1, `${Math.round(inizio.w)}px → ${Math.round(fine.w)}×${Math.round(fine.h)}`);

  /* video */
  const richieste = [];
  await page.route('https://www.youtube-nocookie.com/**', (r) => { richieste.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: '<p>simulato</p>' }); });
  await page.getByRole('link', { name: 'Guarda il cortometraggio', exact: true }).click();
  await page.waitForTimeout(500);
  prova('Video: il clic apre la finestra con YouTube senza cookie', await page.locator('dialog.sala[open] iframe').count() === 1 && richieste[0]?.includes('/embed/bD89hwSdyOA'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  prova('Video: Esc chiude e ferma la riproduzione', await page.locator('dialog.sala[open]').count() === 0 && await page.locator('.sala iframe').count() === 0);
  await page.getByRole('link', { name: 'Guarda il cortometraggio del Centro' }).click();
  await page.getByRole('button', { name: 'Chiudi' }).click();
  await page.waitForTimeout(200);
  prova('Video: collegamento nelle attività e pulsante Chiudi', await page.locator('.sala iframe').count() === 0);
  prova('Nessun errore dopo le interazioni', errori.length === 0, errori.join(' | '));
  await ctx.close();
}

/* ---- Menu mobile ---- */
{
  const { ctx, page } = await apri({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const menu = page.locator('#menu');
  const tasto = page.getByRole('button', { name: 'Menu' });
  prova('Menu mobile chiuso all’inizio', !(await menu.isVisible()));
  await tasto.tap();
  await page.waitForTimeout(500);
  prova('Menu mobile si apre', await menu.isVisible() && await tasto.getAttribute('aria-expanded') === 'true' && await page.evaluate(() => document.querySelector('main').inert));
  await mkdir('anteprima', { recursive: true });
  await page.screenshot({ path: 'anteprima/mobile-00-menu.png' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  prova('Menu mobile si chiude con Esc', !(await menu.isVisible()) && await page.evaluate(() => !document.querySelector('main').inert));
  await tasto.tap();
  await menu.getByRole('link', { name: 'Contatti' }).tap();
  await page.waitForTimeout(1600);
  prova('Menu mobile: la voce porta alla sezione e chiude', !(await menu.isVisible()) && await page.evaluate(() => Math.abs(document.getElementById('contatti').getBoundingClientRect().top - 68) < 10));
  await ctx.close();
}

/* ---- Schermi diversi ---- */
for (const [w, h] of [[320, 568], [360, 640], [375, 553], [390, 664], [390, 844], [430, 739], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1366, 768], [1920, 1080], [2560, 1440]]) {
  const { ctx, page } = await apri({ viewport: { width: w, height: h } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const corsa = await page.evaluate(() => document.querySelector('.scena').offsetHeight - document.querySelector('.scena-palco').offsetHeight);
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), Math.max(0, corsa * 0.85) + (await page.evaluate(() => (document.documentElement.classList.contains('cinema') ? Math.max(0, document.querySelector('.scena-palco').offsetHeight + 68 - innerHeight) : 0))));
  await page.waitForTimeout(250);
  const r = await page.evaluate(() => {
    const fuori = [...document.querySelectorAll('h1,h2,h3,h4,p,a,button,li,dt,dd')]
      .filter((el) => { const b = el.getBoundingClientRect(); return b.width && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.menu, .salta, .solo-lettori') && (b.right > innerWidth + 1 || b.left < -1); })
      .map((el) => el.textContent.trim().slice(0, 30));
    const testo = document.querySelector('.film-testo');
    const t = testo.getBoundingClientRect();
    const cinema = document.documentElement.classList.contains('cinema');
    const tagliato = cinema && (t.top < 66 || t.bottom > innerHeight + 2);
    return { scorr: document.documentElement.scrollWidth - innerWidth, fuori, tagliato, cinema };
  });
  prova(`Schermo ${w}×${h}: niente fuori margine o tagliato, animazione sugli schermi verticali`, r.scorr <= 0 && r.fuori.length === 0 && !r.tagliato && (w > h || r.cinema), `${r.cinema ? 'regia' : 'semplice'}${r.fuori.length ? ` ${r.fuori}` : ''}${r.tagliato ? ' testo del video tagliato' : ''}`);
  await ctx.close();
}

/* ---- Animazioni allo scorrimento ---- */
for (const [nome, opzioni] of [['desktop', {}], ['telefono', { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }], ['movimento ridotto', { reducedMotion: 'reduce' }]]) {
  const { ctx, page, errori } = await apri(opzioni);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const porta = async (sel, quota) => {
    await page.evaluate(([sel, quota]) => scrollTo({ top: document.querySelector(sel).getBoundingClientRect().top + scrollY - innerHeight * quota, behavior: 'instant' }), [sel, quota]);
    await page.waitForTimeout(700);
  };
  const stato = () => page.evaluate(() => ({
    barra: document.querySelector('.avanzamento').hidden ? null : new DOMMatrix(getComputedStyle(document.querySelector('.avanzamento')).transform).a,
    spostate: [...document.querySelectorAll('.locandina-elenco span')].filter((s) => Math.abs(new DOMMatrix(getComputedStyle(s).transform).e) > 1).length,
    fuori: [...document.querySelectorAll('.locandina-elenco span')].filter((s) => { const r = s.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length,
    parole: document.querySelectorAll('.parola.spenta').length,
    fasi: document.querySelectorAll('.fase.spenta').length,
  }));
  const prima = await (async () => { await porta('.locandina-elenco', 0.9); const l = await stato(); await porta('.distintivi', 0.9); const p = await stato(); await porta('.fasi', 0.9); const f = await stato(); return { barra: l.barra, spostate: l.spostate, fuori: l.fuori, parole: p.parole, fasi: f.fasi }; })();
  const dopo = await (async () => { await porta('.locandina-elenco', 0.1); const l = await stato(); await porta('.distintivi', 0.15); const p = await stato(); await porta('.fasi', -0.4); const f = await stato(); return { spostate: l.spostate, parole: p.parole, fasi: f.fasi, barra: f.barra }; })();
  if (opzioni.reducedMotion) {
    prova('Animazioni: ferme con movimento ridotto', prima.barra === null && prima.spostate === 0 && prima.parole === 0 && prima.fasi === 0, JSON.stringify(prima));
  } else {
    prova(`Animazioni ${nome}: partono e arrivano al loro posto`, prima.spostate > 0 && prima.parole > 0 && prima.fasi === 3 && dopo.spostate === 0 && dopo.parole === 0 && dopo.fasi === 0 && dopo.barra > prima.barra, `${JSON.stringify(prima)} → ${JSON.stringify(dopo)}`);
    prova(`Animazioni ${nome}: nessuna voce esce dallo schermo`, prima.fuori === 0);
  }
  prova(`Animazioni ${nome}: nessun errore`, errori.length === 0, errori.join(' | '));
  await ctx.close();
}

/* ---- Movimento ridotto, senza JavaScript, tastiera ---- */
{
  const { ctx, page } = await apri({ reducedMotion: 'reduce' });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  prova('Movimento ridotto: nessuna animazione di scorrimento', await page.evaluate(() => !document.documentElement.classList.contains('cinema') && getComputedStyle(document.documentElement).scrollBehavior === 'auto'));
  await ctx.close();
}
{
  const { ctx, page } = await apri({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  prova('Senza JavaScript: menu, testi e video raggiungibili', await page.locator('#menu').isVisible() && await page.getByRole('link', { name: 'Guarda il cortometraggio', exact: true }).getAttribute('href') === 'https://www.youtube.com/watch?v=bD89hwSdyOA');
  await ctx.close();
}
{
  const { ctx, page } = await apri();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  // scorrimento istantaneo: il controllo riguarda la posizione finale, non l'animazione
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await page.keyboard.press('Tab');
  prova('Tastiera: il primo Tab offre "Vai al contenuto"', await page.evaluate(() => document.activeElement.classList.contains('salta')));
  const invisibili = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(60);
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      if (el === document.body) return null;
      const b = el.getBoundingClientRect();
      let opacita = 1;
      for (let n = el; n; n = n.parentElement) opacita *= Number(getComputedStyle(n).opacity);
      return { nome: el.textContent.trim().slice(0, 30) || el.tagName, ok: b.width > 0 && b.bottom > 0 && b.top < innerHeight && opacita > 0.5 && getComputedStyle(el).outlineStyle !== 'none' };
    });
    if (r && !r.ok) invisibili.push(r.nome);
  }
  prova('Tastiera: l’elemento a fuoco è sempre visibile', invisibili.length === 0, invisibili.join(' / '));
  await ctx.close();
}

/* ---- Accessibilità automatica (axe, WCAG 2.2 A/AA) ---- */
for (const [nome, opzioni] of [['desktop', {}], ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['desktop senza regia', { reducedMotion: 'reduce' }]]) {
  const { ctx, page } = await apri(opzioni);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  prova(`Accessibilità (axe) ${nome}`, r.violations.length === 0, r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(', ')}`).join(' | '));
  await ctx.close();
}

/* ---- Video di sfondo facoltativo (simulato con un filmato generato al volo) ---- */
{
  const { ctx, page, errori } = await apri();
  const gen = await ctx.newPage();
  await gen.goto(BASE);
  const dati = await gen.evaluate(async () => {
    const c = Object.assign(document.createElement('canvas'), { width: 160, height: 90 });
    const g = c.getContext('2d');
    const rec = new MediaRecorder(c.captureStream(20), { mimeType: 'video/webm' });
    const pezzi = [];
    rec.ondataavailable = (e) => pezzi.push(e.data);
    const fine = new Promise((r) => { rec.onstop = r; });
    rec.start();
    for (let i = 0; i < 20; i++) { g.fillStyle = `hsl(${i * 18} 60% 50%)`; g.fillRect(0, 0, 160, 90); await new Promise((r) => setTimeout(r, 50)); }
    rec.stop();
    await fine;
    return [...new Uint8Array(await new Blob(pezzi).arrayBuffer())];
  });
  await gen.close();
  await page.route(BASE, async (route) => {
    const html = nuovo
      .replace('</div>\n      <div class="film-testo">', '<video class="film-video" muted loop playsinline preload="none" data-src="prova.webm"></video></div>\n      <div class="film-testo">')
      .replace('<h2>Arrivederci Tommasino</h2>', '<h2>Arrivederci Tommasino</h2><button class="film-pausa" type="button" aria-pressed="false">Ferma il video di sfondo</button>');
    await route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.route(`${BASE}prova.webm`, (r) => r.fulfill({ contentType: 'video/webm', body: Buffer.from(dati) }));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const v = () => page.evaluate(() => { const x = document.querySelector('.film-video'); return x && { muto: x.muted, fermo: x.paused, t: x.currentTime }; });
  const primo = await v();
  prova('Video di sfondo (simulato): parte muto e in loop', primo && primo.muto && !primo.fermo, JSON.stringify(primo));
  await page.evaluate(() => document.querySelector('.film-pausa').click());
  prova('Video di sfondo (simulato): il pulsante lo ferma', (await v())?.fermo);
  prova('Video di sfondo (simulato): nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();
}

/* ---- Prestazioni (laboratorio, rete lenta e CPU rallentata) ---- */
{
  const { ctx, page } = await apri({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => ({ ...window.__m, peso: [...performance.getEntriesByType('resource'), ...performance.getEntriesByType('navigation')].reduce((s, r) => s + r.transferSize, 0) }));
  prova('Prestazioni: LCP sotto 2,5 s', m.lcp > 0 && m.lcp < 2500, `${(m.lcp / 1000).toFixed(2)} s`);
  prova('Prestazioni: CLS sotto 0,1', m.cls < 0.1, m.cls.toFixed(3));
  prova('Prestazioni: peso iniziale sotto 500 kB', m.peso < 500e3, `${(m.peso / 1000).toFixed(0)} kB senza compressione`);
  await ctx.close();
}

await browser.close();

const falliti = esiti.filter((e) => !e.ok);
await mkdir('anteprima', { recursive: true });
await writeFile('anteprima/esito-test.md', `# Esito dei test\n\nEseguiti il ${new Date().toLocaleString('it-IT')}: ${esiti.length - falliti.length} superati, ${falliti.length} falliti.\n\n| Esito | Controllo | Dettaglio |\n|---|---|---|\n${esiti.map((e) => `| ${e.ok ? '✅' : '❌'} | ${e.nome} | ${e.nota.replaceAll('|', '/')} |`).join('\n')}\n`);
console.log(`\n${esiti.length - falliti.length}/${esiti.length} superati`);
process.exit(falliti.length ? 1 : 0);
