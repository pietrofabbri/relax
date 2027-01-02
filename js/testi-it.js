/*
 * Respira — testi in italiano.
 * Tutti i testi del gioco stanno qui: per tradurre basta copiare questo file e tradurre i valori.
 * Regole: frasi corte (una idea per frase). Una riga alla volta. Si impara facendo, non leggendo.
 * Le parole tra *asterischi* vengono evidenziate a colori.
 */
window.TESTI = {
  gioco: {
    titolo: "Respira",
    sottotitolo: "Storie antiche per scoprire come funziona il tuo corpo.",
    inizia: "Gioca",
    continua: "Continua",
    ricomincia: "Cancella tutto",
    cancellaTitolo: "Cancellare tutto?", cancellaTesto: "Spariscono i progressi di tutti i livelli, le stelle e le carte. Non si può tornare indietro.", cancellaSi: "Sì, cancella", cancellaNo: "No, tieni tutto",
    capitoliTitolo: "Da dove vuoi giocare?", capitoliNota: "Tocca un capitolo per rigiocarlo. Le tue stelle restano.", daCapo: "Dall'inizio", rivediFine: "Rivedi il finale",
    aiLivelli: "Torna ai livelli", aiLivelliNota: "Il capitolo che stai giocando ricomincia dall'inizio.",
    impostazioni: "Impostazioni",
    quaderno: "Album",
    chiudi: "Chiudi",
    avanti: "Avanti",
    ascolta: "Ascolta",
    battitoSimulato: "simulato",
    ruota: "Gira il telefono in orizzontale.",
    avviso: "Questo è un gioco e non cura niente. Il battito che vedi sullo schermo lo inventa il gioco. Nessun dato esce dal telefono.",
    tocca: "tocca",
    installa: "Installa l'app",
    iosTitolo: "Mettila sul telefono",
    iosPasso1: "Tocca «Condividi».",
    iosPasso2: "Poi «Aggiungi alla schermata Home».",
    capito: "Ho capito",
    salta: "Salta",
    tocchi: "Tocca per continuare",
    seiQui: "Sei qui",
    nelLibro: "Nel libro",
    nelGioco: "Nel gioco",
    capitolo: "Capitolo",
    storia: "La storia",
    primoColpo: "Giusta al primo colpo",
    voceAccesa: "Voce accesa. Leggo io le frasi del gioco.", voceGioco: "Voce del gioco", voceMetti: "Accendi la voce", voceTogli: "Spegni la voce", perche: "Perché:", domandeFinale: "Domande giuste al primo colpo: {g} su {n}.", domandeRileggi: "Le carte del quaderno aiutano a ripassare.",
    scoperta: "scoperte",
    nuovo: "Nuovo",
    sfidaClasse: "Sfida di classe",
    obFatto: "Finito", obSenzaErrori: "Senza errori", obScoperte: "3 scoperte",
    obiettivi: "obiettivi",
    indietro: "Indietro",
    /* le scritte sotto la mano che guida */
    gesti: { tocca: "Tocca", tieni: "Tieni premuto", trascina: "Trascina", lascia: "Lascia andare", gira: "Gira il dito" },
    /* modalità prova (pagina prova.html) */
    prova: {
      titolo: "Prova",
      nota: "I tuoi progressi veri restano come sono.",
      dallInizio: "dall'inizio",
      finale: "il finale",
      inizia: "Inizia",
      scelta: "Torna alla scelta",
      fatto: "Finito. Vuoi rifarlo?",
      rifai: "Rifai"
    }
  },

  /* gli appunti di chi prova il gioco (js/appunti.js): si vedono solo con ?appunti=1 */
  appunti: {
    apri: "Scrivi un appunto",
    scrivi: "Che cosa miglioreresti qui?",
    salva: "Salva e gioca",
    copia: "Copia tutti",
    chiudi: "Chiudi",
    titolo: "Schermata iniziale",
    livello: "Livello",
    inizio: "inizio",
    corsa: "corsa a piattaforme",
    privato: "Gli appunti restano su questo telefono finché non li copi.",
    quanti: "Appunti salvati: {n}.",
    copiati: "Copiati: {n}. Ora incollali nella chat.",
    aMano: "Tieni premuto sul testo e scegli Copia.",
    pieno: "Non riesco a salvare: copia il testo prima di chiudere.",
    intestazione: "Appunti su Respira"
  },
  impostazioni: {
    titolo: "Impostazioni",
    testoGrande: "Testo grande",
    voce: "Lettura ad alta voce",
    musica: "Musica e rumore del mare",
    registra: "Registra le vostre voci",
    registraNota: "Ragazzi o insegnanti possono dare la propria voce al gioco. Le registrazioni restano su questo telefono.",
    vibrazione: "Vibrazione col battito",
    microfono: "Soffio col microfono (non registra niente)",
    suoni: "Suoni",
    movimentoRidotto: "Meno movimento",
    piuTempo: "Più tempo nei giochi veloci",
    mondoAColori: "Mondo a colori (invece che a inchiostro)",
    disegno: "Il tuo disegno come fondale",
    scegliFoto: "Scegli le foto",
    togliFoto: "Togli",
    disegnoNota: "Fotografa i fogli dall'alto, con buona luce. Se i fogli sono più di uno, sceglili in ordine da sinistra a destra. Le foto restano su questo telefono.",
    preparo: "Preparo il disegno…",
    codice: "Codice di salvataggio",
    copiaCodice: "Copia il mio codice",
    usaCodice: "Usa un codice",
    codiceNota: "Serve per continuare su un altro telefono o nell'app installata. Contiene solo i progressi del gioco.",
    copiato: "Copiato. Incollalo sul telefono dove vuoi continuare.",
    incolla: "Incolla qui il codice, poi tocca di nuovo «Usa un codice».",
    codiceOk: "Fatto. Il gioco riparte da dove eri.",
    codiceNo: "Questo codice non funziona. Controlla di averlo copiato tutto."
  },

  quaderno: {
    titolo: "Album delle scoperte",
    vuoto: "Ancora vuoto. Giocando trovi le carte.",
    nuovaPagina: "Carta nuova",
    raccolte: "carte",
    bloccata: "Ancora da scoprire",
    bloccataOro: "Per aprire la carta d'oro trova i 3 pezzi di carta in una prova"
  },

  /* prove platform */
  avventura: {
    comandi: "◀ ▶ corri   ⤒ salta",
    comandiBastone: "Il bastone abbatte rovi e nemici",
    senzaFiato: "Senza fiato. Fermati un attimo",
    usaBastone: "Usa il bastone",
    riccio: "Ahi. Sul riccio non si salta",
    colpo: "Colpito",
    salto: "Salto",
    perso: "Hai perso",
    persoSotto: "Era difficile. Adesso conosci la strada, riprova.",
    riprova: "Riprova",
    vinto: "Sei arrivato",
    frammento: "Pezzo di carta",
    cuore: "Un cuore in più",
    frutto: "Fiato pieno",
    piume: "Con le piume d'aquila salti due volte",
    salvato: "Fuoco acceso",
    agitato: "Sei agitato. Fermati e respira",
    freddo: "Hai freddo. Cerca un fuoco",
    risultato: "Prova superata",
    pezzi: "pezzi di carta",
    semi: "semi di luce",
    cadute: "cadute",
    tuttiPezzi: "Hai trovato i tre pezzi. Ecco la *carta d'oro*.",
    mancano: "Ti mancano dei pezzi e la carta d'oro resta chiusa.\nPuoi riprovare adesso o tornare più tardi.",
    riprovaPezzi: "Riprova la prova",
    avanti: "Avanti",
    respiroBuono: "Respiro lento",
    plana: "Soffi piano e scendi planando",
    catena: "Catena",
    tuttiSemi: "Hai preso tutti i semi",
    tempo: "il tuo tempo",
    record: "record {t} s",
    nuovoRecord: "Nuovo record",
    aiuto: "Ti do un cuore in più",
    raffica: "Arriva una raffica. Fermati e respira",
    panico: "Troppa paura. Respira piano",
    nomi: { porto: "Il porto di Eolo", scogli: "Gli scogli", tempesta: "La tempesta", bosco: "Il bosco", scogliera: "La scogliera", notte: "La notte dei fuochi" },
    intro: {
      porto: "C'è un tasto nuovo, *respira*.\nTienilo premuto quando sei agitato.",
      scogli: "Salta le *ondate*.\nSulle meduse non si salta.",
      tempesta: "Hai paura dei *lampi*? *Respira*.\nStai vicino alle lanterne.",
      bosco: "Trova i *3 pezzi di carta*.",
      scogliera: "Se ti colpiscono ti agiti.\nFermati e *respira*.",
      notte: "Di notte fa freddo.\nResta vicino ai *fuochi*."
    }
  },

  /* parole nuove: compaiono prima di essere usate */
  paroleNuove: {
    nastro: "Parola nuova",
    cellula: { parola: "cellula", frase: "Il corpo è fatto di *cellule*.\nSono pezzi molto piccoli, uniti come mattoncini." },
    zuccheri: { parola: "zuccheri", frase: "Nel cibo ci sono gli *zuccheri*.\nDanno energia al corpo, come la legna al fuoco." },
    ossigeno: { parola: "ossigeno", frase: "Nell'aria c'è l'*ossigeno*.\nServe al fuoco per bruciare, e a te per vivere." },
    evapora: { parola: "evaporare", frase: "Quando un panno si asciuga al sole, l'acqua *evapora*.\nMentre evapora porta via calore." },
    millesimo: { parola: "millesimo di secondo", frase: "Se dividi un secondo in 1000 pezzetti,\nogni pezzetto è un *millesimo* (ms)." },
    otre: { parola: "otre", frase: "Un *otre* è un sacco di pelle cucita.\nDi solito si usava per l'acqua o il vino." },
    inspirare: { parola: "inspirare, espirare", frase: "Quando *inspiri* l'aria entra.\nQuando *espiri* l'aria esce." },
    anidride: { parola: "anidride carbonica", frase: "L'*anidride carbonica* è un gas di scarto.\nIl corpo la produce e la butta fuori respirando." },
    timone: { parola: "timone", frase: "Il *timone* è il grande remo dietro la nave.\nChi lo tiene decide dove va la nave." },
    alMinuto: { parola: "battiti al minuto", frase: "I *battiti al minuto* sono le volte\nche il cuore batte in un minuto." }
  },

  /* etichette degli schemi */
  schemi: {
    corpo: { cervello: "cervello", cervelloFa: "pensa e comanda", polmoni: "polmoni", polmoniFa: "prendono l'aria", cuore: "cuore", cuoreFa: "spinge il sangue",
      stomaco: "stomaco", stomacoFa: "digerisce", muscoli: "muscoli", muscoliFa: "muovono" },
    cuorePolmoni: { polmoni: "polmoni", aria: "aria", cuore: "cuore", muscoli: "muscoli", ossigeno: "ossigeno", porta: "sangue", giro: "il sangue torna indietro e ricomincia il giro" },
    catena: { muscoli: "muscoli", respiro: "respiro", cuore: "cuore", calore: "calore", sudore: "sudore", insieme: "tutto insieme" },
    riflesso: { occhio: "occhio", nervo: "nervo", cervello: "cervello", mano: "mano", tempo: "≈ 0,2-0,3 secondi" },
    media: { media: "media" },
    cellula: { corpo: "corpo", pelle: "pelle", cellule: "cellule", mattoni: "come mattoncini" },
    zuccheri: { frutta: "frutta", pane: "pane", miele: "miele", zuccheri: "zuccheri", muscolo: "muscoli", energia: "energia" },
    evapora: { panno: "panno bagnato", vapore: "vapore", fresco: "porta via calore" },
    millesimo: { secondo: "1 secondo", pezzi: "1000 millesimi", ciglia: "battito di ciglia ≈ 300 ms" },
    neurone: { neurone: "neurone", filo: "filo lungo", elettrico: "segnale elettrico", velocita: "fino a 100 metri al secondo", sinapsi: "sinapsi", chimica: "passa una sostanza chimica" },
    tempi: { viaggio1: "viaggio nei nervi", cervello: "il cervello capisce e decide", muscolo: "il muscolo si muove", totale: "in tutto ≈ 0,2-0,3 secondi" },
    cuoreGiorno: { numero: "100.000 e più", alGiorno: "battiti al giorno", ancheDormi: "anche di notte" },
    dueStrade: { nervi: "nervi", veloce: "molto veloci", breve: "durano poco", sangue: "sangue", lento: "lenti", dura: "durano a lungo" },
    termostato: { caldo: "caldo", sudi: "sudi", freddo: "freddo", tremi: "tremi", sempre: "il cervello riporta il corpo a 37 °C" },
    ossigeno: { aria: "aria", ossigeno: "ossigeno", altro: "altri gas" },
    fuocoAria: { legna: "legna", aria: "ossigeno", corpo: "cibo", energia: "ossigeno + cibo = energia" },
    otre: { pelle: "pelle cucita", filo: "filo d'argento", dentro: "i venti" },
    inspirare: { dentro: "inspiri", fuori: "espiri" },
    anidride: { entra: "entra", esce: "esce", scarto: "scarto" },
    timone: { timone: "timone", rotta: "la rotta" },
    alMinuto: { minuto: "1 minuto", battiti: "battiti" },
    fiducia: { paura: "paura", amici: "persone di fiducia", calma: "calma" },
    scambio: { entra: "aria che entra", esce: "aria che esce", ossigeno: "ossigeno", anidride: "anidride carbonica", ancora: "ancora un po' di ossigeno" },
    comando: { respiro: "respiro", si: "lo comandi tu", battito: "battito", no: "non direttamente" },
    graficoBattito: { fermo: "fermo", rema: "remi", riposa: "riposi", bpm: "battiti al minuto" },
    conta30: { polso: "polso", secondi: "30 secondi", per2: "× 2" },
    battitoNotte: { giorno: "giorno", notte: "notte", sempre: "batte sempre" },
    freno: { dentro: "dentro", fuori: "fuori, più piano", cuore: "il cuore rallenta un po'" }
  },

  livello1: {
    nome: "Hayy e l'isola",

    /* prologo: poche parole, molte immagini */
    prologo: [
      { immagine: "cartina-andalus", testo: "Più di 800 anni fa, in *al-Andalus*.\nOggi lì ci sono Spagna e Portogallo." },
      { immagine: "libro", testo: "Il medico *Ibn Tufayl*\nscrive una storia." },
      { immagine: "cartina-isola", testo: "Un'isola deserta,\nvicino all'*India*." },
      { immagine: "gazzella-bimbo", testo: "Un neonato è solo.\nUna *gazzella* lo cresce." },
      { immagine: "bimbo", testo: "Si chiama *Hayy*.\nOra Hayy sei tu." }
    ],

    /* i capitoli della storia: uno per tappa. libro = cosa succede nel libro; gioco = cosa fai tu */
    capitoli: {
      segui: { icona: "gazzella", titolo: "La gazzella", libro: ["Una gazzella trova Hayy", "e lo allatta."], gioco: "Segui le sue orme sulla sabbia.",
        domanda: { testo: "Hayy cresce senza persone intorno. Che cosa NON potrà mai scoprire da solo, solo guardando?", perche: "Come funzionano le cose si scopre provando. I nomi invece li inventano le persone, e si imparano da qualcuno.", opzioni: ["che il fuoco scotta e fa luce nel buio", "il nome che le persone danno alla gazzella", "che l'acqua fa passare la sete in fretta"], giusta: 1, aiuto: "Le cose si scoprono provando. Ma i nomi chi li inventa?" } },
      animali: { icona: "foglia", titolo: "Hayy è diverso", libro: ["Hayy non ha corna, né pelo, né guscio.", "Allora copia gli animali."], gioco: "Copia gli animali.",
        domanda: { testo: "Gli animali nascono con corna, pelo o guscio. Hayy no. Allora qual è il suo punto di forza?", perche: "Hayy osserva gli animali e copia quello che gli serve: un bastone come corna, foglie come piume.", opzioni: ["costruisce quello che gli manca", "è più veloce di tutti gli animali", "sente gli odori meglio di tutti"], giusta: 0, aiuto: "Hayy non ha corna, piume e guscio. Come se li è procurati?" } },
      corsa: { icona: "corsa", titolo: "Forte e veloce", libro: ["Hayy diventa grande e forte.", "Corre con le gazzelle."], gioco: "Corri nel bosco.",
        domanda: { testo: "Hayy corre in salita con un sasso pesante in mano. Rispetto alla corsa senza sasso, il fiato finisce…", perche: "I muscoli che lavorano di più hanno bisogno di più aria. Allora il respiro deve andare più in fretta.", opzioni: ["prima, perché i muscoli lavorano di più", "dopo, perché il sasso dà la spinta", "uguale, perché la strada è la stessa"], giusta: 0, aiuto: "Più fatica fanno i muscoli, più aria chiedono." } },
      cocchi: { icona: "cocco", titolo: "Il cibo dell'isola", libro: ["Hayy mangia i frutti dell'isola."], gioco: "Prendi i cocchi al volo.",
        domanda: { testo: "Un frutto è rosso e lucido, ma nessun animale lo mangia mai. Che cosa conviene pensare?", perche: "Guardare che cosa fanno gli altri è un modo sicuro di imparare. Assaggiare a caso può far male.", opzioni: ["è il più buono e lo lasciano a Hayy", "forse fa male, meglio non rischiare", "gli animali non l'hanno ancora visto"], giusta: 1, aiuto: "Gli animali dell'isola sanno che cosa si mangia da molto prima di Hayy." } },
      cerva: { icona: "cuore", titolo: "La gazzella muore", libro: ["La gazzella, vecchia, si ferma.", "Hayy vuole capire perché."], gioco: "Ascolta il suo cuore.",
        domanda: { testo: "La gazzella è ferma. Fuori non ha ferite. Che cosa ha smesso di funzionare, secondo te?", perche: "Fuori non c'è niente di rotto. Quindi qualcosa si è fermato dentro: il cuore o il respiro.", opzioni: ["qualcosa dentro il corpo", "le zampe, per la stanchezza", "gli occhi, per il buio"], giusta: 0, aiuto: "Quando la gazzella correva, che cosa sentivi battere?" } },
      fuoco: { icona: "fuoco", titolo: "Il fuoco", libro: ["Il vento sfrega le canne secche", "e prendono fuoco. Hayy lo porta nella grotta."], gioco: "Proteggi la fiamma dal vento.",
        domanda: { testo: "C'è vento forte. Come proteggi meglio una fiammella?", perche: "Il fuoco ha bisogno di ossigeno, che è nell'aria. Le mani fermano il vento, ma un po' d'aria deve passare.", opzioni: ["la chiudi bene in una scatola senza buchi", "le metti le mani intorno, con un po' di spazio", "la copri tutta con foglie verdi e bagnate"], giusta: 1, aiuto: "Il vento forte la spegne. Ma senza aria si spegne lo stesso." } },
      calore: { icona: "termometro", titolo: "Il calore della vita", libro: ["Hayy nota una cosa:", "gli animali vivi sono caldi."], gioco: "Guarda il calore delle cose.",
        domanda: { testo: "Una capra e un sasso sono all'ombra. Hayy li tocca. Chi è più caldo?", perche: "La capra fa calore da sola, dentro il corpo. Il sasso all'ombra no.", opzioni: ["uguali", "la capra", "il sasso"], giusta: 1, aiuto: "Il sasso prende calore solo dal sole. E la capra?" } },
      misura: { icona: "battito", titolo: "Il tuo cuore", libro: ["Hayy misura e confronta tutto."], gioco: "Ora conta il tuo battito." },
      alba: { icona: "barca", titolo: "Absal", libro: ["Anni dopo arriva Absal.", "Insegna a Hayy a parlare."], gioco: "Impara le parole con Absal.",
        domanda: { testo: "Absal vuole insegnare a Hayy la parola «fuoco». Hayy non sa leggere. Qual è il modo più rapido?", perche: "Una parola nuova si impara prima collegandola alla cosa vera. Leggere viene dopo.", opzioni: ["scriverla grande sulla sabbia", "spiegarla con altre parole facili", "indicare il fuoco e dire la parola"], giusta: 2, aiuto: "Hayy non conosce ancora nessuna parola." } }
    },

    /* obiettivi: la riga fissa in alto */
    obiettivi: {
      segui: "Tocca le orme prima che spariscano",
      animali: "Tocca un animale per guardarlo bene",
      trascina: "Trascina {cosa} su Hayy",
      salta: "Tocca per saltare",
      cocchi: "Tocca appena cade un cocco",
      ascolta: "Tieni il dito sulla gazzella",
      fiori: "Tocca tre volte per mettere tre fiori",
      accendi: "Tocca il bastone",
      ripara: "Quando arriva il vento, tieni premuto",
      calore: "Tocca l'occhio, poi le cose",
      spiaggia: "Vai verso la spiaggia",
      parole: "Tocca la cosa giusta"
    },

    /* nomi delle tappe */
    tappe: {
      segui: "Segui la gazzella",
      animali: "Copia gli animali",
      corsa: "Corri",
      cocchi: "Riflessi",
      cerva: "Il cuore della gazzella",
      fuoco: "Il fuoco",
      calore: "La vista del calore",
      misura: "Il tuo cuore",
      alba: "Absal"
    },

    d: {
      super: "Bene",
      salto: "Salto",
      presto: "Troppo presto",
      riprova: "Riprova",
      fulmine2: "Molto veloce",
      ottimo: "Veloce",
      bene: "Nella media",
      lento: "Con calma",
      fuocoPreso: "Fuoco preso",
      vento: "Vento",
      parata: "Parato",
      spentoBreve: "Spento",
      casa: "Una casa",
      amico: "Un amico",
      giusto: "Giusto",
      sbagliato: "No",

      indovinaCorsa: "Se Hayy corre, il cuore…",
      accelera: "accelera",
      rallenta: "rallenta",
      indovinaCuore: "Dopo una grande emozione, il cuore si calma…",
      subito: "subito",
      piano: "piano piano",
      indovinaCalore: "Chi è più caldo?",
      ilSasso: "il sasso",
      laCapra: "la capra",
      indovinaFuoco: "Per bruciare, il fuoco ha bisogno di…",
      aria: "aria",
      acqua: "acqua",

      inizio: "La gazzella ti chiama.",
      orme: "Tocca l'orma",
      ilBastone: "il bastone", leFoglie: "le foglie", laCorteccia: "la corteccia",
      svanita: "È svanita. Eccola di nuovo",
      oraTocca: "Ora",
      ripara: "Copri il fuoco",
      copia: "Copia gli animali.",
      capra: "Le *corna* servono a difendersi.",
      capraFatto: "Il bastone ti fa da corna.",
      uccello: "Le *piume* tengono al caldo.",
      uccelloFatto: "Le foglie ti fanno da piume.",
      tartaruga: "Il *guscio* protegge.",
      tartarugaFatto: "La corteccia ti fa da guscio.",
      corsa: "La gazzella corre. Seguila.",
      corsaFine: "*Cuore*, *respiro* e *calore* salgono insieme.",
      riposo: "Riposa, e tutto torna calmo.",
      inciampo: "Inciampato",
      etichettaCuore: "cuore più veloce",
      etichettaRespiro: "respiro più veloce",
      etichettaCalore: "più caldo",
      cocchi: "Quanto sei veloce a reagire?",
      cocchiRisultato: "In media *{media}* ms.\nAlla tua età di solito si sta tra 300 e 600 ms. Crescendo si diventa più veloci.",
      sera: "È sera. La gazzella è vecchia e stanca.",
      cuoreCerva: "Il suo cuore ha battuto per tutta la vita.",
      fermo: "Ora si ferma.",
      fiori: "Hayy la saluta così.",
      tuoCuore: "Il cuore si calma piano piano.",
      fulmine: "Il vento sfrega le canne secche. Prendono fuoco.",
      acceso: "Portalo alla grotta.",
      spento: "Si è spento. Riaccendilo.",
      grotta: "Nella grotta c'è luce e fa caldo.",
      calore: "Guarda il calore delle cose.",
      sasso: "Il sasso ha 18 gradi.",
      capra2: "La capra ha 39 gradi.",
      hayy: "Hayy ha 37 gradi.",
      caldoFine: "La capra resta calda anche all'ombra. Il sasso no.",
      misura: "E il tuo cuore? Contalo per 30 secondi.",
      alba: "All'alba arriva una barca.",
      absal: "È *Absal*. Viene da un'altra isola.",
      absalParole: "Absal insegna a Hayy le parole.",
      scuola: "Insieme si impara prima.",
    },

    /* le parole che Absal insegna, nella sua lingua (arabo), con la pronuncia */
    parole: [
      { id: "fuoco", ar: "نار", tr: "nār", it: "fuoco" },
      { id: "capra", ar: "ماعز", tr: "māʿiz", it: "capra" },
      { id: "barca", ar: "قارب", tr: "qārib", it: "barca" }
    ],

    misura: {
      via: "Via",
      dopo: "Dopo",
      conta: "Conta i battiti al polso",
      domanda: "Quanti battiti?",
      conferma: "OK",
      strano: "Il numero sembra strano. Riprova con calma.",
      risultato: "{bpm} battiti al minuto."
    },

    /* spiegazioni a schede, con uno schema per scheda; alla fine una domanda per andare avanti */
    spiegazioni: {
      parti: {
        titolo: "Come è fatto il corpo",
        schede: [
          { schema: "corpo", testo: "Il corpo ha tanti *organi*.\nOgnuno fa un lavoro.", attesa: 3.6 },
          { schema: "corpo", testo: "Guarda lo schema. Chi fa che cosa?" }
        ],
        domanda: { testo: "I polmoni di una persona prendono poca aria. Quale altro organo dovrà lavorare di più?", perche: "Il sangue porta in giro quello che entra nei polmoni. Se ne entra poco, il cuore lo fa girare più in fretta.", opzioni: ["lo stomaco, che dà energia", "il cuore, che spinge il sangue", "il cervello, che fa i pensieri"], giusta: 1, aiuto: "Chi porta in giro per il corpo ciò che entra nei polmoni?" }
      },
      insieme: {
        titolo: "Quando corri",
        schede: [
          { parola: "zuccheri" },
          { parola: "ossigeno" },
          { schema: "cuorePolmoni", testo: "I *polmoni* passano l'ossigeno al sangue.", attesa: 3, fino: 3 },
          { schema: "cuorePolmoni", testo: "Il *cuore* spinge quel sangue ai *muscoli*.\nPoi il sangue torna, e ricomincia.", attesa: 3.4 },
          { schema: "catena", testo: "Quando corri i muscoli vogliono più ossigeno.\nPolmoni e cuore *accelerano insieme*.", attesa: 3.4, fino: 3 },
          { schema: "catena", testo: "I muscoli si scaldano. La pelle *suda*." }
        ],
        domanda: { testo: "I polmoni vanno veloci. Il cuore invece resta lento. Che cosa succede ai muscoli?", perche: "L'ossigeno entra nei polmoni, ma è il sangue a portarlo. Se il cuore va piano, ai muscoli ne arriva poco.", opzioni: ["ricevono poco ossigeno", "ricevono più ossigeno di prima", "lavorano bene, come sempre"], giusta: 0, aiuto: "Chi trasporta l'ossigeno dai polmoni ai muscoli?" }
      },
      veloci: {
        titolo: "Come viaggiano i messaggi nei nervi",
        schede: [
          { parola: "cellula" },
          { schema: "neurone", testo: "I nervi sono fatti di cellule lunghe\nche si chiamano *neuroni*.", attesa: 3.2, fino: 2 },
          { schema: "neurone", testo: "Dentro corre un *segnale elettrico*,\nfino a 100 metri al secondo.", fino: 3 },
          { schema: "riflesso", testo: "Dall'occhio al cervello alla mano\nci vogliono circa *200-300 ms*.", attesa: 3.4 },
          { schema: "tempi", testo: "Il tempo più lungo è quello\ndel *cervello* che decide.", attesa: 3 }
        ],
        domanda: { testo: "Un amico distratto prende il cocco 100 ms dopo di te. Dove perde tempo?", perche: "Il segnale nei nervi è molto veloce. Quasi tutto il tempo serve al cervello per capire e decidere.", opzioni: ["nei nervi, che portano il segnale", "nel cervello, che decide", "nei muscoli, che muovono la mano"], giusta: 1, aiuto: "Guarda la barra: quale pezzo è il più lungo?" }
      },
      ripeti: {
        titolo: "Come lavora uno scienziato",
        schede: [
          { schema: "media", testo: "Tre prove danno tre tempi diversi.\nOgni misura cambia un po'.", attesa: 2.8 },
          { schema: "media", testo: "Si misura più volte e si fa la *media*." }
        ],
        domanda: { testo: "Con i cocchi tre prove danno 300, 200 e 250 ms. Ne fai una quarta. Che cosa è più probabile?", perche: "Ogni misura cambia un po'. Per questo si fanno più prove e si guarda la media.", opzioni: ["esattamente 250, perché è la media", "un po' più o un po' meno di 250", "meno di 200, perché si migliora sempre"], giusta: 1, aiuto: "Le tre misure erano tutte uguali?" }
      },
      cuore: {
        titolo: "Il cuore",
        schede: [
          { schema: "cuoreGiorno", testo: "Il cuore è un *muscolo*.\nOgni stretta è un *battito*.", attesa: 2.8, fino: 1 },
          { schema: "cuoreGiorno", testo: "Più di *100.000 battiti* al giorno.\nAnche quando dormi." }
        ],
        domanda: { testo: "Hai 10 anni. Più o meno quante volte ha già battuto il tuo cuore?", perche: "Più di 100.000 battiti al giorno, per 365 giorni, per 10 anni: fanno più di 350 milioni.", opzioni: ["circa 3 milioni", "più di 350 milioni", "circa 35.000"], giusta: 1, aiuto: "Più di 100.000 al giorno. Un anno ha 365 giorni. Poi per 10…" }
      },
      lenti: {
        titolo: "Due strade per i messaggi",
        schede: [
          { schema: "dueStrade", testo: "I *nervi* portano messaggi veloci che durano poco.", attesa: 2.8, fino: 1 },
          { schema: "dueStrade", testo: "Gli *ormoni* sono messaggi lenti nel *sangue*.\nCon la paura arriva l'*adrenalina*." },
          { schema: "dueStrade", testo: "Gli ormoni restano per minuti.\nPer questo la paura non passa subito." }
        ],
        domanda: { testo: "Hai litigato con un amico. Lui è andato via, ma tu sei ancora agitato. Perché?", perche: "I nervi smettono in fretta. L'adrenalina invece resta nel sangue per qualche minuto.", opzioni: ["l'adrenalina è ancora nel sangue", "i nervi mandano ancora lo stesso segnale", "il cuore si è stancato e va più forte"], giusta: 0, aiuto: "Quale strada dei messaggi dura più a lungo?" }
      },
      equilibrio: {
        titolo: "La temperatura del corpo",
        schede: [
          { schema: "termostato", testo: "Il corpo resta a circa *37 gradi*.\nIl cervello lo controlla.", attesa: 3.4, fino: 1 },
          { parola: "evapora" },
          { schema: "termostato", testo: "Quando hai caldo *sudi*,\ne il sudore evaporando ti rinfresca.", fino: 2 },
          { schema: "termostato", testo: "Quando hai freddo *tremi*,\ne i muscoli si scaldano." }
        ],
        domanda: { testo: "Esci dal mare bagnato e c'è vento. Hai freddo anche se è estate. Perché?", perche: "Per evaporare, l'acqua prende calore dalla pelle. Il vento la fa evaporare più in fretta.", opzioni: ["l'acqua evapora e porta via calore", "il sale del mare raffredda la pelle", "il vento d'estate è sempre freddo"], giusta: 0, aiuto: "Pensa al panno bagnato al sole." }
      },
      fuocoAria: {
        titolo: "Il fuoco e il corpo",
        schede: [
          { schema: "fuocoAria", testo: "Il fuoco brucia la legna con l'*ossigeno*.", attesa: 3.2, fino: 1 },
          { schema: "fuocoAria", testo: "Le cellule fanno lo stesso, ma piano.\nCon ossigeno e zuccheri fanno *energia*.", fino: 3 }
        ],
        domanda: { testo: "Dopo una corsa respiri forte. Perché il corpo vuole tanta aria?", perche: "I muscoli usano ossigeno per lavorare, come il fuoco per bruciare. Più lavorano, più ne chiedono.", opzioni: ["per raffreddare i polmoni", "i muscoli vogliono più ossigeno", "per far uscire prima il sudore"], giusta: 1, aiuto: "Che cosa serve al fuoco, e ai muscoli, per bruciare?" }
      }
    },

    /* le carte dell'album: titolo, una frase, il simbolo e il passo della roadmap */
    pagine: {
      parti: { titolo: "Ogni parte ha un compito", testo: "Cuore, polmoni e cervello fanno ognuno il suo lavoro.", icona: "puzzle", roadmap: "B1.1" },
      insieme: { titolo: "Cuore e polmoni, un solo giro", testo: "I polmoni caricano l'ossigeno, il cuore lo porta ai muscoli.", icona: "ingranaggi", roadmap: "B1.2" },
      veloci: { titolo: "Neuroni e riflessi", testo: "Nei neuroni il segnale corre molto veloce. Quasi tutto il tempo di una reazione serve al cervello per decidere.", icona: "fulmine", roadmap: "B1.3" },
      ripeti: { titolo: "Misura più volte", testo: "Ogni misura cambia un po', per questo si ripete e si fa la media.", icona: "ripeti", roadmap: "B1.6" },
      cuore: { titolo: "Il cuore non si ferma", testo: "Batte tutta la vita, anche quando dormi.", icona: "cuore", roadmap: "R1.1" },
      lenti: { titolo: "Ormoni: messaggi lenti", testo: "Gli ormoni, come l'adrenalina, viaggiano nel sangue e durano minuti.", icona: "sangue", roadmap: "B1.4" },
      equilibrio: { titolo: "Sempre 37 gradi", testo: "Il cervello tiene la temperatura giusta. Il sudore rinfresca, i brividi scaldano.", icona: "termometro", roadmap: "B1.5" },
      mioBattito: { titolo: "Il mio battito", testo: "{bpm} battiti al minuto.", icona: "battito", roadmap: "R1.2" },
      oroBosco: { titolo: "Carta d'oro: il bosco", testo: "Tre pezzi trovati. Hai corso, saltato e ripreso fiato.", icona: "corsa", roadmap: "★1", oro: true },
      oroScogliera: { titolo: "Carta d'oro: la scogliera", testo: "Tre pezzi trovati sulle rocce che crollano.", icona: "sasso", roadmap: "★2", oro: true },
      oroNotte: { titolo: "Carta d'oro: i fuochi", testo: "Tre pezzi trovati nella notte, con le piume d'aquila.", icona: "fuoco", roadmap: "★3", oro: true }
    },

    finale: {
      titolo: "Fine del capitolo",
      diritto: "Imparare è un diritto di tutti.",
      fonte: "Dichiarazione universale dei diritti umani, articolo 26",
      domanda: "E se Hayy avesse avuto una scuola?",
      prossimo: "Prossima storia: Ulisse e il mare dei venti",
      torna: "Torna all'inizio",
      punti: "punti",
      stelle: "stelle",
      carte: "carte"
    }
  }
};
