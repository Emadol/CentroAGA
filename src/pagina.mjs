// Struttura della pagina. I testi arrivano da src/data/site-content.mjs.
const e = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function pagina(c, { footer, dimensioni, v }) {
  const { site, contatti, navigazione, apertura, film, inBreve, chiSiamo, cosaFacciamo, accesso, recapiti } = c;
  const youtube = `https://www.youtube.com/watch?v=${film.youtubeId}`;

  const foto = (nome, alt, sizes, { pigra = true, prioritaria = false, classe = '' } = {}) => {
    const larghezze = Object.keys(dimensioni)
      .filter((f) => f.startsWith(`${nome}-`) && f.endsWith('.jpg'))
      .map((f) => dimensioni[f][0])
      .sort((a, b) => a - b);
    const max = larghezze.at(-1);
    const [w, h] = dimensioni[`${nome}-${max}.jpg`];
    const set = (ext) => larghezze.map((l) => `assets/img/${nome}-${l}.${ext} ${l}w`).join(', ');
    return `<picture${classe ? ` class="${classe}"` : ''}>
<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
<source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
<img src="assets/img/${nome}-${max}.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="${w}" height="${h}" alt="${e(alt)}"${pigra ? ' loading="lazy"' : ''}${prioritaria ? ' fetchpriority="high"' : ''} decoding="async">
</picture>`;
  };

  const elenco = (voci, classe) => `<ul class="${classe}">${voci.map((x) => `<li>${e(x)}</li>`).join('')}</ul>`;
  const [logoW, logoH] = dimensioni['logo-asp.png'];

  const datiStrutturati = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: site.url,
    name: site.titolo,
    description: site.descrizione,
    inLanguage: 'it',
    about: {
      '@type': 'MedicalOrganization',
      name: `${site.nome} - ${site.nomeEsteso}`,
      url: site.paginaUfficiale,
      telephone: contatti.telefonoLink,
      email: contatti.email,
      address: { '@type': 'PostalAddress', streetAddress: contatti.via, postalCode: '90129', addressLocality: 'Palermo', addressCountry: 'IT' },
    },
  };

  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${e(site.titolo)}</title>
<meta name="description" content="${e(site.descrizione)}">
<link rel="canonical" href="${site.url}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta property="og:url" content="${site.url}">
<meta property="og:title" content="${e(site.titolo)}">
<meta property="og:description" content="${e(site.descrizione)}">
<meta property="og:image" content="${site.url}assets/img/condivisione.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/atkinson.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v=${v.css}">
<script type="application/ld+json">${JSON.stringify(datiStrutturati).replaceAll('<', '\\u003c')}</script>
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>

<header class="testata">
  <div class="testata-riga">
    <div class="marchio">
      <a class="marchio-logo" href="${site.enteUrl}"><img src="assets/img/logo-asp.png" width="${logoW}" height="${logoH}" alt="ASP Palermo"></a>
      <a class="marchio-nome" href="#home"><strong>${e(site.nome)}</strong><span>${e(site.nomeEsteso)}</span></a>
    </div>
    <nav class="menu" id="menu" aria-label="Principale">
      <ul>${navigazione.map(([h, t]) => `<li><a href="${h}">${e(t)}</a></li>`).join('')}</ul>
      <p class="menu-recapito"><a href="tel:${contatti.telefonoLink}">${e(contatti.telefono)}</a><a href="mailto:${contatti.email}">${e(contatti.email)}</a></p>
    </nav>
    <a class="pulsante pulsante-piccolo testata-chiama" href="tel:${contatti.telefonoLink}">Chiama</a>
    <button class="menu-tasto" type="button" aria-expanded="false" aria-controls="menu"><span class="menu-tasto-segno" aria-hidden="true"></span><span class="solo-lettori">Menu</span></button>
  </div>
</header>

<main id="contenuto" tabindex="-1">

<section class="scena" id="home" aria-labelledby="titolo-apertura">
  <div class="scena-palco">
    <div class="apertura">
      <p class="apertura-ente">${e(apertura.ente)}</p>
      <h1 id="titolo-apertura">${e(apertura.titolo)}</h1>
      <p class="apertura-avviso">${e(apertura.avviso)} <a href="${site.enteUrl}">ASP Palermo</a>.</p>
      <div class="apertura-sotto">
        <p class="apertura-testo">${e(apertura.testo)}</p>
        <p class="azioni">
          <a class="pulsante" href="${apertura.azione[0]}">${e(apertura.azione[1])}</a>
          <a class="collegamento" href="${apertura.azioneSecondaria[0]}">${e(apertura.azioneSecondaria[1])}</a>
        </p>
      </div>
    </div>

    <div class="film" id="cortometraggio">
      <div class="film-quadro">
        ${foto(film.immagine, film.alt, '100vw', { pigra: false, prioritaria: true })}
        ${film.sfondoVideo ? `<video class="film-video" muted loop playsinline preload="none" aria-hidden="true" data-src="${e(film.sfondoVideo)}"></video>` : ''}
      </div>
      <div class="film-testo">
        <h2>${e(film.titolo)}</h2>
        <p>${e(film.testo)}</p>
        <p class="azioni">
          <a class="pulsante pulsante-chiaro" href="${youtube}" data-film="${film.youtubeId}"><span class="triangolo" aria-hidden="true"></span>${e(film.pulsante)}</a>
          <span class="film-durata">${e(film.durata)}</span>
        </p>
        ${film.sfondoVideo ? '<button class="film-pausa" type="button" aria-pressed="false">Ferma il video di sfondo</button>' : ''}
      </div>
    </div>
  </div>
</section>

<section class="breve" aria-label="In breve">
  <dl class="breve-griglia">
    ${inBreve.map((x) => `<div class="breve-voce"><dt>${e(x.titolo)}</dt><dd>${e(x.testo)}</dd></div>`).join('\n    ')}
  </dl>
</section>

<section class="equipe" id="chi-siamo" aria-labelledby="titolo-chi">
  <div class="colonna">
    <header class="intestazione">
      <h2 id="titolo-chi">${e(chiSiamo.titolo)}</h2>
      <p>${e(chiSiamo.sottotitolo)}</p>
    </header>
    <div class="equipe-racconto">
      <div class="equipe-testo">
        <h3>${e(chiSiamo.approccioTitolo)}</h3>
        <p>${e(chiSiamo.approccio)}</p>
      </div>
      <figure class="equipe-foto">
        ${foto(chiSiamo.immagine, chiSiamo.alt, '(min-width: 900px) 55vw, 100vw', { pigra: false })}
        <figcaption>${e(chiSiamo.didascalia)}</figcaption>
      </figure>
    </div>
    <div class="vantaggi">
      <h3>${e(chiSiamo.vantaggiTitolo)}</h3>
      ${elenco(chiSiamo.vantaggi, 'vantaggi-elenco')}
    </div>
    <p class="distintivi">${e(chiSiamo.distintivi)}</p>
  </div>
</section>

<section class="attivita" id="cosa-facciamo" aria-labelledby="titolo-attivita">
  <div class="colonna">
    <header class="intestazione">
      <h2 id="titolo-attivita">${e(cosaFacciamo.titolo)}</h2>
      <p>${e(cosaFacciamo.sottotitolo)}</p>
    </header>
  </div>
  <div class="locandina">
    <div class="colonna">
      <h3>${e(cosaFacciamo.gruppo.titolo)}</h3>
      ${elenco(cosaFacciamo.gruppo.voci, 'locandina-elenco')}
      <p><a class="collegamento" href="${youtube}" data-film="${film.youtubeId}">${e(cosaFacciamo.gruppo.collegamento)}</a></p>
    </div>
  </div>
  <div class="colonna aree">
    ${cosaFacciamo.aree.map((a) => `<article class="area"><h3>${e(a.titolo)}</h3>${elenco(a.voci, 'area-voci')}</article>`).join('\n    ')}
  </div>
</section>

<section class="accesso" id="accesso" aria-labelledby="titolo-accesso">
  <div class="colonna">
    <header class="intestazione">
      <h2 id="titolo-accesso">${e(accesso.titolo)}</h2>
      <p>${e(accesso.sottotitolo)}</p>
    </header>
    <div class="modalita">
      <h3>${e(accesso.modalitaTitolo)}</h3>
      <p>${e(accesso.modalitaTesto)}</p>
      ${elenco(accesso.modalita, 'modalita-elenco')}
    </div>
    <div class="percorso">
      <h3>${e(accesso.fasiTitolo)}</h3>
      <ol class="fasi">
        ${accesso.fasi.map((f) => `<li class="fase"><p class="fase-quando">${e(f.quando)}</p><h4>${e(f.titolo)}</h4><p>${e(f.testo)}</p></li>`).join('\n        ')}
      </ol>
    </div>
  </div>
  <div class="garanzie">
    <div class="colonna">
      ${accesso.garanzie.map((g) => `<p>${e(g)}</p>`).join('')}
    </div>
  </div>
</section>

<section class="contatti" id="contatti" aria-labelledby="titolo-contatti">
  <div class="colonna">
    <header class="intestazione">
      <h2 id="titolo-contatti">${e(recapiti.titolo)}</h2>
      <p>${e(recapiti.sottotitolo)}</p>
    </header>
    <p class="numero"><span>Telefono</span><a href="tel:${contatti.telefonoLink}">${e(contatti.telefono)}</a></p>
    <div class="recapiti">
      <div><h3>Email</h3><p><a href="mailto:${contatti.email}">${e(contatti.email)}</a></p></div>
      <div><h3>Indirizzo</h3><p>${e(contatti.via)}<br>${e(contatti.cap)}</p></div>
      <div><h3>Orari</h3>${contatti.orari.map((o) => `<p>${[o.giorni, ...o.fasce].map(e).join('<br>')}</p>`).join('')}</div>
    </div>
    <div class="sede">
      <figure>
        ${foto(recapiti.immagine, recapiti.alt, '(min-width: 900px) 62vw, 100vw', { pigra: false })}
        <figcaption>${e(recapiti.didascalia)}</figcaption>
      </figure>
      <div class="referenti">
        <h3>${e(recapiti.referentiTitolo)}</h3>
        <dl>${recapiti.referenti.map(([r, n]) => `<div><dt>${e(r)}</dt><dd>${e(n)}</dd></div>`).join('')}</dl>
        <p><a class="pulsante" href="${contatti.mappa}" target="_blank" rel="noopener">${e(recapiti.mappaPulsante)}</a></p>
      </div>
    </div>
  </div>
</section>

</main>

<footer>${footer}</footer>

<dialog class="sala" aria-labelledby="titolo-sala">
  <div class="sala-testa">
    <h2 id="titolo-sala">${e(film.titolo)}</h2>
    <button type="button" class="sala-chiudi">Chiudi</button>
  </div>
  <div class="sala-schermo"></div>
  <p class="sala-nota">${e(film.avviso)} <a href="${youtube}" target="_blank" rel="noopener">Apri su YouTube</a></p>
</dialog>

<script src="assets/js/site.js?v=${v.js}" defer></script>
</body>
</html>
`;
}
