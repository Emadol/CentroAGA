// Tutti i testi, i contatti, le immagini e i collegamenti del sito.
// Dopo ogni modifica: npm run build
// Il piè di pagina (testi legali e crediti) è in src/data/footer-originale.html: non modificarlo.

export const site = {
  url: 'https://centroagapalermo.it/',
  titolo: 'Centro AGA - Centro Adolescenti e Giovani Adulti con Disagio Psichico e Bisogni Complessi | ASP 6 Palermo',
  descrizione: 'Centro AGA ASP 6 Palermo - Accoglienza, diagnosi e cura per giovani 16-25 anni. Servizi gratuiti e riservati con équipe multiprofessionale.',
  nome: 'Centro AGA',
  nomeEsteso: 'Centro Adolescenti e Giovani Adulti con Disagio Psichico e Bisogni Complessi',
  ente: 'ASP 6 Palermo',
  enteUrl: 'https://www.asppalermo.org/',
  paginaUfficiale: 'https://www.asppalermo.org/amministrazione/unita_organizzativa/psn-centro-adolescenti-e-giovani-adulti-con-disagio-psichico-e-bisogni-complessi/',
};

export const contatti = {
  via: 'Via Carmelo Onorato, 6',
  cap: '90129 Palermo',
  telefono: '091 703 5126',
  telefonoLink: '+390917035126',
  email: 'centroaga@asppalermo.org',
  orari: [
    { giorni: 'Lunedì - Giovedì', fasce: ['9:00 - 13:30', '14:00 - 17:30'] },
    { giorni: 'Venerdì', fasce: ['9:00 - 13:30'] },
  ],
  mappa: 'https://www.google.com/maps/search/?api=1&query=Via+Carmelo+Onorato+6+Palermo',
};

export const navigazione = [
  ['#home', 'Home'],
  ['#chi-siamo', 'Chi Siamo'],
  ['#cosa-facciamo', 'Cosa Facciamo'],
  ['#accesso', 'Come Accedere'],
  ['#contatti', 'Contatti'],
  ['#legal-notice', 'Note Legali'],
];

export const apertura = {
  ente: 'ASP 6 Palermo',
  titolo: 'Accoglienza, diagnosi e cura per adolescenti e giovani adulti',
  avviso: 'Sito informativo non ufficiale, creato da un paziente del Centro. Per i canali ufficiali:',
  testo: "Il Centro AGA è specializzato nell'accoglienza, diagnosi e cura di giovani tra i 16 e i 25 anni con disagio psichico e bisogni complessi. Grazie a un'équipe multiprofessionale offriamo percorsi personalizzati, servizi integrati gratuiti e riservati, con l'obiettivo di favorire il benessere psicologico, le capacità evolutive e l'inclusione sociale.",
  azione: ['#contatti', 'Contattaci'],
  azioneSecondaria: ['#accesso', 'Come Accedere'],
};

export const film = {
  titolo: 'Arrivederci Tommasino',
  testo: 'Un cortometraggio realizzato dal Centro A.G.A. per la seconda edizione del concorso nazionale «Menti in corto», organizzato dalla C.T.A. Sentiero per la Vita di Calatafimi-Segesta.',
  durata: '16 minuti',
  youtubeId: 'bD89hwSdyOA',
  pulsante: 'Guarda il cortometraggio',
  avviso: 'Il video è ospitato su YouTube: avviandolo, il browser si collega ai server di Google.',
  immagine: 'corto-copertina',
  alt: 'Fotogramma del cortometraggio: due persone parlano in strada, davanti a un muro in pietra',
  // Facoltativo: un breve filmato muto in assets/video/ (es. 'assets/video/sfondo.mp4')
  // che scorre in loop dietro al titolo. Usa solo materiale di cui hai i diritti.
  sfondoVideo: '',
};

export const inBreve = [
  { titolo: 'Età 16-25 anni', testo: "Specializzati nell'accompagnamento di adolescenti e giovani adulti nel loro percorso di crescita e benessere psicologico." },
  { titolo: 'Équipe Multiprofessionale', testo: 'Medici, psicologi, infermieri, educatori e altri professionisti lavorano insieme per te.' },
  { titolo: 'Attività di Gruppo', testo: 'Teatro, musica, narrazione creativa, peer education e laboratori life-skills per favorire socializzazione e crescita.' },
  { titolo: 'Servizi Gratuiti e Riservati', testo: "L'accesso al Centro AGA è completamente gratuito e garantisce la massima riservatezza secondo il Codice Privacy." },
];

export const chiSiamo = {
  titolo: 'Chi Siamo',
  sottotitolo: "Un'équipe multidisciplinare dedicata al benessere dei giovani",
  approccioTitolo: 'Un Approccio Multidisciplinare alla Cura',
  approccio: "L'équipe multiprofessionale del Centro AGA è composta da medici, psichiatri, neuropsichiatri infantili, psicologi, infermieri, operatori sanitari, pedagogisti, educatori, tecnici della riabilitazione e assistenti sociali. Le diverse figure collaborano per offrire un percorso di accoglienza, valutazione, cura e riabilitazione costruito sulle esigenze della persona, tenendo conto di tutte le dimensioni della sua vita: clinica, evolutiva e sociale.",
  vantaggiTitolo: "Vantaggi dell'Approccio Multiprofessionale",
  vantaggi: [
    'Diagnosi più accurate e complete',
    'Trattamenti personalizzati e integrati',
    'Presa in carico complessa e continuativa',
    'Supporto alle famiglie e ai contesti di vita',
    'Accompagnamento ai progetti di vita',
    'Elevata flessibilità di risposta ai bisogni',
  ],
  distintivi: "L'accoglienza, la coerenza, la stabilità, l'affidabilità, la continuità, la flessibilità, la competenza e il clima affettivo sono gli elementi distintivi del Centro AGA.",
  immagine: 'corto-corridoio',
  alt: 'Fotogramma del cortometraggio: un gruppo di persone in un corridoio del servizio',
  didascalia: 'Dal cortometraggio «Arrivederci Tommasino»',
};

export const cosaFacciamo = {
  titolo: 'Cosa Facciamo',
  sottotitolo: "Un'ampia gamma di interventi personalizzati per la cura del disagio psichico e il potenziamento delle capacità evolutive",
  gruppo: {
    titolo: 'Attività di Gruppo',
    voci: ['Gruppi teatrali e di drammatizzazione', 'Gruppo musicale', 'Gruppi di narrazione creativa', 'Laboratori artistici ed espressivi'],
    collegamento: 'Guarda il cortometraggio del Centro',
  },
  aree: [
    { titolo: 'Diagnosi e Cura', voci: ['Visite e colloqui psichiatrici', 'Colloqui psicologici terapeutici o di supporto', 'Psicoterapie individuali e familiari', 'Test psicodiagnostici e valutazioni', "Intercettazione del disagio all'esordio"] },
    { titolo: 'Interventi Psicoeducativi', voci: ['Interventi psicoeducativi individuali e familiari', 'Interventi pedagogici', 'Interventi terapeutici familiari', 'Riabilitazione personalizzata', 'Counseling e sostegno alle famiglie'] },
    { titolo: 'Sviluppo Personale', voci: ['Gruppi life-skills', 'Peer education', 'Interventi psicosociali', 'Progetti di vita e inclusione sociale'] },
    { titolo: 'Integrazione e Rete', voci: ['Collaborazione con le scuole', 'Integrazione con altri Servizi ASP6', 'Collaborazione con il Tribunale', 'Raccordo con istituzioni del territorio'] },
    { titolo: 'Percorsi Evolutivi', voci: ['Potenziamento capacità evolutive', 'Attività socializzanti e aggregative', 'Sostegno alla motivazione', 'Accompagnamento alla crescita'] },
  ],
};

export const accesso = {
  titolo: 'Come Accedere',
  sottotitolo: 'Percorsi chiari e accessibili per iniziare il tuo cammino di cura',
  modalitaTitolo: 'Modalità di Accesso',
  modalitaTesto: "L'accesso al Centro AGA può avvenire in diversi modi:",
  modalita: [
    "Su richiesta diretta dell'interessato/a (se maggiorenne)",
    'Su richiesta dei familiari (se minorenne)',
    "Su invio di altri Servizi dell'ASP6 (NPI, CSM, Ce.Di.Al)",
  ],
  garanzie: ["L'accesso al Centro AGA è gratuito", 'È garantita la riservatezza secondo il Codice Privacy'],
  fasiTitolo: 'Le Tre Fasi del Percorso',
  fasi: [
    { quando: 'Prima fase', titolo: 'Valutazione Iniziale', testo: 'Colloqui con più figure professionali (per i minorenni è indispensabile il coinvolgimento dei genitori) ed eventuale somministrazione di test psicodiagnostici. Si valutano eventuali condizioni di esclusione (disturbi dello spettro autistico o del neurosviluppo) e si effettua un iniziale inquadramento diagnostico.' },
    { quando: 'Seconda fase', titolo: 'Progetto Terapeutico', testo: "Definizione e condivisione con l'utente del Progetto terapeutico elaborato in équipe. Costruzione di una relazione di fiducia e sostegno alla motivazione al percorso di cura." },
    { quando: 'Terza fase', titolo: 'Presa in Carico e Monitoraggio', testo: "Presa in carico vera e propria e monitoraggio del percorso di cura attraverso riunioni degli operatori che in équipe integrano gli interventi effettuati, valutano e ridefiniscono il programma per adattare l'intervento al quadro in evoluzione e alle necessità emergenti." },
  ],
};

export const recapiti = {
  titolo: 'Contatti',
  sottotitolo: 'Siamo qui per ascoltarti e accompagnarti',
  referentiTitolo: 'Referenti',
  referenti: [
    ['Coordinatore PDTA Salute Mentale', 'Dr.ssa Anna Carreca'],
    ['Responsabile Centro AGA', 'Dr.ssa Angela Li Puma'],
    ["Dipartimento di Salute Mentale, Dipendenze Patologiche e Neuropsichiatria dell'Infanzia e dell'Adolescenza", 'Direttore: Dr. Maurizio Montalbano'],
  ],
  immagine: 'sede',
  alt: "Edificio tra gli alberi: l'immagine pubblicata dall'ASP Palermo nella scheda del Centro AGA",
  didascalia: "Immagine dalla scheda del Centro sul sito dell'ASP Palermo",
  mappaPulsante: 'Apri in Google Maps',
};
