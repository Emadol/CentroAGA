# 🌱 Sito per il Centro AGA di Palermo

Il sito è stato creato senza alcuno scopo di lucro ed è a titolo informativo, ed è interamente open source.
È raggiungibile al link: <https://centroagapalermo.it/>

> ℹ️ Sito amatoriale **non ufficiale**: non rappresenta l'ASP 6 Palermo. La pagina ufficiale del Centro è [sul sito dell'ASP](https://www.asppalermo.org/amministrazione/unita_organizzativa/psn-centro-adolescenti-e-giovani-adulti-con-disagio-psichico-e-bisogni-complessi/).

## 💙 La salute mentale è salute

Stare male dentro non è un capriccio, non è debolezza e non è una colpa.
L'adolescenza e i primi anni da adulti sono un periodo delicato: chiedere una mano presto può fare una grande differenza.

- 🗣️ **Parlarne aiuta.** Con un amico, un familiare, un insegnante, il medico o un professionista.
- 👂 **Se qualcuno si confida con te**, ascolta senza giudicare e senza minimizzare. «Sono qui» vale più di «dai, non pensarci».
- 🚪 **Chiedere aiuto è un atto di coraggio**, e non devi avere «un motivo abbastanza grave» per farlo.
- 🤝 **Nessuno deve affrontarlo da solo.**

> 🆘 **Se tu o qualcuno vicino a te è in pericolo adesso, chiama subito il 112.**

## 🧭 Info utili

Il Centro AGA è specializzato nell'accoglienza, diagnosi e cura di giovani tra i 16 e i 25 anni con disagio psichico e bisogni complessi. Grazie a un'équipe multiprofessionale offriamo percorsi personalizzati, servizi integrati gratuiti e riservati, con l'obiettivo di favorire il benessere psicologico, le capacità evolutive e l'inclusione sociale.

| | |
|---|---|
| 📍 Indirizzo | Via Carmelo Onorato, 6 — 90129 Palermo |
| 📞 Telefono | [091 703 5126](tel:+390917035126) |
| ✉️ Email | [centroaga@asppalermo.org](mailto:centroaga@asppalermo.org) |

🎬 Il cortometraggio del Centro: [«Arrivederci Tommasino»](https://www.youtube.com/watch?v=bD89hwSdyOA)

---

## 🛠️ Per chi vuole modificare il sito

Serve [Node.js](https://nodejs.org/) 20 o più recente.

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run preview
```

L'anteprima si apre su <http://localhost:4173>.

### ✏️ Dove si cambia cosa

| Cosa | File |
|---|---|
| Testi, contatti, orari, collegamenti, referenti | `src/data/site-content.mjs` |
| Piè di pagina (note legali e crediti) | `src/data/footer-originale.html` |
| Fotografie originali | `src/assets-originali/` e poi `npm run images` |
| Struttura della pagina | `src/pagina.mjs` |
| Colori, caratteri, impaginazione | `src/styles/` |
| Animazioni, menu, video | `src/scripts/site.js` |

Dopo ogni modifica: `npm run build`. I file `index.html`, `assets/css`, `assets/js`, `sitemap.xml` e `robots.txt` sono generati: non modificarli a mano.

⚠️ Il piè di pagina ripete telefono, email e orari: se cambiano, aggiornali in entrambi i file.

### ✅ Controlli automatici

Con l'anteprima avviata (servono Microsoft Edge e git):

```powershell
npm test
```

## 📄 Licenze

Il codice è distribuito secondo il file [`LICENSE`](LICENSE). Fotografie, fotogrammi, logo ASP e nomi citati **non** ne fanno parte: appartengono ai rispettivi proprietari. I caratteri Bricolage Grotesque e Atkinson Hyperlegible Next sono distribuiti con licenza SIL Open Font License.
