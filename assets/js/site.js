(() => {
  'use strict';
  const radice = document.documentElement;
  radice.classList.add('js');
  const $ = (s, da = document) => da.querySelector(s);
  const limita = (v) => Math.min(1, Math.max(0, v));
  const morbido = (v) => v * v * (3 - 2 * v);
  const tratto = (p, da, a) => morbido(limita((p - da) / (a - da)));

  /* ---- Menu ---- */
  const tasto = $('.menu-tasto');
  const menu = $('#menu');
  const stretto = matchMedia('(max-width: 1079px)');
  const sfondo = [$('main'), $('footer')];

  function apriMenu(aperto) {
    tasto.setAttribute('aria-expanded', String(aperto));
    menu.classList.toggle('aperto', aperto);
    document.body.style.overflow = aperto ? 'hidden' : '';
    sfondo.forEach((el) => { el.inert = aperto; });
  }
  tasto.addEventListener('click', () => apriMenu(tasto.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) apriMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('aperto')) { apriMenu(false); tasto.focus(); }
  });
  stretto.addEventListener('change', () => apriMenu(false));

  /* ---- Voce di menu della sezione visibile ---- */
  const voci = new Map([...menu.querySelectorAll('li a')].map((a) => [a.hash.slice(1), a]));
  const osservaSezioni = new IntersectionObserver((righe) => {
    for (const r of righe) {
      if (!r.isIntersecting) continue;
      voci.forEach((a) => a.removeAttribute('aria-current'));
      voci.get(r.target.id)?.setAttribute('aria-current', 'true');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  voci.forEach((_, id) => { const el = document.getElementById(id); if (el) osservaSezioni.observe(el); });

  /* ---- Regia dello scorrimento ---- */
  const scena = $('.scena');
  const palco = $('.scena-palco');
  const apertura = $('.apertura');
  const film = $('.film');
  const testo = $('.film-testo');
  const fasi = $('.fasi');
  const riduci = matchMedia('(prefers-reduced-motion: reduce)');
  let cinema = false;
  let misure;
  let attesa = false;

  function misura() {
    cinema = false;
    radice.classList.remove('cinema');
    testo.inert = false;
    apertura.inert = false;
    scena.style.height = '';
    palco.style.height = '';
    palco.style.top = '';
    palco.dataset.verticale = '';
    const verticale = innerWidth <= innerHeight;
    // Regia solo se il movimento è consentito e lo schermo è abbastanza alto
    // (le finestre altissime sono di solito catture a pagina intera: resterebbero grandi vuoti)
    if (riduci.matches || innerHeight > 1800 || innerHeight < (verticale ? 420 : 560)) return;
    radice.classList.add('cinema');
    const W = palco.clientWidth;
    const V = palco.clientHeight; // parte visibile sotto la testata
    const fineApertura = apertura.offsetHeight;
    // in orizzontale, se il testo di apertura occupa quasi tutto lo schermo, resta l'impaginazione semplice
    if (!verticale && fineApertura > V - 40) { radice.classList.remove('cinema'); return; }
    const margine = Math.max(20, W * 0.055);
    const larga = W - margine * 2;
    let extra = 0;
    let inizio = { top: fineApertura, left: margine, width: larga, height: Math.max(V - fineApertura, V * 0.34), raggio: 22 };
    let fine = { top: 0, left: 0, width: W, height: V, raggio: 0 };
    if (verticale) {
      // Sui telefoni l'apertura è spesso più alta dello schermo: prima scorre tutta,
      // poi il palco si ferma (con "top" negativo) e parte l'animazione.
      const H = Math.max(V, fineApertura + Math.min(larga * 0.625, V * 0.34));
      extra = H - V;
      palco.style.top = `${(parseFloat(getComputedStyle(palco).top) || 0) - extra}px`;
      palco.style.height = `${H}px`;
      scena.style.height = `${H + V * 1.2}px`;
      palco.dataset.verticale = '1';
      inizio.height = Math.min(larga * 0.625, H - fineApertura);
      // il fotogramma resta quasi intero (le due persone si vedono), col testo sotto
      const alto = Math.min(W * 0.625, Math.max(150, V - testo.offsetHeight - 8));
      fine = { top: extra + Math.max(0, (V - testo.offsetHeight - alto) / 2), left: 0, width: W, height: alto, raggio: 0 };
    }
    misure = { inizio, fine, extra };
    cinema = true;
    disegna();
  }

  function disegna() {
    attesa = false;
    if (fasi) {
      const r = fasi.getBoundingClientRect();
      fasi.style.setProperty('--linea', riduci.matches ? 1 : limita((innerHeight * 0.62 - r.top) / r.height).toFixed(3));
    }
    if (!cinema) return;
    const corsa = scena.offsetHeight - palco.offsetHeight;
    const p = limita(((parseFloat(getComputedStyle(palco).top) || 0) - scena.getBoundingClientRect().top) / corsa);
    // sugli schermi verticali il fotogramma sale prima, così non passa sotto al titolo
    const verticale = Boolean(palco.dataset.verticale);
    const a = tratto(p, 0, verticale ? 0.3 : 0.42); // il quadro si apre
    const b = verticale ? tratto(p, 0.2, 0.34) : tratto(p, 0.14, 0.32); // entra il titolo
    const { inizio, fine } = misure;
    const s = film.style;
    for (const k of ['top', 'left', 'width', 'height', 'raggio']) {
      s.setProperty(`--q-${k}`, `${(inizio[k] + (fine[k] - inizio[k]) * a).toFixed(1)}px`);
    }
    palco.style.setProperty('--p', p.toFixed(3));
    palco.style.setProperty('--a', a.toFixed(3));
    palco.style.setProperty('--b', b.toFixed(3));
    // fondo notte solo sugli schermi verticali, dove il fotogramma non copre tutto
    palco.style.setProperty('--n', verticale ? tratto(p, 0.06, 0.2).toFixed(3) : 0);
    testo.inert = b < 0.5;
    apertura.inert = a > 0.6;
  }

  function chiediDisegno() {
    if (!attesa) { attesa = true; requestAnimationFrame(disegna); }
  }
  addEventListener('scroll', chiediDisegno, { passive: true });

  let ultimaLarghezza = innerWidth;
  let ultimaAltezza = innerHeight;
  addEventListener('resize', () => {
    // sui telefoni la barra del browser cambia l'altezza: non rimisurare per così poco
    if (innerWidth === ultimaLarghezza && Math.abs(innerHeight - ultimaAltezza) < 140) return chiediDisegno();
    ultimaLarghezza = innerWidth;
    ultimaAltezza = innerHeight;
    misura();
  });
  riduci.addEventListener('change', () => { misura(); disegna(); });
  document.fonts.ready.then(() => {
    misura();
    disegna();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  });

  // con la tastiera, un elemento della scena va portato nel punto in cui è visibile
  scena.addEventListener('focusin', (e) => {
    if (!cinema || !e.target.matches(':focus-visible')) return;
    const corsa = scena.offsetHeight - palco.offsetHeight;
    const inizioScena = scena.offsetTop;
    const nelFilm = testo.contains(e.target);
    scrollTo({ top: nelFilm ? inizioScena + misure.extra + corsa * 0.8 : 0, behavior: 'instant' });
  });

  /* ---- Video di sfondo facoltativo: si carica solo quando serve ---- */
  const video = $('.film-video');
  const pausa = $('.film-pausa');
  if (video) {
    let fermato = riduci.matches || navigator.connection?.saveData === true;
    const aggiorna = (visibile) => {
      if (visibile && !fermato) {
        if (!video.src) video.src = video.dataset.src;
        video.play().catch(() => video.remove());
      } else video.pause();
    };
    let visibile = false;
    video.addEventListener('error', () => { video.remove(); pausa?.remove(); });
    new IntersectionObserver(([r]) => { visibile = r.isIntersecting; aggiorna(visibile); }, { rootMargin: '200px' }).observe(film);
    pausa?.addEventListener('click', () => {
      fermato = !fermato;
      pausa.setAttribute('aria-pressed', String(fermato));
      pausa.textContent = fermato ? 'Riavvia il video di sfondo' : 'Ferma il video di sfondo';
      aggiorna(visibile);
    });
  }

  /* ---- Cortometraggio: YouTube si collega solo su richiesta ---- */
  const sala = $('.sala');
  const schermo = $('.sala-schermo');
  if (sala && typeof sala.showModal === 'function') {
    document.querySelectorAll('[data-film]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(a.dataset.film)}?autoplay=1&rel=0`;
      f.title = $('#titolo-sala').textContent;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      schermo.replaceChildren(f);
      sala.showModal();
    }));
    $('.sala-chiudi').addEventListener('click', () => sala.close());
    sala.addEventListener('click', (e) => { if (e.target === sala) sala.close(); });
    sala.addEventListener('close', () => schermo.replaceChildren());
  }
})();
