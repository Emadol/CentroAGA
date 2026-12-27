/* Animazioni legate allo scorrimento. Nessuna nasconde un testo: senza JavaScript
   o con "riduci movimento" la pagina resta com'è, ferma e completa. */
(() => {
  'use strict';
  const riduci = matchMedia('(prefers-reduced-motion: reduce)');
  const limita = (v) => Math.min(1, Math.max(0, v));
  // quanto un elemento è salito nello schermo: 0 appena entra dal basso, 1 oltre il punto di lettura
  const salita = (el, fine) => limita((innerHeight - el.getBoundingClientRect().top) / (innerHeight * fine));

  /* 1. Barra di avanzamento sotto il menu */
  const barra = document.createElement('div');
  barra.className = 'avanzamento';
  barra.setAttribute('aria-hidden', 'true');
  document.querySelector('.testata').append(barra);

  /* 2. Locandina: ogni voce scorre fino al suo posto */
  const voci = [...document.querySelectorAll('.locandina-elenco li')].map((li) => {
    const span = document.createElement('span');
    span.textContent = li.textContent;
    li.replaceChildren(span);
    return { li, span, da: 0 };
  });
  function misuraVoci() {
    voci.forEach((v) => {
      v.span.style.transform = '';
      const libero = v.li.clientWidth - v.span.offsetWidth;
      const verso = getComputedStyle(v.li).textAlign === 'right' ? -1 : 1; // lato dello spazio libero
      // parte dallo spazio libero; se la riga è piena, si sposta di poco dentro il margine
      v.da = libero > 24 ? verso * Math.min(libero, 240) : -verso * v.li.getBoundingClientRect().left * 0.8;
    });
  }

  /* 3. Frase che si accende parola per parola */
  const frase = document.querySelector('.distintivi');
  const parole = [];
  if (frase) {
    const pezzi = frase.textContent.split(/\s+/).filter(Boolean);
    frase.replaceChildren(...pezzi.flatMap((t, i) => {
      const s = document.createElement('span');
      s.className = 'parola';
      s.textContent = t;
      parole.push(s);
      return i ? [' ', s] : [s];
    }));
  }

  /* 4. Le tre fasi si accendono quando la linea le raggiunge */
  const elencoFasi = document.querySelector('.fasi');
  const fasi = [...document.querySelectorAll('.fase')];

  let attesa = false;
  function disegna() {
    attesa = false;
    const fermo = riduci.matches;
    const fine = document.documentElement.scrollHeight - innerHeight;
    barra.hidden = fermo;
    barra.style.transform = `scaleX(${limita(scrollY / fine).toFixed(4)})`;

    for (const v of voci) {
      const t = fermo ? 1 : salita(v.li, 0.35);
      v.span.style.transform = t < 1 ? `translateX(${(v.da * (1 - t) ** 2).toFixed(1)}px)` : '';
    }

    if (frase) {
      const r = frase.getBoundingClientRect();
      const t = fermo ? 1 : limita((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.2));
      const accese = Math.round(t * parole.length);
      parole.forEach((p, i) => p.classList.toggle('spenta', i >= accese));
    }

    if (elencoFasi) {
      const r = elencoFasi.getBoundingClientRect();
      const raggiunto = innerHeight * 0.62 - r.top;
      for (const f of fasi) f.classList.toggle('spenta', !fermo && raggiunto < f.offsetTop + 26);
    }
  }
  const chiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(disegna); } };
  const rimisura = () => { misuraVoci(); disegna(); };
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', rimisura);
  riduci.addEventListener('change', rimisura);
  document.fonts.ready.then(rimisura);
})();
